export type SubscriptionTier = 'free' | 'premium';
export type BillingCycle = 'monthly' | 'annual';

export type WeatherConditionId =
  | 'sunny-humid'
  | 'rainy-monsoon'
  | 'ac-lecture'
  | 'breezy-overcast';

export type UniversityGuidelineId =
  | 'campus-casual'
  | 'lab-workshop'
  | 'formal-viva'
  | 'smart-modest';

export type StylePreferenceId =
  | 'all'
  | 'minimalist'
  | 'soft-pastel'
  | 'street-smart'
  | 'preppy-knit';

export type ColorPaletteId =
  | 'all-classic'
  | 'monochrome-slate'
  | 'earthy-oat'
  | 'strawberry-matcha'
  | 'strawberry-banana'
  | 'blueberry-milk'
  | 'espresso-oat'
  | 'pistachio-cream';

export type ItemCategory =
  | 'outerwear'
  | 'top'
  | 'bottom'
  | 'footwear'
  | 'accessory';

export type PriorityFilterCategory = 'all' | ItemCategory;

export type StoreName =
  | 'Panda Eyes'
  | 'Brands Outlet'
  | 'Uniqlo'
  | 'F.O.S'
  | 'Muji';

export type PartnerFilterMode = 'all' | 'partners-only' | 'Panda Eyes' | 'Brands Outlet';

export interface StoreChannel {
  label: string;
  url: string;
}

export interface StoreInfo {
  name: StoreName;
  isPartner: boolean;
  discountRate: number;
  promoCode?: string;
  tagline: string;
  specialty: string;
  storeBaseUrl: string;
  preserveExactUrl?: boolean;
  shopChannels?: StoreChannel[];
  locationsNote: string;
}

export interface WeatherOption {
  id: WeatherConditionId;
  label: string;
  tempCelsius: number;
  humidityPercent: number;
  summary: string;
  fabricAdvice: string;
}

export interface GuidelineOption {
  id: UniversityGuidelineId;
  label: string;
  shortLabel: string;
  ruleSummary: string;
  requirements: string[];
}

export interface StyleOption {
  id: StylePreferenceId;
  label: string;
  description: string;
}

export interface PaletteOption {
  id: ColorPaletteId;
  label: string;
  isPremiumOnly: boolean;
  swatches: [string, string, string];
  vibeNote: string;
}

export interface OutfitItem {
  id: string;
  name: string;
  category: ItemCategory;
  colorName: string;
  colorHex: string;
  store: StoreName;
  priceRM: number;
  sku: string;
  sizes: string[];
  material: string;
  directQuery: string;
  directUrl?: string;
}

export interface HijabSuggestion {
  shadeName: string;
  colorHex: string;
  fabric: string;
  styleTip: string;
}

export interface OutfitTemplate {
  id: string;
  title: string;
  subtitle: string;
  imagePath: string;
  weatherFit: WeatherConditionId[];
  compliantGuidelines: UniversityGuidelineId[];
  styles: Exclude<StylePreferenceId, 'all'>[];
  paletteId: Exclude<ColorPaletteId, 'all-classic'>;
  complianceNote: string;
  weatherNote: string;
  hijabSuggestion: HijabSuggestion;
  items: OutfitItem[];
}

export interface PricedOutfitItem extends OutfitItem {
  originalPriceRM: number;
  finalPriceRM: number;
  discountAmountRM: number;
  isPartnerDiscounted: boolean;
  isPriorityMatched: boolean;
  directPurchaseUrl: string;
}

export interface OutfitSuggestion {
  id: string;
  title: string;
  subtitle: string;
  imagePath: string;
  palette: PaletteOption;
  complianceNote: string;
  weatherNote: string;
  hijabSuggestion: HijabSuggestion;
  compliantGuidelines: UniversityGuidelineId[];
  weatherFit: WeatherConditionId[];
  items: PricedOutfitItem[];
  originalTotalRM: number;
  finalTotalRM: number;
  totalSavingsRM: number;
  partnerItemCount: number;
  matchScore: number;
}

export interface SavedLook {
  id: string;
  savedAt: string;
  dayTag: string;
  note: string;
  weatherId: WeatherConditionId;
  guidelineId: UniversityGuidelineId;
  outfit: OutfitSuggestion;
}

export interface StylistCriteria {
  tier: SubscriptionTier;
  weather: WeatherConditionId;
  guideline: UniversityGuidelineId;
  style: StylePreferenceId;
  palette: ColorPaletteId;
  priorityCategory: PriorityFilterCategory;
  partnerFilter: PartnerFilterMode;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  faculty: string;
  defaultGuideline: UniversityGuidelineId;
  defaultStyle: StylePreferenceId;
  tier: SubscriptionTier;
  billingCycle: BillingCycle;
  showHijabSuggestions: boolean;
}

