import { useState } from 'react';
import { Bookmark, ExternalLink, ShoppingBag, Trash2 } from 'lucide-react';
import { GUIDELINE_OPTIONS, STORES, WEATHER_OPTIONS } from '../data/catalog';
import { PricedOutfitItem, SavedLook, SubscriptionTier } from '../types/stylist';
import { calculateOutfitTotals, formatRM, priceOutfitItems } from '../utils/stylistEngine';
import { OutfitSchematicBoard } from './OutfitSchematicBoard';

const FLAGSHIP_PHOTO_IDS = new Set([
  'outfit-sm-01',
  'outfit-sb-02',
  'outfit-mc-03',
  'outfit-ls-04',
  'outfit-eo-05',
  'outfit-eo-12',
  'outfit-eo-20',
]);

interface LookbookViewProps {
  savedLooks: SavedLook[];
  tier: SubscriptionTier;
  onRemoveLook: (outfitId: string) => void;
  onUpdateLookMeta: (outfitId: string, dayTag: string, note: string) => void;
  onQuickBuyPartner: (item: PricedOutfitItem) => void;
  onBrowseStylist: () => void;
}

type LookbookFilter = 'all' | 'formal-lab' | 'partner-heavy';

const DAY_SUGGESTIONS = [
  'Monday Lecture',
  'Lab Day',
  'Presentation',
  'Library Study',
  'Friday Casual',
];

