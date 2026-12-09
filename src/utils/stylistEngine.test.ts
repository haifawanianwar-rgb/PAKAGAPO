import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDirectPurchaseUrl,
  calculateOutfitTotals,
  calculatePartnerPrice,
  generateOutfitSuggestions,
  getEffectivePalette,
  getSuggestionLimit,
} from './stylistEngine';

test('subscription tier enforces 3 suggestions for free and 5 for premium', () => {
  assert.equal(getSuggestionLimit('free'), 3);
  assert.equal(getSuggestionLimit('premium'), 5);

  const freeOutfits = generateOutfitSuggestions({
    tier: 'free',
    weather: 'sunny-humid',
    guideline: 'campus-casual',
    style: 'all',
    palette: 'all-classic',
    priorityCategory: 'all',
    partnerFilter: 'all',
  });
  assert.equal(freeOutfits.length, 3);
  for (const outfit of freeOutfits) {
    assert.equal(outfit.totalSavingsRM, 0);
    assert.ok(outfit.items.every((item) => !item.isPartnerDiscounted));
    assert.ok(outfit.hijabSuggestion.shadeName.length > 0);
    assert.ok(outfit.hijabSuggestion.fabric.length > 0);
    assert.ok(outfit.hijabSuggestion.styleTip.length > 0);
  }

  const premiumOutfits = generateOutfitSuggestions({
    tier: 'premium',
    weather: 'sunny-humid',
    guideline: 'campus-casual',
    style: 'all',
    palette: 'all-classic',
    priorityCategory: 'all',
    partnerFilter: 'all',
  });
  assert.equal(premiumOutfits.length, 5);
  for (const outfit of premiumOutfits) {
    assert.ok(outfit.hijabSuggestion.shadeName.length > 0);
  }
});

test('5% subscriber discount applies strictly to Panda Eyes and Brands Outlet on premium tier only', () => {
  const pandaFree = calculatePartnerPrice(100, 'Panda Eyes', 'free');
  assert.equal(pandaFree.hasDiscount, false);
  assert.equal(pandaFree.discountAmountRM, 0);
  assert.equal(pandaFree.finalPriceRM, 100);

  const brandsFree = calculatePartnerPrice(80, 'Brands Outlet', 'free');
  assert.equal(brandsFree.hasDiscount, false);
  assert.equal(brandsFree.discountAmountRM, 0);
  assert.equal(brandsFree.finalPriceRM, 80);

  const pandaPremium = calculatePartnerPrice(100, 'Panda Eyes', 'premium');
  assert.equal(pandaPremium.hasDiscount, true);
  assert.equal(pandaPremium.discountAmountRM, 5);
  assert.equal(pandaPremium.finalPriceRM, 95);

  const brandsOutletPremium = calculatePartnerPrice(80, 'Brands Outlet', 'premium');
  assert.equal(brandsOutletPremium.hasDiscount, true);
  assert.equal(brandsOutletPremium.discountAmountRM, 4);
  assert.equal(brandsOutletPremium.finalPriceRM, 76);

  const uniqlo = calculatePartnerPrice(129.9, 'Uniqlo', 'premium');
  assert.equal(uniqlo.hasDiscount, false);
  assert.equal(uniqlo.discountAmountRM, 0);
  assert.equal(uniqlo.finalPriceRM, 129.9);

  const fos = calculatePartnerPrice(89, 'F.O.S', 'premium');
  assert.equal(fos.hasDiscount, false);

  const muji = calculatePartnerPrice(119, 'Muji', 'premium');
  assert.equal(muji.hasDiscount, false);
});

test('university guidelines strictly filter compliant outfits across all tiers', () => {
  const labOutfits = generateOutfitSuggestions({
    tier: 'premium',
    weather: 'rainy-monsoon',
    guideline: 'lab-workshop',
    style: 'all',
    palette: 'all-classic',
    priorityCategory: 'all',
    partnerFilter: 'all',
  });

  assert.equal(labOutfits.length, 5);
  for (const outfit of labOutfits) {
    assert.ok(outfit.compliantGuidelines.includes('lab-workshop'));
  }

  const vivaOutfits = generateOutfitSuggestions({
    tier: 'premium',
    weather: 'ac-lecture',
    guideline: 'formal-viva',
    style: 'all',
    palette: 'all-classic',
    priorityCategory: 'all',
    partnerFilter: 'all',
  });

  assert.equal(vivaOutfits.length, 5);
  for (const outfit of vivaOutfits) {
    assert.ok(outfit.compliantGuidelines.includes('formal-viva'));
  }
});

