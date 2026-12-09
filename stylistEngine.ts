import {
  OUTFIT_TEMPLATES,
  PALETTE_OPTIONS,
  PARTNER_DISCOUNT_RATE,
  STORES,
} from '../data/catalog';
import {
  ColorPaletteId,
  OutfitItem,
  OutfitSuggestion,
  OutfitTemplate,
  PartnerFilterMode,
  PricedOutfitItem,
  PriorityFilterCategory,
  StoreName,
  StylistCriteria,
  SubscriptionTier,
} from '../types/stylist';

export const FREE_SUGGESTION_LIMIT = 3;
export const PREMIUM_SUGGESTION_LIMIT = 5;
export const FREE_PALETTE_SUGGESTION_LIMIT = 2;
export const PREMIUM_PALETTE_SUGGESTION_LIMIT = 3;

export function getSuggestionLimit(
  tier: SubscriptionTier,
  palette: ColorPaletteId = 'all-classic'
): number {
  const effectivePalette = getEffectivePalette(palette, tier);
  if (effectivePalette !== 'all-classic') {
    return tier === 'premium'
      ? PREMIUM_PALETTE_SUGGESTION_LIMIT
      : FREE_PALETTE_SUGGESTION_LIMIT;
  }
  return tier === 'premium' ? PREMIUM_SUGGESTION_LIMIT : FREE_SUGGESTION_LIMIT;
}

export function isPartnerStore(store: StoreName): boolean {
  return STORES[store]?.isPartner ?? false;
}

export function calculatePartnerPrice(
  priceRM: number,
  store: StoreName,
  tier: SubscriptionTier = 'free'
): {
  originalPriceRM: number;
  finalPriceRM: number;
  discountAmountRM: number;
  hasDiscount: boolean;
} {
  const roundedOriginal = Math.round(priceRM * 100) / 100;
  if (!isPartnerStore(store) || tier !== 'premium') {
    return {
      originalPriceRM: roundedOriginal,
      finalPriceRM: roundedOriginal,
      discountAmountRM: 0,
      hasDiscount: false,
    };
  }
  const discountAmountRM = Math.round(roundedOriginal * PARTNER_DISCOUNT_RATE * 100) / 100;
  const finalPriceRM = Math.round((roundedOriginal - discountAmountRM) * 100) / 100;
  return {
    originalPriceRM: roundedOriginal,
    finalPriceRM,
    discountAmountRM,
    hasDiscount: true,
  };
}

export function buildDirectPurchaseUrl(
  item: OutfitItem,
  tier: SubscriptionTier = 'free'
): string {
  if (item.directUrl) {
    return item.directUrl;
  }

  const storeInfo = STORES[item.store];
  const baseUrl = storeInfo.storeBaseUrl;

  if (storeInfo.preserveExactUrl) {
    return baseUrl;
  }

  if (baseUrl.endsWith('q=')) {
    const query = encodeURIComponent(item.directQuery);
    if (tier === 'premium' && storeInfo.isPartner && storeInfo.promoCode) {
      return `${baseUrl}${query}&ref=campusedit&discount=${storeInfo.promoCode}`;
    }
    return `${baseUrl}${query}`;
  }

  const parsed = new URL(baseUrl);
  parsed.searchParams.set('q', item.directQuery);
  if (tier === 'premium' && storeInfo.isPartner && storeInfo.promoCode) {
    parsed.searchParams.set('ref', 'campusedit');
    parsed.searchParams.set('discount', storeInfo.promoCode);
  }
  return parsed.toString();
}

