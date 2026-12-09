/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { AppView, Header } from './components/Header';
import { LookbookView } from './components/LookbookView';
import { MembershipModal } from './components/MembershipModal';
import { MembershipView } from './components/MembershipView';
import { PartnerCheckoutDrawer } from './components/PartnerCheckoutDrawer';
import { PartnersView } from './components/PartnersView';
import { StylistView } from './components/StylistView';
import {
  BillingCycle,
  OutfitSuggestion,
  PricedOutfitItem,
  SavedLook,
  StylistCriteria,
  SubscriptionTier,
} from './types/stylist';
import { generateOutfitSuggestions } from './utils/stylistEngine';

const STORAGE_KEYS = {
  criteria: 'campusedit_criteria_v1',
  lookbook: 'campusedit_lookbook_v1',
};

const DEFAULT_CRITERIA: StylistCriteria = {
  tier: 'free',
  weather: 'sunny-humid',
  guideline: 'campus-casual',
  style: 'all',
  palette: 'all-classic',
  priorityCategory: 'all',
  partnerFilter: 'all',
};

function loadInitialCriteria(): StylistCriteria {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.criteria);
    if (!raw) {
      return DEFAULT_CRITERIA;
    }
    return { ...DEFAULT_CRITERIA, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CRITERIA;
  }
}

function loadInitialLookbook(): SavedLook[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.lookbook);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('stylist');
  const [criteria, setCriteria] = useState<StylistCriteria>(loadInitialCriteria);
  const [savedLooks, setSavedLooks] = useState<SavedLook[]>(loadInitialLookbook);
  const [isMembershipModalOpen, setIsMembershipModalOpen] = useState(false);
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [quickBuyItem, setQuickBuyItem] = useState<PricedOutfitItem | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.criteria, JSON.stringify(criteria));
    } catch {
      // Ignore storage quota errors
    }
  }, [criteria]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeView]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.lookbook, JSON.stringify(savedLooks));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedLooks]);

  const suggestions = useMemo(
    () => generateOutfitSuggestions(criteria),
    [criteria]
  );

  const savedIds = useMemo(
    () => new Set(savedLooks.map((look) => look.id)),
    [savedLooks]
  );

  const handleUpdateCriteria = (patch: Partial<StylistCriteria>) => {
    setCriteria((prev) => ({ ...prev, ...patch }));
  };

  const handleSelectTier = (tier: SubscriptionTier) => {
    setCriteria((prev) => ({
      ...prev,
      tier,
      ...(tier === 'free'
        ? { priorityCategory: 'all' }
        : {}),
    }));
  };

  const handleToggleSave = (outfit: OutfitSuggestion) => {
    setSavedLooks((prev) => {
      const exists = prev.some((item) => item.id === outfit.id);
      if (exists) {
        return prev.filter((item) => item.id !== outfit.id);
      }
      const nextEntry: SavedLook = {
        id: outfit.id,
        savedAt: new Date().toISOString(),
        dayTag: 'Monday Lecture',
        note: '',
        weatherId: criteria.weather,
        guidelineId: criteria.guideline,
        outfit,
      };
      return [nextEntry, ...prev];
    });
  };

  const handleRemoveLook = (outfitId: string) => {
    setSavedLooks((prev) => prev.filter((item) => item.id !== outfitId));
  };

  const handleUpdateLookMeta = (
    outfitId: string,
    dayTag: string,
    note: string
  ) => {
    setSavedLooks((prev) =>
      prev.map((item) =>
        item.id === outfitId ? { ...item, dayTag, note } : item
      )
    );
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#141413]">
      <Header
        activeView={activeView}
        onNavigate={setActiveView}
        lookbookCount={savedLooks.length}
        tier={criteria.tier}
        onOpenMembership={() => setIsMembershipModalOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'stylist' && (
          <StylistView
            criteria={criteria}
            suggestions={suggestions}
            savedIds={savedIds}
            onUpdateCriteria={handleUpdateCriteria}
            onToggleSave={handleToggleSave}
            onQuickBuyPartner={setQuickBuyItem}
            onOpenMembership={() => setIsMembershipModalOpen(true)}
            onNavigatePartners={() => setActiveView('partners')}
          />
        )}

        {activeView === 'lookbook' && (
          <LookbookView
            savedLooks={savedLooks}
            tier={criteria.tier}
            onRemoveLook={handleRemoveLook}
            onUpdateLookMeta={handleUpdateLookMeta}
            onQuickBuyPartner={setQuickBuyItem}
            onBrowseStylist={() => setActiveView('stylist')}
          />
        )}

        {activeView === 'partners' && (
          <PartnersView
            tier={criteria.tier}
            onQuickBuyPartner={setQuickBuyItem}
            onOpenMembership={() => setIsMembershipModalOpen(true)}
          />
        )}

        {activeView === 'membership' && (
          <MembershipView
            currentTier={criteria.tier}
            billingCycle={billingCycle}
            onChangeBillingCycle={setBillingCycle}
            onSelectTier={handleSelectTier}
            onGoToStylist={() => setActiveView('stylist')}
          />
        )}
      </main>

      <footer className="border-t border-[#E5E4DF] bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#5C5B57]">
          <p>
            CampusEdit · Daily student outfit curation · 5% Premium Member Discount at Panda Eyes
            &amp; Brands Outlet
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveView('stylist')}
              className="hover:text-[#141413]"
            >
              Daily Stylist
            </button>
            <button
              type="button"
              onClick={() => setActiveView('partners')}
              className="hover:text-[#141413]"
            >
              Partner Stores
            </button>
            <button
              type="button"
              onClick={() => setActiveView('lookbook')}
              className="hover:text-[#141413]"
            >
              Personal Lookbook
            </button>
          </div>
        </div>
      </footer>

      <MembershipModal
        isOpen={isMembershipModalOpen}
        currentTier={criteria.tier}
        billingCycle={billingCycle}
        onChangeBillingCycle={setBillingCycle}
        onSelectTier={handleSelectTier}
        onClose={() => setIsMembershipModalOpen(false)}
      />

      <PartnerCheckoutDrawer
        item={quickBuyItem}
        tier={criteria.tier}
        onOpenMembership={() => {
          setQuickBuyItem(null);
          setIsMembershipModalOpen(true);
        }}
        onClose={() => setQuickBuyItem(null)}
      />
    </div>
  );
}
