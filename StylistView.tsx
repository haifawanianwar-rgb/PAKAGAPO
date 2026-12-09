import { ArrowRight, Lock, SlidersHorizontal } from 'lucide-react';
import {
  GUIDELINE_OPTIONS,
  HERO_BANNER_IMAGE,
  PALETTE_OPTIONS,
  STYLE_OPTIONS,
  WEATHER_OPTIONS,
} from '../data/catalog';
import {
  ColorPaletteId,
  OutfitSuggestion,
  PartnerFilterMode,
  PricedOutfitItem,
  PriorityFilterCategory,
  StylePreferenceId,
  StylistCriteria,
  UniversityGuidelineId,
  WeatherConditionId,
} from '../types/stylist';
import { getSuggestionLimit } from '../utils/stylistEngine';
import { OutfitCard } from './OutfitCard';

interface StylistViewProps {
  criteria: StylistCriteria;
  suggestions: OutfitSuggestion[];
  savedIds: Set<string>;
  onUpdateCriteria: (patch: Partial<StylistCriteria>) => void;
  onToggleSave: (outfit: OutfitSuggestion) => void;
  onQuickBuyPartner: (item: PricedOutfitItem) => void;
  onOpenMembership: () => void;
  onNavigatePartners: () => void;
}

const PRIORITY_CATEGORIES: { id: PriorityFilterCategory; label: string }[] = [
  { id: 'all', label: 'All Pieces' },
  { id: 'outerwear', label: 'Outerwear' },
  { id: 'top', label: 'Tops' },
  { id: 'bottom', label: 'Trousers & Skirts' },
  { id: 'footwear', label: 'Footwear' },
  { id: 'accessory', label: 'Bags & Acc.' },
];

const PARTNER_FILTERS: { id: PartnerFilterMode; label: string }[] = [
  { id: 'all', label: 'All 5 Stores' },
  { id: 'partners-only', label: 'Official Partners' },
  { id: 'Panda Eyes', label: 'Panda Eyes' },
  { id: 'Brands Outlet', label: 'Brands Outlet' },
];

