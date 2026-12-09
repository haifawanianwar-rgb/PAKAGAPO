/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { AuthGateView } from './components/AuthGateView';
import { AppView, Header } from './components/Header';
import { LookbookView } from './components/LookbookView';
import { MembershipModal } from './components/MembershipModal';
import { MembershipView } from './components/MembershipView';
import { PartnerCheckoutDrawer } from './components/PartnerCheckoutDrawer';
import { PartnersView } from './components/PartnersView';
import { ProfileModal } from './components/ProfileModal';
import { StylistView } from './components/StylistView';
import { auth } from './firebase';
import {
  deleteLookbookItem,
  fetchUserLookbook,
  fetchUserProfile,
  saveLookbookItem,
  updateLookbookItemMeta,
  updateUserProfileFields,
} from './services/userStore';
import {
  BillingCycle,
  OutfitSuggestion,
  PricedOutfitItem,
  SavedLook,
  StylistCriteria,
  SubscriptionTier,
  UserProfile,
} from './types/stylist';
import { generateOutfitSuggestions } from './utils/stylistEngine';

const STORAGE_KEYS = {
  criteria: 'campusedit_criteria_v1',
};

const DEFAULT_CRITERIA: StylistCriteria = {
  tier: 'free',
  weather: 'sunny-humid',
  guideline: 'campus-casual',
  style: 'all',
  palette: 'all-classic',
  priorityCategory: 'all',
  partnerFilter: 'all',
};

