import { Check } from 'lucide-react';
import { PREMIUM_PRICING } from '../data/catalog';
import { BillingCycle, SubscriptionTier } from '../types/stylist';

interface MembershipViewProps {
  currentTier: SubscriptionTier;
  billingCycle: BillingCycle;
  onChangeBillingCycle: (cycle: BillingCycle) => void;
  onSelectTier: (tier: SubscriptionTier) => void;
  onGoToStylist: () => void;
}

export function MembershipView({
  currentTier,
  billingCycle,
  onChangeBillingCycle,
  onSelectTier,
  onGoToStylist,
}: MembershipViewProps) {
  return (
    <section className="max-w-[1040px] mx-auto px-4 sm:px-8 py-12 space-y-8">
      <div className="space-y-2 border-b border-[#E5E4DF] pb-6">
        <p className="text-xs font-medium text-[#2B4C3B]">Membership &amp; Perks</p>
        <h1 className="font-display text-3xl font-bold text-[#141413]">
          Free &amp; Premium Student Plans
        </h1>
        <p className="text-sm text-[#5C5B57] max-w-2xl">
          Free plans include daily weather and university dress-code styling with standard store
          links. Upgrade to Premium Membership for up to 5 daily outfit combinations, trendy color
          palettes, priority item filtering, and an exclusive 5% discount at Panda Eyes and Brands
          Outlet.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          className={`p-6 sm:p-8 rounded-xl border bg-white flex flex-col justify-between ${
            currentTier === 'free' ? 'border-[#141413]' : 'border-[#E5E4DF]'
          }`}
        >
          <div>
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-xl font-semibold text-[#141413]">
                Free Subscriber
              </h2>
              <span className="font-mono-tabular text-base font-semibold text-[#141413]">
                RM 0 / month
              </span>
            </div>
            <p className="text-sm text-[#5C5B57] mt-1.5">
              Daily weather &amp; university dress-code matching for up to 3 outfits at once.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-[#353532]">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#2B4C3B] shrink-0 mt-0.5" />
                <span>Up to 3 outfit suggestions per styling run</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#2B4C3B] shrink-0 mt-0.5" />
                <span>Classic campus neutrals &amp; monochrome palettes (2 suggestions each)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#2B4C3B] shrink-0 mt-0.5" />
                <span>Personal Lookbook saving &amp; store availability links</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#2B4C3B] shrink-0 mt-0.5" />
                <span>Direct store links across all 5 retailers (standard pricing)</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => {
              onSelectTier('free');
              onGoToStylist();
            }}
            className={`mt-8 w-full py-2.5 px-4 text-sm font-semibold rounded-lg border transition-colors ${
              currentTier === 'free'
                ? 'bg-[#F3F2EE] text-[#141413] border-[#D9D8D2]'
                : 'bg-white text-[#141413] border-[#141413] hover:bg-[#F3F2EE]'
            }`}
          >
            {currentTier === 'free' ? 'Active Plan · Return to Stylist' : 'Switch to Free Plan'}
          </button>
        </div>

        <div
          className={`p-6 sm:p-8 rounded-xl border bg-white flex flex-col justify-between ${
            currentTier === 'premium' ? 'border-[#2B4C3B]' : 'border-[#2B4C3B]/60'
          }`}
        >
          <div>
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-display text-xl font-semibold text-[#141413]">
                Premium Subscriber
              </h2>
              <div className="text-right font-mono-tabular shrink-0">
                <p className="text-base font-semibold text-[#2B4C3B]">
                  {billingCycle === 'monthly'
                    ? `RM ${PREMIUM_PRICING.monthlyRM.toFixed(2)} / month`
                    : `RM ${PREMIUM_PRICING.annualRM} / annually`}
                </p>
                <p className="text-xs text-[#425A4C]">
                  {billingCycle === 'monthly'
                    ? `or RM ${PREMIUM_PRICING.annualRM} / annually (Save 50%)`
                    : `RM ${PREMIUM_PRICING.monthlyRM.toFixed(2)} / month standard`}
                </p>
              </div>
            </div>
            <p className="text-sm text-[#425A4C] mt-1.5">
              Expanded daily curation with trending color combinations and priority item filters.
            </p>

            <div
              className="mt-4 inline-flex rounded-lg border border-[#CFE0D4] bg-[#F4F8F5] p-1 text-xs"
              role="group"
              aria-label="Premium billing cycle"
            >
              <button
                type="button"
                onClick={() => onChangeBillingCycle('monthly')}
                aria-pressed={billingCycle === 'monthly'}
                className={`px-3 py-1.5 rounded-md font-medium whitespace-nowrap transition-colors ${
                  billingCycle === 'monthly'
                    ? 'bg-white text-[#141413] shadow-xs'
                    : 'text-[#425A4C] hover:text-[#141413]'
                }`}
              >
                Monthly · RM {PREMIUM_PRICING.monthlyRM.toFixed(2)}/month
              </button>
              <button
                type="button"
                onClick={() => onChangeBillingCycle('annual')}
                aria-pressed={billingCycle === 'annual'}
                className={`px-3 py-1.5 rounded-md font-medium whitespace-nowrap transition-colors ${
                  billingCycle === 'annual'
                    ? 'bg-white text-[#2B4C3B] font-semibold shadow-xs'
                    : 'text-[#425A4C] hover:text-[#141413]'
                }`}
              >
                Annually · RM {PREMIUM_PRICING.annualRM}/annually (Save 50%)
              </button>
            </div>

            <ul className="mt-6 space-y-3 text-sm text-[#141413]">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#2B4C3B] shrink-0 mt-0.5" />
                <span>Up to 5 outfit suggestions at one time</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#2B4C3B] shrink-0 mt-0.5" />
                <span>
                  3 suggestions per palette across all trendy tones: Strawberry Matcha, Strawberry Banana,
                  Blueberry Milk, Espresso Oat &amp; Pistachio Cream
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#2B4C3B] shrink-0 mt-0.5" />
                <span>Priority item filtering by garment category and partner store</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#2B4C3B] shrink-0 mt-0.5" />
                <span>Exclusive 5% member discount at Panda Eyes &amp; Brands Outlet</span>
              </li>
            </ul>
          </div>

          <button
            type="button"
            onClick={() => {
              onSelectTier('premium');
              onGoToStylist();
            }}
            className="mt-8 w-full py-2.5 px-4 text-sm font-semibold rounded-lg bg-[#2B4C3B] hover:bg-[#213B2D] text-white transition-colors"
          >
            {currentTier === 'premium'
              ? 'Active Plan · Return to Stylist'
              : billingCycle === 'monthly'
                ? `Activate Premium · RM ${PREMIUM_PRICING.monthlyRM.toFixed(2)}/month`
                : `Activate Premium · RM ${PREMIUM_PRICING.annualRM}/annually`}
          </button>
        </div>
      </div>
    </section>
  );
}
