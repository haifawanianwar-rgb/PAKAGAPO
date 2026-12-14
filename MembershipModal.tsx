import { Check, X } from 'lucide-react';
import { PREMIUM_PRICING } from '../data/catalog';
import { BillingCycle, SubscriptionTier } from '../types/stylist';

interface MembershipModalProps {
  isOpen: boolean;
  currentTier: SubscriptionTier;
  billingCycle: BillingCycle;
  onChangeBillingCycle: (cycle: BillingCycle) => void;
  onSelectTier: (tier: SubscriptionTier) => void;
  onClose: () => void;
}

export function MembershipModal({
  isOpen,
  currentTier,
  billingCycle,
  onChangeBillingCycle,
  onSelectTier,
  onClose,
}: MembershipModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="membership-modal-title"
    >
      <div className="bg-white border border-[#E5E4DF] rounded-xl max-w-2xl w-full overflow-hidden shadow-xl">
        <div className="flex items-start justify-between gap-4 p-6 border-b border-[#E5E4DF]">
          <div>
            <p className="text-xs font-medium text-[#2B4C3B]">
              CampusEdit Student Membership
            </p>
            <h2
              id="membership-modal-title"
              className="font-display text-2xl font-semibold text-[#141413] mt-1"
            >
              Choose your daily styling plan
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close membership dialog"
            className="p-2 rounded-lg text-[#5C5B57] hover:text-[#141413] hover:bg-[#F3F2EE]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            className={`p-5 rounded-xl border flex flex-col justify-between ${
              currentTier === 'free'
                ? 'border-[#141413] bg-[#FAFAF8]'
                : 'border-[#E5E4DF] bg-white'
            }`}
          >
            <div>
              <div className="flex items-baseline justify-between">
                <h3 className="font-display text-lg font-semibold text-[#141413]">
                  Free Subscriber
                </h3>
                <span className="font-mono-tabular text-sm font-semibold text-[#141413]">
                  RM 0 / month
                </span>
              </div>
              <p className="text-xs text-[#5C5B57] mt-1">
                Essential campus weather and dress-code styling.
              </p>

              <ul className="mt-4 space-y-2.5 text-sm text-[#353532]">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2B4C3B] shrink-0 mt-0.5" />
                  <span>Up to 3 outfit suggestions per session</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2B4C3B] shrink-0 mt-0.5" />
                  <span>Classic monochrome &amp; oat palettes (2 suggestions each)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2B4C3B] shrink-0 mt-0.5" />
                  <span>Personal Lookbook saving &amp; dress-code check</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2B4C3B] shrink-0 mt-0.5" />
                  <span>Direct store links across all 5 retailers (standard pricing)</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => {
                onSelectTier('free');
                onClose();
              }}
              className={`mt-6 w-full py-2.5 px-4 text-sm font-semibold rounded-lg border transition-colors ${
                currentTier === 'free'
                  ? 'bg-[#F3F2EE] text-[#141413] border-[#D9D8D2]'
                  : 'bg-white text-[#141413] border-[#141413] hover:bg-[#F3F2EE]'
              }`}
            >
              {currentTier === 'free' ? 'Current Plan (Free)' : 'Switch to Free'}
            </button>
          </div>

          <div
            className={`p-5 rounded-xl border flex flex-col justify-between ${
              currentTier === 'premium'
                ? 'border-[#2B4C3B] bg-[#F4F8F5]'
                : 'border-[#2B4C3B] bg-white'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-lg font-semibold text-[#141413]">
                  Premium Subscriber
                </h3>
                <div className="text-right font-mono-tabular shrink-0">
                  <p className="text-sm font-semibold text-[#2B4C3B]">
                    {billingCycle === 'monthly'
                      ? `RM ${PREMIUM_PRICING.monthlyRM.toFixed(2)} / month`
                      : `RM ${PREMIUM_PRICING.annualRM} / annually`}
                  </p>
                  <p className="text-[11px] text-[#425A4C]">
                    {billingCycle === 'monthly'
                      ? `or RM ${PREMIUM_PRICING.annualRM} / annually`
                      : `RM ${PREMIUM_PRICING.monthlyRM.toFixed(2)} / month standard`}
                  </p>
                </div>
              </div>
              <p className="text-xs text-[#425A4C] mt-1">
                Full daily rotation, trendy palettes, and priority item filtering.
              </p>

              <div
                className="mt-3 inline-flex rounded-lg border border-[#CFE0D4] bg-[#F4F8F5] p-0.5 text-xs"
                role="group"
                aria-label="Premium billing cycle"
              >
                <button
                  type="button"
                  onClick={() => onChangeBillingCycle('monthly')}
                  aria-pressed={billingCycle === 'monthly'}
                  className={`px-2.5 py-1 rounded-md font-medium whitespace-nowrap transition-colors ${
                    billingCycle === 'monthly'
                      ? 'bg-white text-[#141413] shadow-xs'
                      : 'text-[#425A4C] hover:text-[#141413]'
                  }`}
                >
                  Monthly · RM {PREMIUM_PRICING.monthlyRM.toFixed(2)}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeBillingCycle('annual')}
                  aria-pressed={billingCycle === 'annual'}
                  className={`px-2.5 py-1 rounded-md font-medium whitespace-nowrap transition-colors ${
                    billingCycle === 'annual'
                      ? 'bg-white text-[#2B4C3B] font-semibold shadow-xs'
                      : 'text-[#425A4C] hover:text-[#141413]'
                  }`}
                >
                  Annual · RM {PREMIUM_PRICING.annualRM} (Save 50%)
                </button>
              </div>

              <ul className="mt-4 space-y-2.5 text-sm text-[#141413]">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2B4C3B] shrink-0 mt-0.5" />
                  <span>Up to 5 outfit suggestions at one time</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2B4C3B] shrink-0 mt-0.5" />
                  <span>
                    All palettes &amp; trendy hues (3 suggestions per palette): Strawberry Matcha, Blueberry Milk &amp; more
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2B4C3B] shrink-0 mt-0.5" />
                  <span>Priority item filtering (anchor by footwear, outerwear, bag, or partner store)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#2B4C3B] shrink-0 mt-0.5" />
                  <span>Exclusive 5% off every purchase at Panda Eyes &amp; Brands Outlet</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => {
                onSelectTier('premium');
                onClose();
              }}
              className="mt-6 w-full py-2.5 px-4 text-sm font-semibold rounded-lg bg-[#2B4C3B] hover:bg-[#213B2D] text-white transition-colors"
            >
              {currentTier === 'premium'
                ? 'Current Plan (Premium)'
                : billingCycle === 'monthly'
                  ? `Activate Premium · RM ${PREMIUM_PRICING.monthlyRM.toFixed(2)}/month`
                  : `Activate Premium · RM ${PREMIUM_PRICING.annualRM}/annually`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
