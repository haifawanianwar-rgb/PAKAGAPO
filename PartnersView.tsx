import { useState } from 'react';
import { Check, Copy, ExternalLink, Lock, ShoppingBag } from 'lucide-react';
import {
  OUTFIT_TEMPLATES,
  PARTNER_PROMO_CODE,
  STORE_LIST,
} from '../data/catalog';
import { PricedOutfitItem, SubscriptionTier } from '../types/stylist';
import { formatRM, isPartnerStore, priceOutfitItems } from '../utils/stylistEngine';

interface PartnersViewProps {
  tier: SubscriptionTier;
  onQuickBuyPartner: (item: PricedOutfitItem) => void;
  onOpenMembership: () => void;
}

export function PartnersView({
  tier,
  onQuickBuyPartner,
  onOpenMembership,
}: PartnersViewProps) {
  const [copiedStore, setCopiedStore] = useState<string | null>(null);
  const isPremium = tier === 'premium';

  const partnerStores = STORE_LIST.filter((s) => s.isPartner);
  const standardStores = STORE_LIST.filter((s) => !s.isPartner);

  const allPricedPartnerItems: PricedOutfitItem[] = OUTFIT_TEMPLATES.flatMap((t) =>
    priceOutfitItems(t.items, 'all', 'all', tier)
  ).filter((item) => isPartnerStore(item.store));

  const featuredPandaItems = allPricedPartnerItems
    .filter((i) => i.store === 'Panda Eyes')
    .slice(0, 3);
  const featuredBrandsItems = allPricedPartnerItems
    .filter((i) => i.store === 'Brands Outlet')
    .slice(0, 3);

  const handleCopy = async (storeName: string) => {
    try {
      await navigator.clipboard.writeText(PARTNER_PROMO_CODE);
      setCopiedStore(storeName);
      setTimeout(() => setCopiedStore(null), 2000);
    } catch {
      setCopiedStore(storeName);
    }
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-8 py-10 space-y-12">
      <div className="border-b border-[#E5E4DF] pb-6 space-y-2">
        <p className="text-xs font-medium text-[#2B4C3B]">
          Retail Ecosystem &amp; Official Campus Partnerships
        </p>
        <h1 className="font-display text-3xl font-bold text-[#141413]">
          {isPremium
            ? 'Shop Partner Stores with 5% Member Savings'
            : 'Shop Partner Stores · 5% Off for Premium Members'}
        </h1>
        <p className="text-sm text-[#5C5B57] max-w-2xl">
          {isPremium
            ? 'Every outfit links directly to trusted student retailers—Uniqlo, F.O.S, Muji, and our official partners Panda Eyes and Brands Outlet, where your Premium Membership unlocks an automatic 5% discount on every purchase.'
            : 'Every outfit links directly to trusted student retailers—Uniqlo, F.O.S, Muji, Panda Eyes, and Brands Outlet. Upgrade to Premium Membership to unlock an exclusive 5% discount on every Panda Eyes and Brands Outlet purchase.'}
        </p>
      </div>

      {/* Official Partner Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {partnerStores.map((partner) => {
          const featuredItems =
            partner.name === 'Panda Eyes'
              ? featuredPandaItems
              : featuredBrandsItems;

          return (
            <article
              key={partner.name}
              className="bg-white border border-[#2B4C3B]/40 rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#2B4C3B]">
                      {isPremium
                        ? 'Official Campus Partner · 5% Member Discount'
                        : 'Official Campus Partner · 5% Off for Premium'}
                    </p>
                    <h2 className="font-display text-2xl font-bold text-[#141413] mt-1">
                      {partner.name}
                    </h2>
                  </div>

                  {isPremium ? (
                    <button
                      type="button"
                      onClick={() => handleCopy(partner.name)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F2F6F3] border border-[#CFE0D4] rounded-md text-xs font-mono-tabular font-semibold text-[#2B4C3B] hover:bg-[#E7F0EA] whitespace-nowrap shrink-0"
                    >
                      {copiedStore === partner.name ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          {PARTNER_PROMO_CODE}
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onOpenMembership}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAFAF8] border border-[#D9D8D2] hover:border-[#2B4C3B] rounded-md text-xs font-semibold text-[#2B4C3B] whitespace-nowrap shrink-0 transition-colors"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      Unlock 5% Off
                    </button>
                  )}
                </div>

                <p className="text-sm text-[#494844]">{partner.specialty}</p>
                <p className="text-xs text-[#5C5B57]">{partner.locationsNote}</p>

                <div className="pt-4 border-t border-[#ECEBE6] space-y-2">
                  <p className="text-xs font-semibold text-[#141413]">
                    {isPremium
                      ? 'Featured Partner Picks (5% Off Applied)'
                      : 'Featured Partner Picks (Standard Retail Price)'}
                  </p>
                  <ul className="divide-y divide-[#F0EFEA]">
                    {featuredItems.map((item) => (
                      <li
                        key={item.id}
                        className="py-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#141413] truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#5C5B57] font-mono-tabular">
                            {item.isPartnerDiscounted ? (
                              <>
                                <span className="line-through text-[#8C8A84] mr-1.5">
                                  {formatRM(item.originalPriceRM)}
                                </span>
                                <span className="font-semibold text-[#2B4C3B]">
                                  {formatRM(item.finalPriceRM)}
                                </span>
                              </>
                            ) : (
                              <span className="font-semibold text-[#141413]">
                                {formatRM(item.finalPriceRM)}
                              </span>
                            )}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onQuickBuyPartner(item)}
                          className="px-3 py-1.5 bg-[#2B4C3B] hover:bg-[#213B2D] text-white text-xs font-semibold rounded-md inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                        >
                          <ShoppingBag className="w-3 h-3" />
                          Quick Buy
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-[#ECEBE6] flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#5C5B57]">
                  {isPremium
                    ? `Direct catalog with member code ${PARTNER_PROMO_CODE}`
                    : '5% member discount requires Premium Membership'}
                </span>
                {partner.shopChannels && partner.shopChannels.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-4">
                    {partner.shopChannels.map((channel) => (
                      <a
                        key={channel.label}
                        href={channel.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141413] hover:text-[#2B4C3B] whitespace-nowrap"
                      >
                        {channel.label}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ))}
                  </div>
                ) : (
                  <a
                    href={
                      partner.storeBaseUrl.endsWith('q=')
                        ? isPremium
                          ? `${partner.storeBaseUrl}${encodeURIComponent('campus')}&ref=campusedit&discount=${PARTNER_PROMO_CODE}`
                          : `${partner.storeBaseUrl}${encodeURIComponent('campus')}`
                        : partner.storeBaseUrl
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141413] hover:text-[#2B4C3B] whitespace-nowrap"
                  >
                    Visit {partner.name}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Supporting Campus Retailers */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#141413]">
          Additional Supported Campus Retailers
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {standardStores.map((store) => (
            <article
              key={store.name}
              className="bg-white border border-[#E5E4DF] rounded-xl p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <p className="text-xs text-[#5C5B57]">{store.tagline}</p>
                <h3 className="font-display text-lg font-semibold text-[#141413]">
                  {store.name}
                </h3>
                <p className="text-sm text-[#5C5B57]">{store.specialty}</p>
              </div>
              <div className="pt-3 border-t border-[#ECEBE6] flex items-center justify-between">
                <span className="text-xs text-[#5C5B57] truncate pr-2">
                  {store.locationsNote}
                </span>
                <a
                  href={
                    store.storeBaseUrl.endsWith('q=')
                      ? `${store.storeBaseUrl}${encodeURIComponent('casual')}`
                      : store.storeBaseUrl
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#141413] hover:text-[#2B4C3B] whitespace-nowrap shrink-0"
                >
                  Browse
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