function loadInitialCriteria(): StylistCriteria {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.criteria);
    if (!raw) {
      return DEFAULT_CRITERIA;
    }
    return { ...DEFAULT_CRITERIA, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CRITERIA;
  }
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [activeView, setActiveView] = useState<AppView>('stylist');
  const [criteria, setCriteria] = useState<StylistCriteria>(loadInitialCriteria);
  const [savedLooks, setSavedLooks] = useState<SavedLook[]>([]);
  const [isMembershipModalOpen, setIsMembershipModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [quickBuyItem, setQuickBuyItem] = useState<PricedOutfitItem | null>(null);
  const noteSyncTimersRef = useRef<Record<string, number>>({});

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setUserProfile(null);
        setSavedLooks([]);
        setProfileLoading(false);
        setIsProfileModalOpen(false);
        setIsMembershipModalOpen(false);
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady || !firebaseUser) {
      return;
    }

    let cancelled = false;
    setProfileLoading(true);

    void (async () => {
      try {
        const profile = await fetchUserProfile(firebaseUser.uid);
        if (cancelled) return;
        setUserProfile(profile);
        if (profile) {
          setBillingCycle(profile.billingCycle);
          setCriteria((prev) => ({
            ...prev,
            tier: profile.tier,
            guideline: profile.defaultGuideline,
            style: profile.defaultStyle,
          }));
          const looks = await fetchUserLookbook(firebaseUser.uid, profile.tier);
          if (!cancelled) {
            setSavedLooks(looks);
          }
        }
      } finally {
        if (!cancelled) {
          setProfileLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, firebaseUser]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.criteria, JSON.stringify(criteria));
    } catch {
      // Ignore storage quota errors
    }
  }, [criteria]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeView]);

  const suggestions = useMemo(
    () => generateOutfitSuggestions(criteria),
    [criteria]
  );

  const savedIds = useMemo(
    () => new Set(savedLooks.map((look) => look.id)),
    [savedLooks]
  );

  const handleUpdateCriteria = (patch: Partial<StylistCriteria>) => {
    setCriteria((prev) => ({ ...prev, ...patch }));
    if (patch.tier && firebaseUser && userProfile) {
      setUserProfile((prev) => (prev ? { ...prev, tier: patch.tier! } : prev));
      void updateUserProfileFields(firebaseUser.uid, { tier: patch.tier });
    }
  };

  const handleSelectTier = (tier: SubscriptionTier) => {
    setCriteria((prev) => ({
      ...prev,
      tier,
      ...(tier === 'free' ? { priorityCategory: 'all' } : {}),
    }));
    if (firebaseUser && userProfile) {
      setUserProfile((prev) => (prev ? { ...prev, tier } : prev));
      void updateUserProfileFields(firebaseUser.uid, { tier });
    }
  };

  const handleChangeBillingCycle = (cycle: BillingCycle) => {
    setBillingCycle(cycle);
    if (firebaseUser && userProfile) {
      setUserProfile((prev) => (prev ? { ...prev, billingCycle: cycle } : prev));
      void updateUserProfileFields(firebaseUser.uid, { billingCycle: cycle });
    }
  };

  const handleToggleSave = (outfit: OutfitSuggestion) => {
    if (!firebaseUser) return;
    const exists = savedLooks.some((item) => item.id === outfit.id);
    if (exists) {
      setSavedLooks((prev) => prev.filter((item) => item.id !== outfit.id));
      void deleteLookbookItem(firebaseUser.uid, outfit.id);
      return;
    }

    const nextEntry: SavedLook = {
      id: outfit.id,
      savedAt: new Date().toISOString(),
      dayTag: 'Monday Lecture',
      note: '',
      weatherId: criteria.weather,
      guidelineId: criteria.guideline,
      outfit,
    };
    setSavedLooks((prev) => [nextEntry, ...prev]);
    void saveLookbookItem(firebaseUser.uid, nextEntry);
  };

  const handleRemoveLook = (outfitId: string) => {
    if (!firebaseUser) return;
    setSavedLooks((prev) => prev.filter((item) => item.id !== outfitId));
    void deleteLookbookItem(firebaseUser.uid, outfitId);
  };

  const handleUpdateLookMeta = (
    outfitId: string,
    dayTag: string,
    note: string
  ) => {
    if (!firebaseUser) return;
    setSavedLooks((prev) =>
      prev.map((item) =>
        item.id === outfitId ? { ...item, dayTag, note } : item
      )
    );
    const existingTimer = noteSyncTimersRef.current[outfitId];
    if (existingTimer) {
      window.clearTimeout(existingTimer);
    }
    noteSyncTimersRef.current[outfitId] = window.setTimeout(() => {
      void updateLookbookItemMeta(firebaseUser.uid, outfitId, dayTag, note);
    }, 600);
  };

  const handleProfileCreated = (profile: UserProfile) => {
    setUserProfile(profile);
    setBillingCycle(profile.billingCycle);
    setCriteria((prev) => ({
      ...prev,
      tier: profile.tier,
      guideline: profile.defaultGuideline,
      style: profile.defaultStyle,
    }));
  };

  const handleSaveProfilePatch = async (
    patch: Pick<
      UserProfile,
      | 'displayName'
      | 'faculty'
      | 'defaultGuideline'
      | 'defaultStyle'
      | 'showHijabSuggestions'
    >
  ) => {
    if (!firebaseUser) return;
    await updateUserProfileFields(firebaseUser.uid, patch);
    setUserProfile((prev) => (prev ? { ...prev, ...patch } : prev));
    setCriteria((prev) => ({
      ...prev,
      guideline: patch.defaultGuideline,
      style: patch.defaultStyle,
    }));
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  if (!authReady || (firebaseUser && profileLoading)) {
    return (
      <div className="min-h-screen bg-[#F8F8F6] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <p className="font-display text-xl font-bold text-[#141413]">PakagapoAtUPM</p>
          <p className="text-xs text-[#5C5B57]">Loading your student studio...</p>
        </div>
      </div>
    );
  }

  if (!firebaseUser || !userProfile) {
    return (
      <AuthGateView
        firebaseUser={firebaseUser}
        onProfileCreated={handleProfileCreated}
      />
    );
  }

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#141413]">
      <Header
        activeView={activeView}
        onNavigate={setActiveView}
        lookbookCount={savedLooks.length}
        tier={criteria.tier}
        onOpenMembership={() => setIsMembershipModalOpen(true)}
        userDisplayName={userProfile.displayName}
        onOpenProfile={() => setIsProfileModalOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'stylist' && (
          <StylistView
            criteria={criteria}
            suggestions={suggestions}
            savedIds={savedIds}
            showHijabSuggestions={userProfile.showHijabSuggestions}
            onUpdateCriteria={handleUpdateCriteria}
            onToggleSave={handleToggleSave}
            onQuickBuyPartner={setQuickBuyItem}
            onOpenMembership={() => setIsMembershipModalOpen(true)}
            onNavigatePartners={() => setActiveView('partners')}
          />
        )}

        {activeView === 'lookbook' && (
          <LookbookView
            savedLooks={savedLooks}
            tier={criteria.tier}
            onRemoveLook={handleRemoveLook}
            onUpdateLookMeta={handleUpdateLookMeta}
            onQuickBuyPartner={setQuickBuyItem}
            onBrowseStylist={() => setActiveView('stylist')}
          />
        )}

        {activeView === 'partners' && (
          <PartnersView
            tier={criteria.tier}
            onQuickBuyPartner={setQuickBuyItem}
            onOpenMembership={() => setIsMembershipModalOpen(true)}
          />
        )}

        {activeView === 'membership' && (
          <MembershipView
            currentTier={criteria.tier}
            billingCycle={billingCycle}
            onChangeBillingCycle={handleChangeBillingCycle}
            onSelectTier={handleSelectTier}
            onGoToStylist={() => setActiveView('stylist')}
          />
        )}
      </main>

      <footer className="border-t border-[#E5E4DF] bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5C5B57]">
          <p>
            CampusEdit · Daily student outfit curation · 5% Premium Member Discount at Panda Eyes
            &amp; Brands Outlet
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveView('stylist')}
              className="hover:text-[#141413]"
            >
              Daily Stylist
            </button>
            <button
              type="button"
              onClick={() => setActiveView('partners')}
              className="hover:text-[#141413]"
            >
              Partner Stores
            </button>
            <button
              type="button"
              onClick={() => setActiveView('lookbook')}
              className="hover:text-[#141413]"
            >
              Personal Lookbook
            </button>
          </div>
        </div>
      </footer>

      <MembershipModal
        isOpen={isMembershipModalOpen}
        currentTier={criteria.tier}
        billingCycle={billingCycle}
        onChangeBillingCycle={handleChangeBillingCycle}
        onSelectTier={handleSelectTier}
        onClose={() => setIsMembershipModalOpen(false)}
      />

      <ProfileModal
        isOpen={isProfileModalOpen}
        profile={userProfile}
        onSaveProfile={handleSaveProfilePatch}
        onSignOut={handleSignOut}
        onClose={() => setIsProfileModalOpen(false)}
      />

      <PartnerCheckoutDrawer
        item={quickBuyItem}
        tier={criteria.tier}
        onOpenMembership={() => {
          setQuickBuyItem(null);
          setIsMembershipModalOpen(true);
        }}
        onClose={() => setQuickBuyItem(null)}
      />
    </div>
  );
}