export function StylistView({
  criteria,
  suggestions,
  savedIds,
  onUpdateCriteria,
  onToggleSave,
  onQuickBuyPartner,
  onOpenMembership,
  onNavigatePartners,
}: StylistViewProps) {
  const isPremium = criteria.tier === 'premium';
  const maxSuggestions = getSuggestionLimit(criteria.tier, criteria.palette);
  const activeWeather =
    WEATHER_OPTIONS.find((w) => w.id === criteria.weather) ?? WEATHER_OPTIONS[0];
  const activeGuideline =
    GUIDELINE_OPTIONS.find((g) => g.id === criteria.guideline) ??
    GUIDELINE_OPTIONS[0];

  const handlePaletteSelect = (paletteId: ColorPaletteId, isPremiumOnly: boolean) => {
    if (isPremiumOnly && !isPremium) {
      onOpenMembership();
      return;
    }
    onUpdateCriteria({ palette: paletteId });
  };

  const handlePrioritySelect = (category: PriorityFilterCategory) => {
    if (!isPremium && category !== 'all') {
      onOpenMembership();
      return;
    }
    onUpdateCriteria({ priorityCategory: category });
  };

  const activePalette =
    suggestions[0]?.palette ??
    PALETTE_OPTIONS.find((p) => p.id === criteria.palette) ??
    PALETTE_OPTIONS[0];

  const fourthDesignSlot: OutfitSuggestion = {
    id: 'outfit-design-04',
    title: 'Blush Oversized Shirt, Butter Knit & Cream Trousers',
    subtitle:
      'Relaxed blush pink collared shirt layered over a butter-yellow ribbed top and cream wide-leg pleated trousers with a woven knot bag and blush flat sandals',
    imagePath: '/assets/aistudio/image_303c345e.png',
    palette: activePalette,
    complianceNote:
      'Long-sleeve blush collared overshirt layered over a butter top and full-length cream tailored trousers meet campus modest and smart-casual guidelines; pair with closed-toe flats for labs.',
    weatherNote:
      'Lightweight cotton shirt layered over a breathable top with airy wide-leg trousers adapts easily from warm campus walks to air-conditioned lecture halls.',
    hijabSuggestion: {
      shadeName: 'Warm Gold & Champagne',
      colorHex: '#D4AF37',
      fabric: 'Gold Hoops & Aviator Frames',
      styleTip:
        'Sculpted gold hoop earrings and light-tint aviator glasses polish the relaxed blush overshirt and butter knit.',
    },
    compliantGuidelines: [criteria.guideline],
    weatherFit: [criteria.weather],
    items: [
      {
        id: 'design-04-top',
        name: 'Top Piece (Placeholder)',
        category: 'top',
        colorName: 'Soft Ivory',
        colorHex: activePalette.swatches[0] ?? '#F3EFE6',
        store: 'Uniqlo',
        priceRM: 0,
        originalPriceRM: 0,
        finalPriceRM: 0,
        discountAmountRM: 0,
        isPartnerDiscounted: false,
        isPriorityMatched: false,
        sku: 'DESIGN-04-TOP',
        sizes: ['S', 'M', 'L'],
        material: 'Cotton Blend',
        directQuery: 'campus top',
        directPurchaseUrl: 'https://www.uniqlo.com/my/en/',
      },
      {
        id: 'design-04-bottom',
        name: 'Bottom Piece (Placeholder)',
        category: 'bottom',
        colorName: 'Warm Oat',
        colorHex: activePalette.swatches[1] ?? '#E8DFD1',
        store: 'F.O.S',
        priceRM: 0,
        originalPriceRM: 0,
        finalPriceRM: 0,
        discountAmountRM: 0,
        isPartnerDiscounted: false,
        isPriorityMatched: false,
        sku: 'DESIGN-04-BTM',
        sizes: ['S', 'M', 'L'],
        material: 'Twill / Cotton',
        directQuery: 'campus skirt trousers',
        directPurchaseUrl: 'https://www.fos.com.my/',
      },
      {
        id: 'design-04-hijab',
        name: 'Hijab / Accessory (Placeholder)',
        category: 'accessory',
        colorName: 'Blush Tint',
        colorHex: activePalette.swatches[2] ?? '#E9D6D9',
        store: 'Muji',
        priceRM: 0,
        originalPriceRM: 0,
        finalPriceRM: 0,
        discountAmountRM: 0,
        isPartnerDiscounted: false,
        isPriorityMatched: false,
        sku: 'DESIGN-04-ACC',
        sizes: ['Free Size'],
        material: 'Voile / Canvas',
        directQuery: 'shawl bag',
        directPurchaseUrl: 'https://www.muji.com/my/',
      },
      {
        id: 'design-04-footwear',
        name: 'Footwear Piece (Placeholder)',
        category: 'footwear',
        colorName: 'Cream',
        colorHex: '#EFECE6',
        store: 'Uniqlo',
        priceRM: 0,
        originalPriceRM: 0,
        finalPriceRM: 0,
        discountAmountRM: 0,
        isPartnerDiscounted: false,
        isPriorityMatched: false,
        sku: 'DESIGN-04-SHOE',
        sizes: ['37', '38', '39'],
        material: 'Faux Leather',
        directQuery: 'campus flats',
        directPurchaseUrl: 'https://www.uniqlo.com/my/en/',
      },
      {
        id: 'design-04-shoe',
        name: 'Blush Pink Braided Flat Sandals',
        category: 'footwear',
        colorName: 'Blush Pink',
        colorHex: '#F7C6D2',
        store: 'Uniqlo',
        priceRM: 0,
        originalPriceRM: 0,
        finalPriceRM: 0,
        discountAmountRM: 0,
        isPartnerDiscounted: false,
        isPriorityMatched: false,
        sku: 'DESIGN-04-SHOE-2',
        sizes: ['37', '38', '39'],
        material: 'Faux Leather',
        directQuery: 'blush flat sandals',
        directPurchaseUrl: 'https://www.uniqlo.com/my/en/',
      },
    ],
    originalTotalRM: 0,
    finalTotalRM: 0,
    totalSavingsRM: 0,
    partnerItemCount: 0,
    matchScore: 90,
  };

  const displayedSuggestions =
    suggestions.length === 3
      ? [suggestions[0], suggestions[1], fourthDesignSlot]
      : suggestions.length > 3
        ? [suggestions[0], suggestions[1], ...suggestions.slice(3)]
        : suggestions;

  return (
    <div className="space-y-12 pb-16">
      {/* Editorial Hero Split */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white border border-[#E5E4DF] rounded-xl overflow-hidden">
          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="text-xs font-medium text-[#2B4C3B]">
                PAKAGAPO by SEK KITO JANGE PECOH CO.
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-[#141413] leading-[1.12] [text-wrap:balance]">
                Outfits curated for campus weather, rules, and daily style.
              </h1>
              <p className="text-[15px] text-[#5C5B57] leading-relaxed max-w-xl">
                Get daily combinations matched to local forecasts and university guidelines, save
                your go-to rotation in your lookbook, and unlock an exclusive 5% member discount at
                official partners Panda Eyes and Brands Outlet.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#daily-stylist-studio"
                  className="px-5 py-2.5 bg-[#141413] hover:bg-[#2C2C29] text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  Configure Today&apos;s Look
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={onNavigatePartners}
                  className="px-4 py-2.5 bg-white border border-[#D9D8D2] hover:border-[#141413] text-[#141413] text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
                >
                  Explore Partner Stores
                </button>
              </div>

              <p className="text-xs text-[#5C5B57] pt-3 border-t border-[#ECEBE6]">
                {isPremium
                  ? 'Premium Plan Active: 5 daily suggestions, trendy palettes, priority item filtering, and 5% off at Panda Eyes & Brands Outlet.'
                  : 'Free Plan Active: Up to 3 daily suggestions · Upgrade to Premium for 5 looks, trendy palettes, priority filtering, and 5% off at Panda Eyes & Brands Outlet.'}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[420px] bg-[#ECEBE6]">
            <img
              src={HERO_BANNER_IMAGE}
              alt="Curated student wardrobe rack featuring sage matcha knitwear, blush cardigan, cream linen shirts, and denim"
              referrerPolicy="no-referrer"
              className="w-full h-full lg:absolute lg:inset-0 object-cover"
            />
          </div>
        </div>
      </section>

      {/* Stylist Configurator */}
      <section
        id="daily-stylist-studio"
        className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-8"
      >
        <div className="bg-white border border-[#E5E4DF] rounded-xl p-6 sm:p-8 space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#ECEBE6] pb-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium text-[#2B4C3B]">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Daily Outfit Parameters</span>
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#141413] mt-1">
                Tailor today&apos;s recommendations
              </h2>
            </div>

            <div className="flex items-center gap-2 bg-[#F3F2EE] p-1 rounded-lg self-start">
              <button
                type="button"
                onClick={() => onUpdateCriteria({ tier: 'free' })}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  !isPremium
                    ? 'bg-white text-[#141413] shadow-sm'
                    : 'text-[#5C5B57] hover:text-[#141413]'
                }`}
              >
                Free (3 Looks)
              </button>
              <button
                type="button"
                onClick={() => onUpdateCriteria({ tier: 'premium' })}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  isPremium
                    ? 'bg-[#2B4C3B] text-white shadow-sm'
                    : 'text-[#5C5B57] hover:text-[#141413]'
                }`}
              >
                Premium (5 Looks)
              </button>
            </div>
          </div>

          {/* Row 1: Weather & University Guideline */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-[#141413]">
                  01. Campus Weather Forecast
                </span>
                <span className="font-mono-tabular text-xs text-[#5C5B57]">
                  {activeWeather.tempCelsius}°C · {activeWeather.humidityPercent}% Humidity
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {WEATHER_OPTIONS.map((w) => {
                  const selected = criteria.weather === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() =>
                        onUpdateCriteria({ weather: w.id as WeatherConditionId })
                      }
                      aria-pressed={selected}
                      className={`px-3.5 py-2.5 text-left rounded-lg border transition-colors ${
                        selected
                          ? 'bg-[#141413] text-white border-[#141413]'
                          : 'bg-[#FAFAF8] text-[#141413] border-[#E5E4DF] hover:border-[#9E9C95]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold truncate">{w.label}</span>
                        <span
                          className={`font-mono-tabular text-xs shrink-0 ${
                            selected ? 'text-white/80' : 'text-[#5C5B57]'
                          }`}
                        >
                          {w.tempCelsius}°C
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#5C5B57]">{activeWeather.fabricAdvice}</p>
            </div>

            <div className="space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-[#141413]">
                  02. University Dress-Code Guideline
                </span>
                <span className="text-xs text-[#2B4C3B] font-medium">
                  Enforced Automatically
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {GUIDELINE_OPTIONS.map((g) => {
                  const selected = criteria.guideline === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() =>
                        onUpdateCriteria({
                          guideline: g.id as UniversityGuidelineId,
                        })
                      }
                      aria-pressed={selected}
                      className={`px-3.5 py-2.5 text-left rounded-lg border transition-colors ${
                        selected
                          ? 'bg-[#141413] text-white border-[#141413]'
                          : 'bg-[#FAFAF8] text-[#141413] border-[#E5E4DF] hover:border-[#9E9C95]'
                      }`}
                    >
                      <span className="text-xs font-semibold block truncate">
                        {g.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#5C5B57]">
                {activeGuideline.ruleSummary} ({activeGuideline.requirements.join(' · ')})
              </p>
            </div>
          </div>

          {/* Row 2: Style Vibe & Trendy Color Combinations */}
          <div className="pt-6 border-t border-[#ECEBE6] grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-3">
              <span className="text-sm font-semibold text-[#141413] block">
                03. Personal Style Preference
              </span>
              <div className="flex flex-wrap gap-2">
                {STYLE_OPTIONS.map((s) => {
                  const selected = criteria.style === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() =>
                        onUpdateCriteria({ style: s.id as StylePreferenceId })
                      }
                      aria-pressed={selected}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap ${
                        selected
                          ? 'bg-[#141413] text-white border-[#141413]'
                          : 'bg-white text-[#353532] border-[#D9D8D2] hover:border-[#141413]'
                      }`}
                    >
                      {s.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-sm font-semibold text-[#141413] block">
                    04. Color Combination &amp; Trendy Palettes
                  </span>
                  <span className="text-xs text-[#5C5B57]">
                    {isPremium
                      ? 'Premium active: 3 outfit suggestions per palette across all 7 color combinations'
                      : 'Free plan: 2 suggestions per palette · Upgrade to Premium for 3 per palette & trendy hues'}
                  </span>
                </div>
                {!isPremium && (
                  <button
                    type="button"
                    onClick={onOpenMembership}
                    className="text-xs font-semibold text-[#2B4C3B] hover:underline whitespace-nowrap shrink-0"
                  >
                    Unlock Trendy Palettes
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {PALETTE_OPTIONS.map((palette) => {
                  const locked = palette.isPremiumOnly && !isPremium;
                  const selected = criteria.palette === palette.id && !locked;

                  return (
                    <button
                      key={palette.id}
                      type="button"
                      onClick={() =>
                        handlePaletteSelect(palette.id, palette.isPremiumOnly)
                      }
                      aria-pressed={selected}
                      className={`px-3 py-1.5 rounded-md border text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
                        selected
                          ? 'bg-[#141413] text-white border-[#141413]'
                          : locked
                            ? 'bg-[#FAFAF8] text-[#7A7872] border-[#E5E4DF] hover:border-[#2B4C3B]'
                            : 'bg-white text-[#141413] border-[#D9D8D2] hover:border-[#141413]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                        {palette.swatches.map((hex) => (
                          <span
                            key={hex}
                            className="w-2.5 h-2.5 rounded-full border border-black/15"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </span>
                      <span>{palette.label}</span>
                      {locked && <Lock className="w-3 h-3 text-[#7A7872]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Row 3: Priority Item Filtering & Partner Store Emphasis */}
          <div className="pt-6 border-t border-[#ECEBE6] grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-[#141413]">
                  05. Priority Item Filtering{' '}
                  <span className="text-xs font-normal text-[#5C5B57]">
                    (Anchor suggestions around a key garment)
                  </span>
                </span>
                {!isPremium && (
                  <span className="text-xs font-medium text-[#2B4C3B] inline-flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    Premium
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {PRIORITY_CATEGORIES.map((cat) => {
                  const locked = !isPremium && cat.id !== 'all';
                  const selected =
                    criteria.priorityCategory === cat.id && (!locked || cat.id === 'all');
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handlePrioritySelect(cat.id)}
                      aria-pressed={selected}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                        selected
                          ? 'bg-[#2B4C3B] text-white border-[#2B4C3B]'
                          : locked
                            ? 'bg-[#FAFAF8] text-[#7A7872] border-[#E5E4DF] hover:border-[#2B4C3B]'
                            : 'bg-white text-[#141413] border-[#D9D8D2] hover:border-[#141413]'
                      }`}
                    >
                      <span>{cat.label}</span>
                      {locked && <Lock className="w-3 h-3" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <span className="text-sm font-semibold text-[#141413] block">
                {isPremium
                  ? '06. Partner Store Priority (5% Member Off)'
                  : '06. Partner Store Priority (5% Off w/ Premium)'}
              </span>
              <div className="flex flex-wrap gap-2">
                {PARTNER_FILTERS.map((pf) => {
                  const selected = criteria.partnerFilter === pf.id;
                  const label =
                    pf.id === 'partners-only' && isPremium
                      ? 'Partners Only (5% Off)'
                      : pf.label;
                  return (
                    <button
                      key={pf.id}
                      type="button"
                      onClick={() => onUpdateCriteria({ partnerFilter: pf.id })}
                      aria-pressed={selected}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                        selected
                          ? 'bg-[#2B4C3B] text-white border-[#2B4C3B]'
                          : 'bg-white text-[#141413] border-[#D9D8D2] hover:border-[#141413]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Suggestions Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#5C5B57]">
              {activeWeather.label} ({activeWeather.tempCelsius}°C) · {activeGuideline.label} ·{' '}
              <span className="font-mono-tabular">
                {displayedSuggestions.length} of {Math.max(maxSuggestions, displayedSuggestions.length)} Suggestions
              </span>
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#141413] mt-1">
              Today&apos;s Curated Combinations
            </h2>
          </div>

          {!isPremium && (
            <button
              type="button"
              onClick={onOpenMembership}
              className="px-4 py-2 bg-[#F2F6F3] border border-[#CFE0D4] hover:border-[#2B4C3B] text-[#2B4C3B] text-xs font-semibold rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              Upgrade for 5 Looks &amp; Trendy Palettes →
            </button>
          )}
        </div>

        {/* Suggestions Grid */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          data-testid="suggestions-grid"
        >
          {displayedSuggestions.map((outfit, index) => (
            <OutfitCard
              key={outfit.id}
              outfit={outfit}
              index={index}
              isPremium={isPremium}
              isSaved={savedIds.has(outfit.id)}
              customImagePath={
                index === 0
                  ? '/assets/aistudio/image_4a0da30c.png'
                  : index === 1
                    ? '/assets/aistudio/image_2fa29ce1.png'
                    : index === 2
                      ? '/assets/aistudio/image_303c345e.png'
                      : undefined
              }
              customTitle={
                index === 0
                  ? 'Butter Lily Cardigan & Blush Maxi Skirt'
                  : index === 1
                    ? 'Butter Linen Shirt, Burgundy Tie & Baggy Denim'
                    : undefined
              }
              customSubtitle={
                index === 0
                  ? 'Soft pastel knitwear and gathered maxi skirt styled with a bow bag and Mary Jane flats for cozy lecture days'
                  : index === 1
                    ? 'Relaxed butter-yellow collared linen shirt and maroon necktie paired with baggy embroidered jeans, burgundy glasses, and star-motif low-top sneakers'
                    : undefined
              }
              customComplianceNote={
                index === 0
                  ? 'Long-sleeve butter knit cardigan, ankle-length blush maxi skirt, pastel chiffon hijab, and closed-toe Mary Jane flats meet campus modest & smart-casual dress codes.'
                  : index === 1
                    ? 'Long-sleeve butter linen collared shirt, full-length wide-leg denim jeans, and closed-toe low-top sneakers satisfy campus smart-casual and workshop dress codes.'
                    : undefined
              }
              customWeatherNote={
                index === 0
                  ? 'Cozy butter-yellow knit cardigan keeps comfortable in chilly air-conditioned lecture halls, while the flowy blush maxi skirt and breathable shimmer shawl stay light outdoors.'
                  : index === 1
                    ? 'Breathable long-sleeve linen shirt stays cool outdoors while relaxed-fit jeans and cushioned low-top sneakers handle brisk walks and lecture halls.'
                    : undefined
              }
              customHijabLabel={
                index === 1
                  ? 'Tie suggestion'
                  : index === 2
                    ? 'Accessory suggestion'
                    : undefined
              }
              customHijabSuggestion={
                index === 0
                  ? {
                      shadeName: 'Pastel Blush Pink',
                      colorHex: '#F3C7D4',
                      fabric: 'Pashmina Silk Shimmer',
                      styleTip:
                        'Softly draped over the shoulders to match the blush maxi skirt and lily motif on the butter knit cardigan.',
                    }
                  : index === 1
                    ? {
                        shadeName: 'Deep Burgundy',
                        colorHex: '#6F1D28',
                        fabric: 'Satin Necktie',
                        styleTip:
                          'Slim-cut maroon tie knotted neatly under the butter linen collar to echo the burgundy frames and sneaker accents.',
                      }
                    : undefined
              }
              itemOverrides={
                index === 0
                  ? {
                      0: {
                        name: 'Lily Bloom Flower Loose Knit Cardigan',
                        store: 'Shopee',
                        priceRM: 98.45,
                        url: 'https://shopee.com.my/product/265150785/56468771731',
                      },
                      1: {
                        name: "Women's Tiered Maxi Skirt - High Waist, Soft Fabric",
                        store: 'Shopee',
                        priceRM: 36.19,
                        url: "https://shopee.com.my/Women's-Tiered-Maxi-Skirt---High-Waist--Soft-Fabric--White--Pink--Black-amp;-Blue-i.1584065246.55119896066",
                      },
                      2: {
                        name: 'NUHA Shimmer Shawl',
                        store: 'Shopee',
                        priceRM: 28.49,
                        colorHex: '#F3C7D4',
                        url: 'https://shopee.com.my/Alawiyahijab-Nuha-Shimmer-Shawl-(Pashmina-Silk-Shimmer)-i.626067040.43920635821',
                      },
                      3: {
                        name: 'Lace Flower Mary Jane Flat Shoes',
                        store: 'Shopee',
                        priceRM: 50.48,
                        colorHex: '#F5A9B8',
                        url: 'https://shopee.com.my/Lace-Flower-Mary-Jane-Flat-Shoes-Gentle-Style-for-Women-Same-Day-Delivery-Available-i.1795845193.54467557327',
                      },
                    }
                  : index === 1
                    ? {
                        0: {
                          name: 'Butter Yellow Collared Linen Shirt',
                          store: 'TikTok Shop',
                          priceRM: 35.9,
                          url: 'https://vt.tiktok.com/ZS95gVqsD3Fe4-gRNyH/',
                        },
                        2: {
                          name: 'Baggy Embroidered Denim Jeans',
                          store: 'TikTok Shop',
                          priceRM: 34.78,
                          colorHex: '#1E3A5F',
                          url: 'https://vt.tiktok.com/ZS95gq2AEKh1G-hC56b/',
                        },
                        3: {
                          name: 'Burgundy Satin Necktie',
                          store: 'TikTok Shop',
                          priceRM: 8.66,
                          colorHex: '#B91C1C',
                          url: 'https://vt.tiktok.com/ZS95gqoPkX6yd-WaMxX/',
                        },
                      }
                    : index === 2
                      ? {
                          0: {
                            name: 'Blush Oversized Button-Up Shirt',
                            store: 'Shopee',
                            priceRM: 21.0,
                            url: 'https://shopee.com.my/baju-muslimah-plus-size-lengan-panjang-crop-top-for-women-kemeja-perempuan-outfit-wanita-baggy-tshirt-white-blouse-labuh-i.510942212.27051462700?extraParams=%7B%22display_model_id%22%3A232850537441%2C%22model_selection_logic%22%3A3%7D&image_ids=my-11134207-7r98o-lvyb5np79pbt36',
                          },
                          1: {
                            name: 'Butter Yellow Knitted Sleeveless Top',
                            store: 'Shopee',
                            priceRM: 16.39,
                            url: "https://shopee.com.my/Women's-Fashion-Clothing-Plain-Color-Knitted-Sleeveless-Shirt-Soft-And-Comfortable-Fabric-Sleeveless-Top-Camisole-i.716864365.22481496671?extraParams=%7B%22display_model_id%22%3A214609220528%2C%22model_selection_logic%22%3A3%7D&image_ids=th-11134207-7qul6-lj9svad9kkbsbd",
                          },
                          2: {
                            name: 'PANDAEYES ERIKA Linen Wide-Leg Pants',
                            store: 'TikTok Shop',
                            priceRM: 24.77,
                            colorHex: '#F7EFE2',
                            url: 'https://vt.tiktok.com/ZS95g9u3bMj8u-p1TzO/',
                          },
                          3: {
                            name: 'Butter Yellow Woven Knotted Handbag',
                            store: 'TikTok Shop',
                            priceRM: 22.41,
                            colorHex: '#F7E79C',
                            url: 'https://vt.tiktok.com/ZS95gxbuWjaTt-4VssZ/',
                          },
                          4: {
                            store: 'TikTok Shop',
                            priceRM: 30.3,
                            url: 'https://vt.tiktok.com/ZS95gChJfvQ3P-yS9uh/',
                          },
                        }
                      : undefined
              }
              excludeItemIndices={index === 1 ? [1] : undefined}
              extraItems={
                index === 1
                  ? [
                      {
                        id: 'look-02-shoe',
                        name: 'Burgundy & Brown Star Low-Top Sneakers',
                        store: 'TikTok Shop',
                        priceRM: 22.97,
                        colorHex: '#9E322E',
                        url: 'https://vt.tiktok.com/ZS95gbaMUS7y9-yKNaR/',
                      },
                      {
                        id: 'look-02-specs',
                        name: 'Roselife Retro Narrow Oval Eyeglasses',
                        store: 'Shopee',
                        priceRM: 3.47,
                        colorHex: '#6B2D26',
                        url: 'https://shopee.com.my/Roselife-Japanese-Retro-Transparent-Lens-Brown-Narrow-Oval-Eyeglasses-for-Women-Girls-Resin-Plain-Glass-Spectacles-Outdoor-Daily-Wear-Fashion-Eyewear-i.303771721.21085142084?extraParams=%7B%22display_model_id%22%3A225727530803%2C%22model_selection_logic%22%3A3%7D&image_ids=sg-11134201-7rbl8-lmphr287rjh66e',
                      },
                    ]
                  : undefined
              }
              onToggleSave={onToggleSave}
              onQuickBuyPartner={onQuickBuyPartner}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