test('color palettes return 2 suggestions per palette on free plan and 3 suggestions per palette on premium plan', () => {
  assert.equal(getEffectivePalette('strawberry-matcha', 'free'), 'all-classic');
  assert.equal(getEffectivePalette('strawberry-matcha', 'premium'), 'strawberry-matcha');
  assert.equal(getSuggestionLimit('free', 'monochrome-slate'), 2);
  assert.equal(getSuggestionLimit('premium', 'monochrome-slate'), 3);
  assert.equal(getSuggestionLimit('premium', 'strawberry-matcha'), 3);

  const freePalettes = ['monochrome-slate', 'earthy-oat'] as const;
  for (const palette of freePalettes) {
    const results = generateOutfitSuggestions({
      tier: 'free',
      weather: 'sunny-humid',
      guideline: 'campus-casual',
      style: 'all',
      palette,
      priorityCategory: 'all',
      partnerFilter: 'all',
    });
    assert.equal(results.length, 2, `Expected 2 free suggestions for ${palette}`);
    assert.ok(results.every((r) => r.palette.id === palette));
  }

  const allSpecificPalettes = [
    'monochrome-slate',
    'earthy-oat',
    'strawberry-matcha',
    'strawberry-banana',
    'blueberry-milk',
    'espresso-oat',
    'pistachio-cream',
  ] as const;

  for (const palette of allSpecificPalettes) {
    const results = generateOutfitSuggestions({
      tier: 'premium',
      weather: 'ac-lecture',
      guideline: 'campus-casual',
      style: 'all',
      palette,
      priorityCategory: 'all',
      partnerFilter: 'all',
    });
    assert.equal(results.length, 3, `Expected 3 premium suggestions for ${palette}`);
    assert.ok(results.every((r) => r.palette.id === palette));
  }
});

test('premium priority item filtering surfaces prioritized category first in item breakdown', () => {
  const results = generateOutfitSuggestions({
    tier: 'premium',
    weather: 'sunny-humid',
    guideline: 'campus-casual',
    style: 'all',
    palette: 'all-classic',
    priorityCategory: 'footwear',
    partnerFilter: 'all',
  });

  assert.ok(results.length > 0);
  const firstOutfit = results[0];
  assert.equal(firstOutfit.items[0].category, 'footwear');
  assert.equal(firstOutfit.items[0].isPriorityMatched, true);

  const totals = calculateOutfitTotals(firstOutfit.items);
  assert.ok(totals.partnerItemCount >= 1);
  assert.ok(totals.totalSavingsRM > 0);
});

test('Brands Outlet direct purchase URL uses Padini Brands Outlet link and includes discount only for premium', () => {
  const boItem = {
    id: 'bo-test',
    name: 'Relaxed Butter Yellow Oxford Shirt',
    category: 'top' as const,
    colorName: 'Banana Butter',
    colorHex: '#F0DE8C',
    store: 'Brands Outlet' as const,
    priceRM: 65.9,
    sku: 'BO-OXF-512',
    sizes: ['S', 'M', 'L'],
    material: 'Cotton Oxford',
    directQuery: 'Pastel Yellow Oxford Shirt',
  };

  const freeUrl = new URL(buildDirectPurchaseUrl(boItem, 'free'));
  assert.equal(freeUrl.origin + freeUrl.pathname, 'https://www.padini.com/brands/brands-outlet/garage-inc.html');
  assert.equal(freeUrl.searchParams.get('discount'), null);

  const parsed = new URL(buildDirectPurchaseUrl(boItem, 'premium'));
  assert.equal(parsed.origin + parsed.pathname, 'https://www.padini.com/brands/brands-outlet/garage-inc.html');
  assert.equal(parsed.searchParams.get('discount'), 'UPMFITS67');
});

test('Muji direct purchase URL uses muji.com.my and preserves srsltid', () => {
  const url = buildDirectPurchaseUrl({
    id: 'mj-test',
    name: 'Organic Crisp White Poplin Shirt',
    category: 'top',
    colorName: 'Optic White',
    colorHex: '#FAFAFA',
    store: 'Muji',
    priceRM: 119.0,
    sku: 'MJ-POP-211',
    sizes: ['XS', 'S', 'M', 'L'],
    material: '100% Organic Cotton Poplin',
    directQuery: 'Organic Cotton Poplin Shirt White',
  });

  const parsed = new URL(url);
  assert.equal(parsed.origin + parsed.pathname, 'https://www.muji.com.my/');
  assert.equal(
    parsed.searchParams.get('srsltid'),
    'AY6E9623LlAdn_IcQ3420TTYbgHH3Zf3NLBJiO7wctAtnqDMC26usk-r'
  );
  assert.equal(parsed.searchParams.get('discount'), null);
});

test('Panda Eyes preserves exact Shopee and TikTok Shop URLs', async () => {
  const { STORES } = await import('../data/catalog');
  const url = buildDirectPurchaseUrl({
    id: 'pe-test',
    name: 'Cloud-Step Campus Sneakers',
    category: 'footwear',
    colorName: 'Chalk White',
    colorHex: '#F3F2EE',
    store: 'Panda Eyes',
    priceRM: 119.0,
    sku: 'PE-SNK-104',
    sizes: ['37', '38', '39', '40'],
    material: 'Microfiber Mesh',
    directQuery: 'Panda Eyes Sneakers',
  });

  assert.equal(url, 'https://my.shp.ee/vDo4vom3');
  assert.deepEqual(STORES['Panda Eyes'].shopChannels, [
    {
      label: 'TikTok Shop',
      url: 'https://www.tiktok.com/@pandaeyesofficialstore?is_from_webapp=1&sender_device=pc',
    },
    {
      label: 'Shopee',
      url: 'https://my.shp.ee/vDo4vom3',
    },
  ]);
});

