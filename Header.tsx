import { SubscriptionTier } from '../types/stylist';

export type AppView = 'stylist' | 'partners' | 'lookbook' | 'membership';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  lookbookCount: number;
  tier: SubscriptionTier;
  onOpenMembership: () => void;
}

export function Header({
  activeView,
  onNavigate,
  lookbookCount,
  tier,
  onOpenMembership,
}: HeaderProps) {
  const navLinkClass = (isActive: boolean) =>
    `text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
      isActive
        ? 'text-[#141413] border-[#2B4C3B]'
        : 'text-[#5C5B57] border-transparent hover:text-[#141413]'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-[#F8F8F6]/95 backdrop-blur-sm border-b border-[#E5E4DF]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('stylist');
          }}
          className="font-display text-xl font-bold tracking-tight text-[#141413] whitespace-nowrap shrink-0"
        >
          PakagapoAtUPM
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6"
        >
          <button
            type="button"
            onClick={() => onNavigate('stylist')}
            className={navLinkClass(activeView === 'stylist')}
          >
            Today Looks
          </button>
          <button
            type="button"
            onClick={() => onNavigate('partners')}
            className={navLinkClass(activeView === 'partners')}
          >
            Our Partnership
          </button>
          <button
            type="button"
            onClick={() => onNavigate('lookbook')}
            className={navLinkClass(activeView === 'lookbook')}
          >
            Lookbook ({lookbookCount})
          </button>
          <button
            type="button"
            onClick={() => onNavigate('membership')}
            className={navLinkClass(activeView === 'membership')}
          >
            Membership
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenMembership}
            className={`px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
              tier === 'premium'
                ? 'bg-[#2B4C3B] text-white hover:bg-[#213B2D]'
                : 'bg-[#141413] text-white hover:bg-[#2C2C29]'
            }`}
          >
            {tier === 'premium' ? 'Premium Active' : 'Upgrade to Premium'}
          </button>
        </div>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-[#E5E4DF] px-4 py-1.5 flex items-center justify-between gap-2 overflow-x-auto"
      >
        <button
          type="button"
          onClick={() => onNavigate('stylist')}
          className={navLinkClass(activeView === 'stylist')}
        >
          Stylist
        </button>
        <button
          type="button"
          onClick={() => onNavigate('partners')}
          className={navLinkClass(activeView === 'partners')}
        >
          Partners
        </button>
        <button
          type="button"
          onClick={() => onNavigate('lookbook')}
          className={navLinkClass(activeView === 'lookbook')}
        >
          Lookbook ({lookbookCount})
        </button>
        <button
          type="button"
          onClick={() => onNavigate('membership')}
          className={navLinkClass(activeView === 'membership')}
        >
          Plans
        </button>
      </nav>
    </header>
  );
}
