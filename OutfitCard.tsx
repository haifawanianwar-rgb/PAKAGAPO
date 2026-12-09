import { Bookmark, Check, ExternalLink, ShoppingBag } from 'lucide-react';
import { STORES } from '../data/catalog';
import { HijabSuggestion, OutfitSuggestion, PricedOutfitItem } from '../types/stylist';
import { formatRM } from '../utils/stylistEngine';
import { OutfitSchematicBoard } from './OutfitSchematicBoard';

const FLAGSHIP_PHOTO_IDS = new Set([
  'outfit-sm-01',
  'outfit-sb-02',
  'outfit-mc-03',
  'outfit-ls-04',
  'outfit-eo-05',
]);

export interface OutfitItemOverride {
  name?: string;
  store?: string;
  priceRM?: number;
  url?: string;
  colorHex?: string;
}

export interface ExtraOutfitItem {
  id: string;
  name: string;
  store: string;
  priceRM: number;
  colorHex: string;
  url: string;
}

interface OutfitCardProps {
  outfit: OutfitSuggestion;
  index: number;
  isPremium: boolean;
  isSaved: boolean;
  customImagePath?: string;
  customTitle?: string;
  customSubtitle?: string;
  customComplianceNote?: string;
  customWeatherNote?: string;
  customHijabSuggestion?: HijabSuggestion;
  customHijabLabel?: string;
  itemOverrides?: Record<number, OutfitItemOverride>;
  excludeItemIndices?: number[];
  extraItems?: ExtraOutfitItem[];
  onToggleSave: (outfit: OutfitSuggestion) => void;
  onQuickBuyPartner: (item: PricedOutfitItem) => void;
}

