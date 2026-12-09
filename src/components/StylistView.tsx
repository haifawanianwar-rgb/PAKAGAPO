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
  showHijabSuggestions?: boolean;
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
  showHijabSuggestions = true,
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
                {suggestions.length} of {maxSuggestions} Suggestions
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
          {suggestions.map((outfit, index) => (
            <OutfitCard
              key={outfit.id}
              outfit={outfit}
              index={index}
              isPremium={isPremium}
              isSaved={savedIds.has(outfit.id)}
              showHijabSuggestions={showHijabSuggestions}
              onToggleSave={onToggleSave}
              onQuickBuyPartner={onQuickBuyPartner}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