export function priceOutfitItems(
  items: OutfitItem[],
  priorityCategory: PriorityFilterCategory = 'all',
  partnerFilter: PartnerFilterMode = 'all',
  tier: SubscriptionTier = 'free'
): PricedOutfitItem[] {
  const priced = items.map((item) => {
    const pricing = calculatePartnerPrice(item.priceRM, item.store, tier);
    const categoryMatched =
      priorityCategory !== 'all' && item.category === priorityCategory;
    const storeMatched =
      (partnerFilter === 'partners-only' && isPartnerStore(item.store)) ||
      (partnerFilter === 'Panda Eyes' && item.store === 'Panda Eyes') ||
      (partnerFilter === 'Brands Outlet' && item.store === 'Brands Outlet');

    return {
      ...item,
      originalPriceRM: pricing.originalPriceRM,
      finalPriceRM: pricing.finalPriceRM,
      discountAmountRM: pricing.discountAmountRM,
      isPartnerDiscounted: pricing.hasDiscount,
      isPriorityMatched: categoryMatched || storeMatched,
      directPurchaseUrl: buildDirectPurchaseUrl(item, tier),
    };
  });

  if (priorityCategory !== 'all' || partnerFilter !== 'all') {
    priced.sort((a, b) => {
      if (a.isPriorityMatched !== b.isPriorityMatched) {
        return a.isPriorityMatched ? -1 : 1;
      }
      if (a.isPartnerDiscounted !== b.isPartnerDiscounted) {
        return a.isPartnerDiscounted ? -1 : 1;
      }
      return 0;
    });
  }

  return priced;
}

export function calculateOutfitTotals(items: PricedOutfitItem[]): {
  originalTotalRM: number;
  finalTotalRM: number;
  totalSavingsRM: number;
  partnerItemCount: number;
} {
  let originalTotalRM = 0;
  let finalTotalRM = 0;
  let totalSavingsRM = 0;
  let partnerItemCount = 0;

  for (const item of items) {
    originalTotalRM += item.originalPriceRM;
    finalTotalRM += item.finalPriceRM;
    totalSavingsRM += item.discountAmountRM;
    if (isPartnerStore(item.store)) {
      partnerItemCount += 1;
    }
  }

  return {
    originalTotalRM: Math.round(originalTotalRM * 100) / 100,
    finalTotalRM: Math.round(finalTotalRM * 100) / 100,
    totalSavingsRM: Math.round(totalSavingsRM * 100) / 100,
    partnerItemCount,
  };
}

export function getEffectivePalette(
  paletteId: ColorPaletteId,
  tier: SubscriptionTier
): ColorPaletteId {
  const paletteObj = PALETTE_OPTIONS.find((p) => p.id === paletteId);
  if (!paletteObj) {
    return 'all-classic';
  }
  if (paletteObj.isPremiumOnly && tier !== 'premium') {
    return 'all-classic';
  }
  return paletteId;
}

function scoreTemplate(
  template: OutfitTemplate,
  criteria: StylistCriteria,
  effectivePalette: ColorPaletteId,
  effectivePriority: PriorityFilterCategory,
  effectivePartnerFilter: PartnerFilterMode
): number {
  let score = 0;

  if (template.compliantGuidelines.includes(criteria.guideline)) {
    score += 100;
  }

  if (template.weatherFit.includes(criteria.weather)) {
    score += 50;
  }

  if (criteria.style === 'all' || template.styles.includes(criteria.style)) {
    score += 25;
  }

  const paletteMeta = PALETTE_OPTIONS.find((p) => p.id === template.paletteId);

  if (effectivePalette === 'all-classic') {
    if (criteria.tier === 'free' && paletteMeta && !paletteMeta.isPremiumOnly) {
      score += 20;
    }
  } else if (template.paletteId === effectivePalette) {
    score += 75;
  }

  if (effectivePriority !== 'all') {
    const hasPriorityCategory = template.items.some(
      (item) => item.category === effectivePriority
    );
    if (hasPriorityCategory) {
      score += 35;
    }
    const hasPartnerPriorityItem = template.items.some(
      (item) => item.category === effectivePriority && isPartnerStore(item.store)
    );
    if (hasPartnerPriorityItem) {
      score += 10;
    }
  }

  if (effectivePartnerFilter === 'Panda Eyes') {
    const count = template.items.filter((i) => i.store === 'Panda Eyes').length;
    score += count * 15;
  } else if (effectivePartnerFilter === 'Brands Outlet') {
    const count = template.items.filter((i) => i.store === 'Brands Outlet').length;
    score += count * 15;
  } else if (effectivePartnerFilter === 'partners-only') {
    const count = template.items.filter((i) => isPartnerStore(i.store)).length;
    score += count * 8;
  }

  return score;
}