export function OutfitCard({
  outfit,
  index,
  isPremium,
  isSaved,
  customImagePath,
  customTitle,
  customSubtitle,
  customComplianceNote,
  customWeatherNote,
  customHijabSuggestion,
  customHijabLabel,
  itemOverrides,
  excludeItemIndices,
  extraItems,
  onToggleSave,
  onQuickBuyPartner,
}: OutfitCardProps) {
  const displayTitle = customTitle ?? outfit.title;
  const displaySubtitle = customSubtitle ?? outfit.subtitle;
  const displayComplianceNote = customComplianceNote ?? outfit.complianceNote;
  const displayWeatherNote = customWeatherNote ?? outfit.weatherNote;
  const displayHijab = customHijabSuggestion ?? outfit.hijabSuggestion;
  const displayHijabLabel = customHijabLabel ?? 'Hijab suggestion';
  const imageSrc = customImagePath ?? outfit.imagePath;
  const showPhoto = Boolean(customImagePath) || FLAGSHIP_PHOTO_IDS.has(outfit.id);
  const isCustomCollage = Boolean(customImagePath);
  const excludedSet = new Set(excludeItemIndices ?? []);
  const visibleItems = outfit.items
    .map((item, itemIndex) => ({ item, itemIndex }))
    .filter(({ itemIndex }) => !excludedSet.has(itemIndex));

  const extraItemsList = extraItems ?? [];
  const visibleTotalRM = visibleItems.reduce((sum, { item, itemIndex }) => {
    const override = itemOverrides?.[itemIndex];
    if (override?.priceRM !== undefined) {
      return sum + override.priceRM;
    }
    return sum + item.finalPriceRM;
  }, 0);
  const extraTotalRM = extraItemsList.reduce((sum, item) => sum + item.priceRM, 0);

  const displayFinalTotalRM = Math.round((visibleTotalRM + extraTotalRM) * 100) / 100;

  const displayTotalSavingsRM =
    Math.round(
      visibleItems.reduce((sum, { item, itemIndex }) => {
        const override = itemOverrides?.[itemIndex];
        if (override?.priceRM !== undefined || override?.store) {
          return sum;
        }
        return sum + item.discountAmountRM;
      }, 0) * 100
    ) / 100;

  const displayPartnerItemCount = visibleItems.filter(({ item, itemIndex }) => {
    const override = itemOverrides?.[itemIndex];
    if (override?.store) {
      return false;
    }
    return STORES[item.store]?.isPartner ?? false;
  }).length;

  return (
    <article
      className="bg-white border border-[#E5E4DF] rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
      data-testid={`outfit-card-${outfit.id}`}
    >
      <div>
        {showPhoto ? (
          <div
            className={`relative aspect-[3/4] overflow-hidden ${
              isCustomCollage
                ? imageSrc.includes('image_b04842d9') ||
                  imageSrc.includes('image_2fa29ce1')
                  ? 'bg-[#EAEBE6]'
                  : imageSrc.includes('image_303c345e')
                    ? 'bg-[#F3EFE6]'
                    : 'bg-white'
                : 'bg-[#F1F0EC]'
            }`}
          >
            <img
              src={imageSrc}
              alt={`${displayTitle} editorial campus lookbook flat-lay`}
              referrerPolicy="no-referrer"
              className={`w-full h-full ${
                isCustomCollage ? 'object-contain' : 'object-cover'
              }`}
            />
          </div>
        ) : (
          <OutfitSchematicBoard outfit={outfit} />
        )}

        <div className="p-5 space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs text-[#5C5B57]">
              <span className="truncate">
                Look 0{index + 1} · {outfit.palette.label}
              </span>
              <div className="flex items-center gap-1 shrink-0" aria-label="Color palette swatches">
                {outfit.palette.swatches.map((hex) => (
                  <span
                    key={hex}
                    className="w-3 h-3 rounded-full border border-black/15"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            <h3 className="font-display text-lg font-semibold text-[#141413] leading-snug">
              {displayTitle}
            </h3>
            <p className="text-sm text-[#5C5B57] leading-relaxed">
              {displaySubtitle}
            </p>
          </div>

          <div className="py-3 border-t border-b border-[#ECEBE6] space-y-1.5 text-xs text-[#494844]">
            <p>
              <span className="font-semibold text-[#141413]">Dress code:</span>{' '}
              {displayComplianceNote}
            </p>
            <p>
              <span className="font-semibold text-[#141413]">Weather fit:</span>{' '}
              {displayWeatherNote}
            </p>
            {displayHijab && (
              <p className="flex items-start gap-1.5">
                <span
                  className="w-3 h-3 rounded-sm border border-black/15 shrink-0 mt-0.5"
                  style={{ backgroundColor: displayHijab.colorHex }}
                  aria-hidden="true"
                />
                <span>
                  <span className="font-semibold text-[#141413]">{displayHijabLabel}:</span>{' '}
                  {displayHijab.shadeName} ({displayHijab.fabric}) —{' '}
                  {displayHijab.styleTip}
                </span>
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#141413]">
                Pieces &amp; Store Availability
              </span>
              <span className="text-[#2B4C3B] font-medium font-mono-tabular">
                {isPremium
                  ? `${displayPartnerItemCount} Partner Items (5% Off)`
                  : `${displayPartnerItemCount} Partner Items (5% Off w/ Premium)`}
              </span>
            </div>

            <ul className="divide-y divide-[#F0EFEA]">
              {visibleItems.map(({ item, itemIndex }) => {
                const storeMeta = STORES[item.store];
                const override = itemOverrides?.[itemIndex];
                const overrideUrl = override?.url;
                const itemHref = overrideUrl ?? item.directPurchaseUrl;
                const hasCustomStore = Boolean(override?.store);
                return (
                  <li
                    key={item.id}
                    className={`py-2.5 flex items-start justify-between gap-3 ${
                      item.isPriorityMatched ? 'bg-[#F6F8F6] -mx-2 px-2 rounded-md' : ''
                    }`}
                  >
                    <div className="min-w-0 flex items-start gap-2.5">
                      <span
                        className="w-3.5 h-3.5 rounded-sm border border-black/15 shrink-0 mt-1"
                        style={{ backgroundColor: override?.colorHex ?? item.colorHex }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#141413] leading-tight">
                          {override?.name ?? item.name}
                        </p>
                        <p className="text-xs text-[#5C5B57] mt-0.5">
                          <span
                            className={
                              !hasCustomStore && storeMeta.isPartner
                                ? 'font-semibold text-[#2B4C3B]'
                                : 'font-medium text-[#494844]'
                            }
                          >
                            {override?.store ?? item.store}
                          </span>
                          {!hasCustomStore && storeMeta.isPartner
                            ? isPremium
                              ? ' · Member 5% Off'
                              : ' · Official Partner'
                            : ''}
                          {item.isPriorityMatched ? ' · Priority Match' : ''}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0 flex flex-col items-end gap-1">
                      <div className="font-mono-tabular text-xs">
                        {override?.priceRM !== undefined ? (
                          <span className="font-medium text-[#141413]">
                            {formatRM(override.priceRM)}
                          </span>
                        ) : item.isPartnerDiscounted ? (
                          <div className="flex items-center gap-1.5">
                            <span className="line-through text-[#8C8A84]">
                              {formatRM(item.originalPriceRM)}
                            </span>
                            <span className="font-semibold text-[#2B4C3B]">
                              {formatRM(item.finalPriceRM)}
                            </span>
                          </div>
                        ) : (
                          <span className="font-medium text-[#141413]">
                            {formatRM(item.finalPriceRM)}
                          </span>
                        )}
                      </div>

                      {!overrideUrl && !hasCustomStore && storeMeta.isPartner ? (
                        <button
                          type="button"
                          onClick={() => onQuickBuyPartner(item)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2B4C3B] hover:text-[#1B3327] underline underline-offset-2 whitespace-nowrap"
                        >
                          <ShoppingBag className="w-3 h-3" />
                          {isPremium ? 'Quick Buy · 5% Off' : 'Quick Buy'}
                        </button>
                      ) : (
                        <a
                          href={itemHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#5C5B57] hover:text-[#141413] whitespace-nowrap"
                        >
                          Store Link
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
              {extraItemsList.map((extra) => (
                <li
                  key={extra.id}
                  className="py-2.5 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 flex items-start gap-2.5">
                    <span
                      className="w-3.5 h-3.5 rounded-sm border border-black/15 shrink-0 mt-1"
                      style={{ backgroundColor: extra.colorHex }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#141413] leading-tight">
                        {extra.name}
                      </p>
                      <p className="text-xs text-[#5C5B57] mt-0.5">
                        <span className="font-medium text-[#494844]">
                          {extra.store}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 flex flex-col items-end gap-1">
                    <div className="font-mono-tabular text-xs">
                      <span className="font-medium text-[#141413]">
                        {formatRM(extra.priceRM)}
                      </span>
                    </div>

                    <a
                      href={extra.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#5C5B57] hover:text-[#141413] whitespace-nowrap"
                    >
                      Store Link
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="px-5 py-4 bg-[#FAFAF8] border-t border-[#E5E4DF] flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[#5C5B57]">Complete Look Estimate</p>
          <div className="flex items-baseline gap-2 font-mono-tabular">
            <span className="text-base font-semibold text-[#141413]">
              {formatRM(displayFinalTotalRM)}
            </span>
            {displayTotalSavingsRM > 0 && (
              <span className="text-xs font-medium text-[#2B4C3B]">
                Save {formatRM(displayTotalSavingsRM)}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(outfit)}
          aria-pressed={isSaved}
          aria-label={isSaved ? `Remove ${outfit.title} from Lookbook` : `Save ${outfit.title} to Lookbook`}
          className={`px-3.5 py-2 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
            isSaved
              ? 'bg-[#2B4C3B] text-white hover:bg-[#213B2D]'
              : 'bg-white border border-[#D9D8D2] text-[#141413] hover:border-[#141413]'
          }`}
        >
          {isSaved ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Saved
            </>
          ) : (
            <>
              <Bookmark className="w-3.5 h-3.5" />
              Save to Lookbook
            </>
          )}
        </button>
      </div>
    </article>
  );
}