export function LookbookView({
  savedLooks,
  tier,
  onRemoveLook,
  onUpdateLookMeta,
  onQuickBuyPartner,
  onBrowseStylist,
}: LookbookViewProps) {
  const [filter, setFilter] = useState<LookbookFilter>('all');
  const isPremium = tier === 'premium';

  const repricedLooks = savedLooks.map((entry) => {
    const repricedItems = priceOutfitItems(entry.outfit.items, 'all', 'all', tier);
    const totals = calculateOutfitTotals(repricedItems);
    return {
      ...entry,
      outfit: {
        ...entry.outfit,
        items: repricedItems,
        originalTotalRM: totals.originalTotalRM,
        finalTotalRM: totals.finalTotalRM,
        totalSavingsRM: totals.totalSavingsRM,
        partnerItemCount: totals.partnerItemCount,
      },
    };
  });

  const filteredLooks = repricedLooks.filter((entry) => {
    if (filter === 'formal-lab') {
      return (
        entry.guidelineId === 'lab-workshop' ||
        entry.guidelineId === 'formal-viva' ||
        entry.outfit.compliantGuidelines.includes('formal-viva')
      );
    }
    if (filter === 'partner-heavy') {
      return entry.outfit.partnerItemCount >= 2;
    }
    return true;
  });

  const totalPartnerSavings = repricedLooks.reduce(
    (acc, entry) => acc + entry.outfit.totalSavingsRM,
    0
  );

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E5E4DF] pb-6">
        <div>
          <p className="text-xs font-medium text-[#2B4C3B]">Personal Lookbook</p>
          <h1 className="font-display text-3xl font-bold text-[#141413] mt-1">
            Saved Campus Combinations
          </h1>
          <p className="text-sm text-[#5C5B57] mt-1">
            Organize favorite outfits by class day, lab schedule, or presentation, with instant
            partner store checkout.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 font-mono-tabular">
          <div>
            <p className="text-xs text-[#5C5B57]">Saved Looks</p>
            <p className="text-xl font-semibold text-[#141413]">{savedLooks.length}</p>
          </div>
          <div className="h-8 w-px bg-[#E5E4DF]" aria-hidden="true" />
          <div>
            <p className="text-xs text-[#5C5B57]">
              {isPremium ? 'Total Member 5% Savings' : 'Member 5% Savings (Premium)'}
            </p>
            <p className="text-xl font-semibold text-[#2B4C3B]">
              {formatRM(totalPartnerSavings)}
            </p>
          </div>
        </div>
      </div>

      {savedLooks.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: `All Saved (${savedLooks.length})` },
              { id: 'formal-lab', label: 'Lab & Viva Ready' },
              {
                id: 'partner-heavy',
                label: isPremium ? '2+ Partner Items (5% Off)' : '2+ Partner Items',
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              aria-pressed={filter === tab.id}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-[#141413] text-white border-[#141413]'
                  : 'bg-white text-[#141413] border-[#D9D8D2] hover:border-[#141413]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {savedLooks.length === 0 ? (
        <div className="bg-white border border-[#E5E4DF] rounded-xl p-12 text-center max-w-xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#F3F2EE] flex items-center justify-center mx-auto text-[#141413]">
            <Bookmark className="w-5 h-5" />
          </div>
          <h2 className="font-display text-xl font-semibold text-[#141413]">
            Your personal lookbook is empty
          </h2>
          <p className="text-sm text-[#5C5B57]">
            Save any outfit combination from Daily Stylist to build your weekly university
            wardrobe rotation and unlock 5% partner store savings with Premium.
          </p>
          <button
            type="button"
            onClick={onBrowseStylist}
            className="px-5 py-2.5 bg-[#141413] hover:bg-[#2C2C29] text-white text-sm font-semibold rounded-lg transition-colors"
          >
            Browse Daily Suggestions
          </button>
        </div>
      ) : filteredLooks.length === 0 ? (
        <div className="bg-white border border-[#E5E4DF] rounded-xl p-8 text-center space-y-3">
          <p className="text-sm font-medium text-[#141413]">
            No saved looks match this filter yet.
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="text-xs font-semibold text-[#2B4C3B] underline"
          >
            Show all saved looks
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLooks.map((entry) => {
            const weatherLabel =
              WEATHER_OPTIONS.find((w) => w.id === entry.weatherId)?.label ??
              'Campus Day';
            const guidelineLabel =
              GUIDELINE_OPTIONS.find((g) => g.id === entry.guidelineId)?.shortLabel ??
              'Campus Casual';
            const showPhoto = FLAGSHIP_PHOTO_IDS.has(entry.outfit.id);

            return (
              <article
                key={entry.id}
                className="bg-white border border-[#E5E4DF] rounded-xl overflow-hidden flex flex-col justify-between"
                data-testid={`lookbook-card-${entry.id}`}
              >
                <div>
                  {showPhoto ? (
                    <div
                      className={`relative aspect-[4/3] overflow-hidden ${
                        entry.outfit.id === 'outfit-eo-20'
                          ? 'bg-[#E5E5E5] p-2.5'
                          : 'bg-[#F1F0EC]'
                      }`}
                    >
                      <img
                        src={entry.outfit.imagePath}
                        alt={entry.outfit.title}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full ${
                          entry.outfit.id === 'outfit-eo-20'
                            ? 'object-contain'
                            : 'object-cover'
                        }`}
                      />
                    </div>
                  ) : (
                    <OutfitSchematicBoard
                      outfit={entry.outfit}
                      aspectClass="aspect-[4/3]"
                    />
                  )}

                  <div className="p-5 space-y-4">
                    <div className="space-y-1">
                      <p className="text-xs text-[#5C5B57]">
                        {weatherLabel} · {guidelineLabel} · {entry.outfit.palette.label}
                      </p>
                      <h3 className="font-display text-lg font-semibold text-[#141413]">
                        {entry.outfit.title}
                      </h3>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-[#ECEBE6]">
                      <label
                        htmlFor={`day-select-${entry.id}`}
                        className="text-xs font-semibold text-[#141413] block"
                      >
                        Schedule Tag &amp; Note
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {DAY_SUGGESTIONS.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() =>
                              onUpdateLookMeta(entry.id, tag, entry.note)
                            }
                            className={`px-2 py-1 text-xs rounded border transition-colors ${
                              entry.dayTag === tag
                                ? 'bg-[#2B4C3B] text-white border-[#2B4C3B]'
                                : 'bg-[#FAFAF8] text-[#5C5B57] border-[#E5E4DF] hover:text-[#141413]'
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                      <input
                        id={`day-select-${entry.id}`}
                        type="text"
                        value={entry.note}
                        onChange={(e) =>
                          onUpdateLookMeta(entry.id, entry.dayTag, e.target.value)
                        }
                        placeholder="Add class or reminder note (e.g. Room B204 lab)"
                        className="w-full px-3 py-1.5 text-xs bg-[#FAFAF8] border border-[#D9D8D2] rounded-md text-[#141413] placeholder:text-[#8C8A84]"
                      />
                    </div>

                    <ul className="divide-y divide-[#F0EFEA] pt-2 border-t border-[#ECEBE6]">
                      {entry.outfit.items.map((item) => {
                        const isPartner = STORES[item.store].isPartner;
                        return (
                          <li
                            key={item.id}
                            className="py-2 flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="font-medium text-[#141413] truncate">
                                {item.name}
                              </p>
                              <p className="text-[#5C5B57]">
                                <span
                                  className={
                                    isPartner ? 'font-semibold text-[#2B4C3B]' : ''
                                  }
                                >
                                  {item.store}
                                </span>{' '}
                                ·{' '}
                                <span className="font-mono-tabular">
                                  {formatRM(item.finalPriceRM)}
                                </span>
                              </p>
                            </div>
                            {isPartner ? (
                              <button
                                type="button"
                                onClick={() => onQuickBuyPartner(item)}
                                className="inline-flex items-center gap-1 font-semibold text-[#2B4C3B] hover:underline whitespace-nowrap shrink-0"
                              >
                                <ShoppingBag className="w-3 h-3" />
                                {isPremium ? 'Buy 5% Off' : 'Quick Buy'}
                              </button>
                            ) : (
                              <a
                                href={item.directPurchaseUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[#5C5B57] hover:text-[#141413] whitespace-nowrap shrink-0"
                              >
                                Store
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>

                <div className="px-5 py-3.5 bg-[#FAFAF8] border-t border-[#E5E4DF] flex items-center justify-between gap-2">
                  <div className="font-mono-tabular text-xs">
                    <span className="font-semibold text-[#141413]">
                      {formatRM(entry.outfit.finalTotalRM)}
                    </span>
                    {entry.outfit.totalSavingsRM > 0 && (
                      <span className="text-[#2B4C3B] ml-2">
                        (-{formatRM(entry.outfit.totalSavingsRM)})
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveLook(entry.id)}
                    aria-label={`Remove ${entry.outfit.title} from Lookbook`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5C5B57] hover:text-[#9E2A4B] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
