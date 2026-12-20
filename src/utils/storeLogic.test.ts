import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  calculateRechargePriceFcfa,
  filterMarketplaceOffers,
  filterProducts,
  formatPrice,
  generateOrderCode,
  getSupportThreadMessages,
  matchKbArticles,
  sanitizeSupportReply,
  validateCheckoutInput,
} from './storeLogic';
import type { CartItem, KbArticle, MarketplaceOffer, Product } from '../types/senpremium';

test('formatPrice formats FCFA, EUR, and USD cleanly', () => {
  assert.equal(formatPrice(2500, 'FCFA'), '2 500 FCFA');
  assert.equal(formatPrice(14400, 'FCFA'), '14 400 FCFA');
  assert.equal(formatPrice(6560, 'EUR'), '10,00 €');
  assert.equal(formatPrice(6000, 'USD'), '$10.00');
});

test('calculateRechargePriceFcfa returns exact Digital World BF preset and custom prices', () => {
  assert.equal(calculateRechargePriceFcfa('playstation', 'France', 10), 7500);
  assert.equal(calculateRechargePriceFcfa('playstation', 'France', 20), 14400);
  assert.equal(calculateRechargePriceFcfa('playstation', 'France', 100), 72500);
  assert.equal(calculateRechargePriceFcfa('itunes', 'USA', 25), 16300);
  assert.equal(calculateRechargePriceFcfa('playstation', 'France', 40), 30000);
});

test('calculateCartTotals computes subtotal, DWB5 promo discount, and total', () => {
  const items: CartItem[] = [
    {
      cartKey: 'a',
      productId: 'netflix-1',
      title: 'NETFLIX 1 écran 1Mois',
      brand: 'netflix',
      unitPriceFcfa: 2500,
      quantity: 2,
    },
    {
      cartKey: 'b',
      productId: 'psn-10',
      title: 'PlayStation Network (PSN) 10€',
      brand: 'playstation',
      unitPriceFcfa: 7500,
      quantity: 1,
    },
  ];

  const base = calculateCartTotals(items);
  assert.equal(base.itemCount, 3);
  assert.equal(base.subtotalFcfa, 12500);
  assert.equal(base.totalFcfa, 12500);
  assert.equal(base.promoValid, false);

  const withPromo = calculateCartTotals(items, 'dwb5');
  assert.equal(withPromo.promoValid, true);
  assert.equal(withPromo.discountPercent, 5);
  assert.equal(withPromo.discountFcfa, 650);
  assert.equal(withPromo.totalFcfa, 11850);
});

test('filterProducts filters by query, category, and platform', () => {
  const sample: Product[] = [
    {
      id: '1',
      title: 'NETFLIX 1 écran 1Mois',
      subtitleTag: '1MOIS',
      brand: 'netflix',
      platformName: 'Netflix',
      category: 'streaming-video',
      categoryLabel: 'Streaming Video',
      typeLabel: '1Mois Premium 4K',
      priceFcfa: 2500,
      rating: 5,
      reviewCount: 40,
      description: 'Streaming 4K',
      activationSteps: [],
      isPopular: true,
    },
    {
      id: '2',
      title: 'PlayStation Network (PSN) 20€',
      subtitleTag: 'PSN 20€',
      brand: 'playstation',
      platformName: 'PlayStation',
      category: 'gaming',
      categoryLabel: 'Gaming',
      typeLabel: 'Code France',
      priceFcfa: 14400,
      oldPriceFcfa: 14900,
      discountPercent: 3,
      rating: 4.9,
      reviewCount: 121,
      description: 'Carte PSN France',
      activationSteps: [],
      isDeal: true,
    },
  ];

  assert.equal(filterProducts(sample, { query: 'netflix' }).length, 1);
  assert.equal(filterProducts(sample, { category: 'gaming' }).length, 1);
  assert.equal(filterProducts(sample, { promoOnly: true }).length, 1);
  assert.equal(filterProducts(sample, { sortBy: 'price-asc' })[0].id, '1');
});

test('filterMarketplaceOffers filters verified and seat availability', () => {
  const offers: MarketplaceOffer[] = [
    {
      id: 'm1',
      serviceName: 'Netflix',
      brand: 'netflix',
      title: 'Netflix 4K Famille',
      hostName: 'Moussa D.',
      hostRating: 4.9,
      verified: true,
      seatsTotal: 4,
      seatsAvailable: 2,
      pricePerMonthFcfa: 2200,
      description: 'Profil dédié',
    },
    {
      id: 'm2',
      serviceName: 'Spotify',
      brand: 'spotify',
      title: 'Spotify Duo',
      hostName: 'Awa N.',
      hostRating: 4.7,
      verified: false,
      seatsTotal: 2,
      seatsAvailable: 0,
      pricePerMonthFcfa: 1500,
      description: 'Complet',
    },
  ];

  assert.equal(filterMarketplaceOffers(offers, { verifiedOnly: true }).length, 1);
  assert.equal(filterMarketplaceOffers(offers, { seatsOnly: true }).length, 1);
  assert.equal(filterMarketplaceOffers(offers, { service: 'Spotify' }).length, 1);
});