export function generateOutfitSuggestions(
  criteria: StylistCriteria
): OutfitSuggestion[] {
  const effectivePalette = getEffectivePalette(criteria.palette, criteria.tier);
  const limit = getSuggestionLimit(criteria.tier, effectivePalette);
  const effectivePriority: PriorityFilterCategory =
    criteria.tier === 'premium' ? criteria.priorityCategory : 'all';
  const effectivePartnerFilter: PartnerFilterMode = criteria.partnerFilter;

  let pool: OutfitTemplate[];

  if (effectivePalette !== 'all-classic') {
    // Scope strictly to the selected palette so Free shows 2 looks and Premium shows 3 looks per palette
    pool = OUTFIT_TEMPLATES.filter((t) => t.paletteId === effectivePalette);

    const guidelineExact = pool.filter((t) =>
      t.compliantGuidelines.includes(criteria.guideline)
    );
    if (guidelineExact.length >= limit) {
      pool = guidelineExact;
    }

    const weatherExact = pool.filter((t) => t.weatherFit.includes(criteria.weather));
    if (weatherExact.length >= limit) {
      pool = weatherExact;
    }
  } else {
    // Always enforce university guideline compliance first on Classic Campus Mix
    pool = OUTFIT_TEMPLATES.filter((t) =>
      t.compliantGuidelines.includes(criteria.guideline)
    );

    const weatherExact = pool.filter((t) => t.weatherFit.includes(criteria.weather));
    if (weatherExact.length >= limit) {
      pool = weatherExact;
    }

    // If Free tier, prefer non-premium-only palettes unless needed to meet 3 suggestions
    if (criteria.tier === 'free') {
      const freePool = pool.filter((t) => {
        const p = PALETTE_OPTIONS.find((opt) => opt.id === t.paletteId);
        return !p?.isPremiumOnly;
      });
      if (freePool.length >= limit) {
        pool = freePool;
      }
    }
  }

  const scored = pool
    .map((template) => ({
      template,
      score: scoreTemplate(
        template,
        criteria,
        effectivePalette,
        effectivePriority,
        effectivePartnerFilter
      ),
    }))
    .sort((a, b) => b.score - a.score);

  const selected = scored.slice(0, limit);

  return selected.map(({ template, score }) => {
    const pricedItems = priceOutfitItems(
      template.items,
      effectivePriority,
      effectivePartnerFilter,
      criteria.tier
    );
    const totals = calculateOutfitTotals(pricedItems);
    const palette =
      PALETTE_OPTIONS.find((p) => p.id === template.paletteId) ?? PALETTE_OPTIONS[0];

    return {
      id: template.id,
      title: template.title,
      subtitle: template.subtitle,
      imagePath: template.imagePath,
      palette,
      complianceNote: template.complianceNote,
      weatherNote: template.weatherNote,
      hijabSuggestion: template.hijabSuggestion,
      compliantGuidelines: template.compliantGuidelines,
      weatherFit: template.weatherFit,
      items: pricedItems,
      originalTotalRM: totals.originalTotalRM,
      finalTotalRM: totals.finalTotalRM,
      totalSavingsRM: totals.totalSavingsRM,
      partnerItemCount: totals.partnerItemCount,
      matchScore: score,
    };
  });
}

export function formatRM(value: number): string {
  return `RM ${value.toFixed(2)}`;
}
