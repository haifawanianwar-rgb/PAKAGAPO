import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { OUTFIT_TEMPLATES, PALETTE_OPTIONS } from '../data/catalog';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  BillingCycle,
  SavedLook,
  StylePreferenceId,
  SubscriptionTier,
  UniversityGuidelineId,
  UserProfile,
  WeatherConditionId,
} from '../types/stylist';
import { calculateOutfitTotals, priceOutfitItems } from '../utils/stylistEngine';

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function sanitizeText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function hydrateSavedLook(
  docData: {
    id: string;
    savedAt: string;
    dayTag: string;
    note: string;
    weatherId: WeatherConditionId;
    guidelineId: UniversityGuidelineId;
    outfitId: string;
  },
  tier: SubscriptionTier
): SavedLook | null {
  const template = OUTFIT_TEMPLATES.find((t) => t.id === docData.outfitId);
  if (!template) {
    return null;
  }
  const pricedItems = priceOutfitItems(template.items, 'all', 'all', tier);
  const totals = calculateOutfitTotals(pricedItems);
  const palette =
    PALETTE_OPTIONS.find((p) => p.id === template.paletteId) ?? PALETTE_OPTIONS[0];

  return {
    id: docData.id,
    savedAt: docData.savedAt,
    dayTag: docData.dayTag,
    note: docData.note,
    weatherId: docData.weatherId,
    guidelineId: docData.guidelineId,
    outfit: {
      id: template.id,
      title: template.title,
      subtitle: template.subtitle,
      imagePath: template.imagePath,
      palette,
      complianceNote: template.complianceNote,
      weatherNote: template.weatherNote,
      hijabSuggestion: template.hijabSuggestion,
      compliantGuidelines: template.compliantGuidelines,
      weatherFit: template.weatherFit,
      items: pricedItems,
      originalTotalRM: totals.originalTotalRM,
      finalTotalRM: totals.finalTotalRM,
      totalSavingsRM: totals.totalSavingsRM,
      partnerItemCount: totals.partnerItemCount,
      matchScore: 100,
    },
  };
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  if (!VALID_ID_REGEX.test(uid)) {
    throw new Error('Invalid user ID format.');
  }
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) {
      return null;
    }
    const data = snap.data();
    return {
      uid: String(data.uid ?? uid),
      email: String(data.email ?? ''),
      displayName: String(data.displayName ?? ''),
      faculty: String(data.faculty ?? ''),
      defaultGuideline: (data.defaultGuideline ?? 'campus-casual') as UniversityGuidelineId,
      defaultStyle: (data.defaultStyle ?? 'all') as StylePreferenceId,
      tier: (data.tier ?? 'free') as SubscriptionTier,
      billingCycle: (data.billingCycle ?? 'monthly') as BillingCycle,
      showHijabSuggestions: Boolean(data.showHijabSuggestions ?? true),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createUserProfile(profile: UserProfile): Promise<UserProfile> {
  if (!VALID_ID_REGEX.test(profile.uid) || profile.uid.length > 128) {
    throw new Error('Invalid user ID.');
  }
  const email = sanitizeText(profile.email, 254);
  if (!EMAIL_REGEX.test(email)) {
    throw new Error('Please provide a valid email address.');
  }
  const displayName = sanitizeText(profile.displayName, 80);
  if (displayName.length < 1) {
    throw new Error('Display name is required.');
  }

  const sanitized: UserProfile = {
    uid: profile.uid,
    email,
    displayName,
    faculty: sanitizeText(profile.faculty, 100),
    defaultGuideline: profile.defaultGuideline,
    defaultStyle: profile.defaultStyle,
    tier: profile.tier,
    billingCycle: profile.billingCycle,
    showHijabSuggestions: Boolean(profile.showHijabSuggestions),
  };

  const path = `users/${sanitized.uid}`;
  try {
    await setDoc(doc(db, 'users', sanitized.uid), {
      ...sanitized,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return sanitized;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserProfileFields(
  uid: string,
  patch: Partial<
    Pick<
      UserProfile,
      | 'displayName'
      | 'faculty'
      | 'defaultGuideline'
      | 'defaultStyle'
      | 'tier'
      | 'billingCycle'
      | 'showHijabSuggestions'
    >
  >
): Promise<void> {
  if (!VALID_ID_REGEX.test(uid)) {
    throw new Error('Invalid user ID.');
  }
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (patch.displayName !== undefined) {
    const cleanName = sanitizeText(patch.displayName, 80);
    if (cleanName.length < 1) {
      throw new Error('Display name cannot be empty.');
    }
    payload.displayName = cleanName;
  }
  if (patch.faculty !== undefined) {
    payload.faculty = sanitizeText(patch.faculty, 100);
  }
  if (patch.defaultGuideline !== undefined) {
    payload.defaultGuideline = patch.defaultGuideline;
  }
  if (patch.defaultStyle !== undefined) {
    payload.defaultStyle = patch.defaultStyle;
  }
  if (patch.tier !== undefined) {
    payload.tier = patch.tier;
  }
  if (patch.billingCycle !== undefined) {
    payload.billingCycle = patch.billingCycle;
  }
  if (patch.showHijabSuggestions !== undefined) {
    payload.showHijabSuggestions = Boolean(patch.showHijabSuggestions);
  }

  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchUserLookbook(
  uid: string,
  tier: SubscriptionTier
): Promise<SavedLook[]> {
  if (!VALID_ID_REGEX.test(uid)) {
    return [];
  }
  const path = `users/${uid}/lookbook`;
  try {
    const q = query(
      collection(db, 'users', uid, 'lookbook'),
      where('ownerId', '==', uid),
      orderBy('savedAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    const items: SavedLook[] = [];
    for (const docSnap of snap.docs) {
      const data = docSnap.data();
      const hydrated = hydrateSavedLook(
        {
          id: String(data.id ?? docSnap.id),
          savedAt: String(data.savedAt ?? new Date().toISOString()),
          dayTag: String(data.dayTag ?? 'Monday Lecture'),
          note: String(data.note ?? ''),
          weatherId: (data.weatherId ?? 'sunny-humid') as WeatherConditionId,
          guidelineId: (data.guidelineId ?? 'campus-casual') as UniversityGuidelineId,
          outfitId: String(data.outfitId ?? docSnap.id),
        },
        tier
      );
      if (hydrated) {
        items.push(hydrated);
      }
    }
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveLookbookItem(
  uid: string,
  entry: SavedLook
): Promise<void> {
  if (!VALID_ID_REGEX.test(uid) || !VALID_ID_REGEX.test(entry.id)) {
    throw new Error('Invalid identifier for lookbook item.');
  }
  const path = `users/${uid}/lookbook/${entry.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'lookbook', entry.id), {
      id: entry.id,
      ownerId: uid,
      savedAt: sanitizeText(entry.savedAt, 64),
      dayTag: sanitizeText(entry.dayTag, 60),
      note: sanitizeText(entry.note, 300),
      weatherId: entry.weatherId,
      guidelineId: entry.guidelineId,
      outfitId: sanitizeText(entry.outfit.id, 64),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateLookbookItemMeta(
  uid: string,
  lookId: string,
  dayTag: string,
  note: string
): Promise<void> {
  if (!VALID_ID_REGEX.test(uid) || !VALID_ID_REGEX.test(lookId)) {
    throw new Error('Invalid identifier for lookbook update.');
  }
  const path = `users/${uid}/lookbook/${lookId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'lookbook', lookId), {
      dayTag: sanitizeText(dayTag, 60),
      note: sanitizeText(note, 300),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteLookbookItem(
  uid: string,
  lookId: string
): Promise<void> {
  if (!VALID_ID_REGEX.test(uid) || !VALID_ID_REGEX.test(lookId)) {
    throw new Error('Invalid identifier for lookbook deletion.');
  }
  const path = `users/${uid}/lookbook/${lookId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'lookbook', lookId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