test('validateCheckoutInput rejects invalid email, mobile money phone, and missing reference', () => {
  const bad = validateCheckoutInput({
    email: 'not-an-email',
    phone: '123',
    paymentReference: 'ab',
    country: 'Burkina Faso',
    paymentMethod: 'orange_money_bf',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.phone);
  assert.ok(bad.errors.paymentReference);

  const ok = validateCheckoutInput({
    email: 'client@digitalworldbf.com',
    phone: '70 12 34 56',
    paymentReference: 'OM-2026-98431',
    country: 'Burkina Faso',
    paymentMethod: 'wave_bf',
  });
  assert.equal(ok.valid, true);
});

test('generateOrderCode returns DWB- prefixed 6-digit code', () => {
  const code = generateOrderCode();
  assert.match(code, /^DWB-\d{6}$/);
});

test('matchKbArticles ranks relevant published French KB articles and ignores unpublished ones', () => {
  const articles: KbArticle[] = [
    {
      id: 'k1',
      title: 'Comment payer avec Orange Money Burkina',
      category: 'paiement',
      keywords: 'orange money moov wave burkina ussd code',
      answer: 'Composez le code USSD affiché dans le panier puis saisissez la référence SMS.',
      published: true,
      createdAtMs: 1,
      updatedAtMs: 1,
    },
    {
      id: 'k2',
      title: 'Brouillon paiement secret',
      category: 'paiement',
      keywords: 'orange money paiement',
      answer: 'Ne pas afficher.',
      published: false,
      createdAtMs: 1,
      updatedAtMs: 1,
    },
    {
      id: 'k3',
      title: 'Activer une carte PlayStation',
      category: 'activation',
      keywords: 'psn playstation code',
      answer: 'Ouvrez le PlayStation Store et utilisez le code à 12 caractères.',
      published: true,
      createdAtMs: 1,
      updatedAtMs: 1,
    },
  ];

  const hits = matchKbArticles(articles, 'payer orange');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].id, 'k1');

  assert.equal(matchKbArticles(articles, '').length, 0);
  assert.equal(matchKbArticles(articles, 'xyzzyq').length, 0);
});

test('getSupportThreadMessages synthesizes legacy Q&A docs verbatim and preserves threaded messages', () => {
  const legacyOpen = getSupportThreadMessages({
    question: "je m'appele Rodi",
    answer: '',
    createdAtMs: 1000,
    updatedAtMs: 1000,
  });
  assert.deepEqual(legacyOpen, [{ sender: 'client', text: "je m'appele Rodi", createdAtMs: 1000 }]);

  const legacyAnswered = getSupportThreadMessages({
    question: "je m'appele Rodi",
    answer: 'ok Que pui-je faire pourr vous ?',
    createdAtMs: 1000,
    updatedAtMs: 2500,
  });
  assert.deepEqual(legacyAnswered, [
    { sender: 'client', text: "je m'appele Rodi", createdAtMs: 1000 },
    { sender: 'admin', text: 'ok Que pui-je faire pourr vous ?', createdAtMs: 2500 },
  ]);

  const threaded = getSupportThreadMessages({
    question: "je m'appele Rodi",
    answer: 'Ancienne réponse',
    messages: [
      { sender: 'client', text: "je m'appele Rodi", createdAtMs: 1000 },
      { sender: 'admin', text: 'ok Que pui-je faire pourr vous ?', createdAtMs: 2500 },
      { sender: 'client', text: 'Je veux IPTV 3 mois', createdAtMs: 3000 },
    ],
    createdAtMs: 1000,
    updatedAtMs: 3000,
  });
  assert.equal(threaded.length, 3);
  assert.equal(threaded[2].sender, 'client');
  assert.equal(threaded[2].text, 'Je veux IPTV 3 mois');

  const fallbackTs = getSupportThreadMessages({
    question: 'Test ts',
    answer: '',
    createdAtMs: 0,
    updatedAtMs: 0,
  });
  assert.ok(fallbackTs[0].createdAtMs > 0);
});

test('sanitizeSupportReply trims and caps client vs admin replies', () => {
  assert.equal(sanitizeSupportReply('  Bonjour  ', 'client'), 'Bonjour');
  assert.equal(sanitizeSupportReply('a'.repeat(1500), 'client').length, 1200);
  assert.equal(sanitizeSupportReply('a'.repeat(3000), 'admin').length, 2500);
});

