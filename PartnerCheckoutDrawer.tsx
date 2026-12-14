import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Lock, ShoppingBag, X } from 'lucide-react';
import { PARTNER_PROMO_CODE, STORES } from '../data/catalog';
import { PricedOutfitItem, SubscriptionTier } from '../types/stylist';
import {
  buildDirectPurchaseUrl,
  calculatePartnerPrice,
  formatRM,
} from '../utils/stylistEngine';

interface PartnerCheckoutDrawerProps {
  item: PricedOutfitItem | null;
  tier: SubscriptionTier;
  onOpenMembership: () => void;
  onClose: () => void;
}

export function PartnerCheckoutDrawer({
  item,
  tier,
  onOpenMembership,
  onClose,
}: PartnerCheckoutDrawerProps) {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [orderReserved, setOrderReserved] = useState<boolean>(false);

  useEffect(() => {
    if (item) {
      setSelectedSize(item.sizes[0] ?? 'One Size');
      setQuantity(1);
      setCopiedCode(false);
      setOrderReserved(false);
    }
  }, [item]);

  if (!item) {
    return null;
  }

  const isPremium = tier === 'premium';
  const storeInfo = STORES[item.store];
  const livePricing = calculatePartnerPrice(item.originalPriceRM, item.store, tier);
  const directPurchaseUrl = buildDirectPurchaseUrl(item, tier);
  const originalSubtotal = Math.round(livePricing.originalPriceRM * quantity * 100) / 100;
  const discountSubtotal = Math.round(livePricing.discountAmountRM * quantity * 100) / 100;
  const finalSubtotal = Math.round(livePricing.finalPriceRM * quantity * 100) / 100;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(PARTNER_PROMO_CODE);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(true);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="partner-drawer-title"
    >
      <div
        className="flex-1"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="w-full max-w-md bg-white h-full overflow-y-auto border-l border-[#E5E4DF] flex flex-col justify-between">
        <div className="p-6 space-y-6">
          <div className="flex items-start justify-between gap-4 border-b border-[#E5E4DF] pb-4">
            <div>
              <p className="text-xs font-medium text-[#2B4C3B]">
                {storeInfo.name} · Official Partner Direct Checkout
              </p>
              <h2
                id="partner-drawer-title"
                className="font-display text-xl font-semibold text-[#141413] mt-1"
              >
                {item.name}
              </h2>
              <p className="text-xs text-[#5C5B57] mt-1 font-mono-tabular">
                SKU {item.sku} · {item.material}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close partner checkout drawer"
              className="p-2 rounded-lg text-[#5C5B57] hover:text-[#141413] hover:bg-[#F3F2EE] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-4 p-4 bg-[#F8F8F6] rounded-lg border border-[#E5E4DF]">
            <span
              className="w-10 h-10 rounded-md border border-black/10 shrink-0"
              style={{ backgroundColor: item.colorHex }}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-xs text-[#5C5B57]">Selected Colorway</p>
              <p className="text-sm font-semibold text-[#141413] truncate">
                {item.colorName}
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-[#141413] mb-2">
              Select Size
            </p>
            <div className="flex flex-wrap gap-2">
              {item.sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                    selectedSize === size
                      ? 'bg-[#141413] text-white border-[#141413]'
                      : 'bg-white text-[#141413] border-[#D9D8D2] hover:border-[#141413]'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-b border-[#E5E4DF] py-4">
            <span className="text-sm font-medium text-[#141413]">Quantity</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-md border border-[#D9D8D2] flex items-center justify-center text-sm font-semibold text-[#141413] hover:bg-[#F3F2EE]"
              >
                -
              </button>
              <span className="font-mono-tabular text-sm font-semibold w-6 text-center">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(5, q + 1))}
                className="w-8 h-8 rounded-md border border-[#D9D8D2] flex items-center justify-center text-sm font-semibold text-[#141413] hover:bg-[#F3F2EE]"
              >
                +
              </button>
            </div>
          </div>

          {isPremium ? (
            <div className="p-4 bg-[#F2F6F3] border border-[#CFE0D4] rounded-lg space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#2B4C3B]">
                    5% Member Partner Discount Applied
                  </p>
                  <p className="text-xs text-[#425A4C] mt-0.5">
                    Valid online and in-store at {storeInfo.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#BBD2C2] rounded-md text-xs font-mono-tabular font-semibold text-[#2B4C3B] hover:bg-[#F8FBF9] whitespace-nowrap shrink-0"
                >
                  {copiedCode ? (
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
              </div>
              <p className="text-xs text-[#425A4C]">{storeInfo.locationsNote}</p>
            </div>
          ) : (
            <div className="p-4 bg-[#FAFAF8] border border-[#E5E4DF] rounded-lg space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#141413] inline-flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#2B4C3B]" />
                    5% Partner Discount is Premium-Only
                  </p>
                  <p className="text-xs text-[#5C5B57] mt-1">
                    Free plans check out at standard retail price. Upgrade to Premium Membership
                    (RM 5.00/month or RM 30/annually) for 5% off at {storeInfo.name}.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenMembership}
                className="w-full py-2 px-3 bg-white border border-[#2B4C3B] text-[#2B4C3B] hover:bg-[#F2F6F3] text-xs font-semibold rounded-md transition-colors"
              >
                Upgrade to Premium for 5% Off
              </button>
              <p className="text-xs text-[#5C5B57]">{storeInfo.locationsNote}</p>
            </div>
          )}

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-[#5C5B57]">
              <span>Store Retail Price</span>
              <span className="font-mono-tabular">{formatRM(originalSubtotal)}</span>
            </div>
            {isPremium && (
              <div className="flex justify-between text-[#2B4C3B] font-medium">
                <span>Premium Member Discount (5%)</span>
                <span className="font-mono-tabular">-{formatRM(discountSubtotal)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#141413] font-semibold text-base pt-2 border-t border-[#E5E4DF]">
              <span>{isPremium ? 'Your Member Price' : 'Total Retail Price'}</span>
              <span className="font-mono-tabular">{formatRM(finalSubtotal)}</span>
            </div>
          </div>

          {orderReserved && (
            <div className="p-4 bg-[#F8F8F6] border border-[#2B4C3B] rounded-lg space-y-1.5">
              <p className="text-sm font-semibold text-[#141413]">
                {isPremium
                  ? `Member Pass Ready · ${storeInfo.name}`
                  : `Direct Store Link Ready · ${storeInfo.name}`}
              </p>
              <p className="text-xs text-[#5C5B57]">
                {isPremium ? (
                  <>
                    Size {selectedSize} (Qty {quantity}) locked at {formatRM(finalSubtotal)} with
                    code{' '}
                    <span className="font-mono-tabular font-semibold text-[#141413]">
                      {PARTNER_PROMO_CODE}
                    </span>
                    . Proceed directly to {storeInfo.name} below to complete payment.
                  </>
                ) : (
                  <>
                    Size {selectedSize} (Qty {quantity}) prepared at standard retail price (
                    {formatRM(finalSubtotal)}). Proceed to {storeInfo.name} below to complete
                    purchase.
                  </>
                )}
              </p>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-[#E5E4DF] bg-[#FAFAF8] space-y-3">
          {!orderReserved ? (
            <button
              type="button"
              onClick={() => setOrderReserved(true)}
              className="w-full py-3 px-4 bg-[#2B4C3B] hover:bg-[#213B2D] text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              {isPremium
                ? 'Apply 5% Discount & Prepare Link'
                : 'Prepare Direct Store Link'}
            </button>
          ) : storeInfo.shopChannels && storeInfo.shopChannels.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {storeInfo.shopChannels.map((channel) => (
                <a
                  key={channel.label}
                  href={channel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 bg-[#141413] hover:bg-[#2C2C29] text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                >
                  {channel.label}
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
              ))}
            </div>
          ) : (
            <a
              href={directPurchaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 px-4 bg-[#141413] hover:bg-[#2C2C29] text-white text-sm font-semibold rounded-lg inline-flex items-center justify-center gap-2 transition-colors"
            >
              Continue to {storeInfo.name} Store
              <ExternalLink className="w-4 h-4" />
            </a>
          )}

          {storeInfo.shopChannels && storeInfo.shopChannels.length > 0 ? (
            !orderReserved && (
              <div className="grid grid-cols-2 gap-2.5">
                {storeInfo.shopChannels.map((channel) => (
                  <a
                    key={channel.label}
                    href={channel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-3 bg-white border border-[#D9D8D2] hover:border-[#141413] text-[#141413] text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    {channel.label}
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                ))}
              </div>
            )
          ) : (
            <a
              href={directPurchaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 bg-white border border-[#D9D8D2] hover:border-[#141413] text-[#141413] text-xs font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              Open Direct {storeInfo.name} Listing
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