test('Navy Fleece Full-Zip Jacket links directly to the exact Uniqlo product URL', () => {
  const outfits = generateOutfitSuggestions({
    tier: 'free',
    weather: 'sunny-humid',
    guideline: 'campus-casual',
    style: 'all',
    palette: 'all-classic',
    priorityCategory: 'all',
    partnerFilter: 'all',
  });

  const ls04 = outfits.find((o) => o.id === 'outfit-ls-04');
  assert.ok(ls04);
  const jacket = ls04.items.find((i) => i.id === 'ls04-outer');
  assert.ok(jacket);
  assert.equal(jacket.name, 'Navy Fleece Full-Zip Jacket');
  assert.equal(jacket.store, 'Uniqlo');
  assert.equal(
    jacket.directPurchaseUrl,
    'https://www.uniqlo.com/my/en/products/E450195-000/00?utm_content=tact_purch_adv_cust-combine_18-54_kanshasai-offer-launch_27nov-30nov_men&utm_term=tact_purch_adv_cust-combine_18-54_kanshasai-offer-launch_27nov-03dec_men&gad_source=1&gad_campaignid=23328955565&gbraid=0AAAAADGXlw2WY8UAt2TkiHuLy_hwlsV86&gclid=CjwKCAiAoL_YBhAnEiwADSU8Es641w3b6yZFPIjtnrW_cY1KjGQ4kcC8C60iwtkgLtzCgcve_2rGdxoCXogQAvD_BwE&colorDisplayCode=69&sizeDisplayCode=007'
  );

  const premiumOutfits = generateOutfitSuggestions({
    tier: 'premium',
    weather: 'sunny-humid',
    guideline: 'lab-workshop',
    style: 'all',
    palette: 'all-classic',
    priorityCategory: 'all',
    partnerFilter: 'all',
  });
  const ls04Prem = premiumOutfits.find((o) => o.id === 'outfit-ls-04');
  assert.ok(ls04Prem);
  const polo = ls04Prem.items.find((i) => i.id === 'ls04-top');
  assert.ok(polo);
  assert.equal(polo.finalPriceRM, 50);
});

test('Panda Eyes featured picks render exact names and 5% discounted Premium prices', async () => {
  const { PANDA_EYES_FEATURED_ITEMS } = await import('../data/catalog');
  const { formatRM, priceOutfitItems } = await import('./stylistEngine');
  const priced = priceOutfitItems(PANDA_EYES_FEATURED_ITEMS, 'all', 'all', 'premium');

  assert.equal(priced.length, 3);
  assert.equal(priced[0].colorName, 'COFFEE');
  assert.deepEqual(priced[0].sizes, ['Freesize']);
  assert.equal(priced[1].colorName, 'Milk Tea');
  assert.deepEqual(priced[1].sizes, ['Free Size']);
  assert.equal(priced[2].colorName, 'Maroon');
  assert.deepEqual(priced[2].sizes, ['S/M', 'L/XL']);
  assert.deepEqual(
    priced.map((item) => ({ name: item.name, price: formatRM(item.finalPriceRM) })),
    [
      { name: 'Barrel Ballon Unisex Pants', price: 'RM 26.50' },
      { name: 'SOFEA Pants', price: 'RM 16.48' },
      { name: 'RIBINA Knit Cardigan', price: 'RM 33.57' },
    ]
  );
});

test('Brands Outlet featured picks and specialty render exact names, copy, and 5% discounted Premium prices', async () => {
  const { BRANDS_OUTLET_FEATURED_ITEMS, STORES } = await import('../data/catalog');
  const { formatRM, priceOutfitItems } = await import('./stylistEngine');
  const priced = priceOutfitItems(BRANDS_OUTLET_FEATURED_ITEMS, 'all', 'all', 'premium');

  assert.equal(
    STORES['Brands Outlet'].specialty,
    "From casual to formal by POLO, ROPE', Studio, and etc."
  );
  assert.equal(priced.length, 3);
  assert.equal(priced[0].colorName, 'Light blue');
  assert.deepEqual(priced[0].sizes, ['S', 'M', 'L', 'XL']);
  assert.equal(priced[1].colorName, 'Green');
  assert.deepEqual(priced[1].sizes, ['S', 'M', 'L', 'XL']);
  assert.deepEqual(priced[2].sizes, ['S', 'M', 'L', 'XL']);
  assert.deepEqual(
    priced.map((item) => ({ name: item.name, price: formatRM(item.finalPriceRM) })),
    [
      { name: 'Garage Casual Long Jeans Ladies', price: 'RM 49.90' },
      { name: 'Ropé Casual Long Sleeve Shirt Ladies', price: 'RM 49.90' },
      { name: 'Studio Work Top Polo Shirt Men', price: 'RM 59.90' },
    ]
  );
});
