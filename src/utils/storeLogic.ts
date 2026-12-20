import type {
  CartItem,
  CategorySlug,
  CurrencyCode,
  KbArticle,
  MarketplaceOffer,
  PaymentMethod,
  Product,
  SupportedCountry,
  SupportMessage,
  SupportQuestion,
} from '../types/senpremium';

export type RechargePlatform = 'playstation' | 'itunes';
export type RechargeRegion = 'France' | 'USA' | 'Canada' | 'Italie' | 'Turquie';

const REGION_UNIT_RATES_FCFA: Record<RechargePlatform, Record<RechargeRegion, number>> = {
  playstation: {
    France: 750,
    USA: 660,
    Canada: 510,
    Italie: 750,
    Turquie: 720,
  },
  itunes: {
    France: 750,
    USA: 650,
    Canada: 500,
    Italie: 750,
    Turquie: 710,
  },
};

export const RECHARGE_PRESET_PRICES_FR: Record<
  number,
  { priceFcfa: number; oldPriceFcfa?: number; promo?: boolean }
> = {
  10: { priceFcfa: 7500 },
  20: { priceFcfa: 14400, oldPriceFcfa: 14900, promo: true },
  25: { priceFcfa: 18400 },
  30: { priceFcfa: 22500 },
  50: { priceFcfa: 37500 },
  60: { priceFcfa: 44500 },
  80: { priceFcfa: 59200 },
  100: { priceFcfa: 72500 },
  150: { priceFcfa: 108500 },
  200: { priceFcfa: 145000 },
};

export function formatSpaceNumber(value: number): string {
  const rounded = Math.round(value);
  return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function formatPrice(amountFcfa: number, currency: CurrencyCode): string {
  if (currency === 'EUR') {
    const eur = amountFcfa / 655.957;
    return `${eur.toFixed(2).replace('.', ',')} €`;
  }
  if (currency === 'USD') {
    const usd = amountFcfa / 600;
    return `$${usd.toFixed(2)}`;
  }
  return `${formatSpaceNumber(amountFcfa)} FCFA`;
}

export function calculateRechargePriceFcfa(
  platform: RechargePlatform,
  region: RechargeRegion,
  amount: number
): number {
  const clamped = Math.max(10, Math.min(300, Math.round(amount || 10)));
  if (platform === 'playstation' && region === 'France' && RECHARGE_PRESET_PRICES_FR[clamped]) {
    return RECHARGE_PRESET_PRICES_FR[clamped].priceFcfa;
  }
  const baseRate = REGION_UNIT_RATES_FCFA[platform][region];
  const volumeDiscount = clamped >= 100 ? 0.965 : clamped >= 50 ? 0.985 : 1;
  const raw = clamped * baseRate * volumeDiscount;
  return Math.round(raw / 100) * 100;
}

export interface ProductFilterOptions {
  query?: string;
  category?: CategorySlug | 'all';
  platform?: string;
  promoOnly?: boolean;
  sortBy?: 'popular' | 'price-asc' | 'price-desc' | 'discount';
}

export function filterProducts(products: Product[], options: ProductFilterOptions): Product[] {
  const q = (options.query ?? '').trim().toLowerCase();
  const cat =
    options.category && options.category !== 'tous' && options.category !== 'all'
      ? options.category
      : null;
  const platform = options.platform?.trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (cat === 'bons-plans' && !p.discountPercent && !p.isDeal) {
      return false;
    } else if (cat && cat !== 'bons-plans' && p.category !== cat) {
      return false;
    }
    if (platform && p.platformName.toLowerCase() !== platform && p.brand.toLowerCase() !== platform) {
      return false;
    }
    if (options.promoOnly && !p.discountPercent && !p.oldPriceFcfa) {
      return false;
    }
    if (q) {
      const haystack =
        `${p.title} ${p.platformName} ${p.categoryLabel} ${p.typeLabel} ${p.description}`.toLowerCase();
      return haystack.includes(q);
    }
    return true;
  });

  const sorted = [...filtered];
  if (options.sortBy === 'price-asc') {
    sorted.sort((a, b) => a.priceFcfa - b.priceFcfa);
  } else if (options.sortBy === 'price-desc') {
    sorted.sort((a, b) => b.priceFcfa - a.priceFcfa);
  } else if (options.sortBy === 'discount') {
    sorted.sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0));
  } else {
    sorted.sort((a, b) => (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0) || b.reviewCount - a.reviewCount);
  }
  return sorted;
}

export interface MarketplaceFilterOptions {
  service?: string;
  query?: string;
  verifiedOnly?: boolean;
  seatsOnly?: boolean;
  sortBy?: 'popular' | 'new' | 'price-asc';
}

export function filterMarketplaceOffers(
  offers: MarketplaceOffer[],
  options: MarketplaceFilterOptions
): MarketplaceOffer[] {
  const q = (options.query ?? '').trim().toLowerCase();
  const svc = options.service && options.service !== 'Tout' ? options.service.toLowerCase() : null;

  const filtered = offers.filter((offer) => {
    if (svc && !offer.serviceName.toLowerCase().includes(svc)) {
      return false;
    }
    if (options.verifiedOnly && !offer.verified) {
      return false;
    }
    if (options.seatsOnly && offer.seatsAvailable <= 0) {
      return false;
    }
    if (q) {
      const haystack =
        `${offer.serviceName} ${offer.title} ${offer.hostName} ${offer.description}`.toLowerCase();
      return haystack.includes(q);
    }
    return true;
  });

  const sorted = [...filtered];
  if (options.sortBy === 'price-asc') {
    sorted.sort((a, b) => a.pricePerMonthFcfa - b.pricePerMonthFcfa);
  } else if (options.sortBy === 'new') {
    sorted.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
  } else {
    sorted.sort((a, b) => (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0) || b.hostRating - a.hostRating);
  }
  return sorted;
}

const PROMO_CODES: Record<string, number> = {
  DWB5: 0.05,
  BIENVENUE: 0.05,
  GAMING10: 0.1,
};

export function calculateCartTotals(
  items: CartItem[],
  promoCode?: string
): {
  itemCount: number;
  subtotalFcfa: number;
  discountPercent: number;
  discountFcfa: number;
  totalFcfa: number;
  promoValid: boolean;
} {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalFcfa = items.reduce((sum, item) => sum + item.unitPriceFcfa * item.quantity, 0);
  const normalizedCode = (promoCode ?? '').trim().toUpperCase();
  const rate = PROMO_CODES[normalizedCode] ?? 0;
  const discountFcfa = Math.round((subtotalFcfa * rate) / 50) * 50;
  const totalFcfa = Math.max(0, subtotalFcfa - discountFcfa);
  return {
    itemCount,
    subtotalFcfa,
    discountPercent: Math.round(rate * 100),
    discountFcfa,
    totalFcfa,
    promoValid: rate > 0,
  };
}

export function isCryptoPaymentMethod(method: PaymentMethod): boolean {
  return method === 'binance_pay' || method === 'bybit_pay' || method === 'usdt_bep20';
}

export function validateCheckoutInput(input: {
  email: string;
  phone: string;
  paymentReference: string;
  country: SupportedCountry;
  paymentMethod: PaymentMethod;
}): {
  valid: boolean;
  errors: { email?: string; phone?: string; paymentReference?: string };
} {
  const errors: { email?: string; phone?: string; paymentReference?: string } = {};
  const email = input.email.trim();
  const phoneDigits = input.phone.replace(/\D/g, '');
  const ref = input.paymentReference.trim();
  const isCrypto = isCryptoPaymentMethod(input.paymentMethod);

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Veuillez saisir une adresse e-mail valide pour recevoir votre produit.';
  }

  if (phoneDigits.length < 8 || phoneDigits.length > 15) {
    errors.phone = isCrypto
      ? 'Veuillez saisir votre numéro de contact / WhatsApp (8 à 15 chiffres).'
      : 'Veuillez saisir le numéro Mobile Money utilisé pour le paiement (8 à 15 chiffres).';
  }

  if (ref.length < 3) {
    errors.paymentReference = isCrypto
      ? 'Veuillez indiquer votre TXID, Order ID ou référence de transfert Binance / Bybit.'
      : 'Veuillez indiquer l’ID ou la référence de transaction reçue par SMS après paiement.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateOrderCode(): string {
  return `DWB-${Math.floor(100000 + Math.random() * 899999)}`;
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ');
}

export function matchKbArticles(articles: KbArticle[], rawQuery: string): KbArticle[] {
  const cleaned = normalizeText(rawQuery).trim();
  if (!cleaned) return [];
  const terms = cleaned.split(/\s+/).filter((t) => t.length >= 2);
  if (terms.length === 0) return [];

  const scored = articles
    .filter((a) => a.published)
    .map((article) => {
      const titleNorm = normalizeText(article.title);
      const keywordsNorm = normalizeText(article.keywords);
      const answerNorm = normalizeText(article.answer);
      let score = 0;

      if (titleNorm.includes(cleaned)) score += 10;
      for (const term of terms) {
        if (titleNorm.includes(term)) score += 4;
        if (keywordsNorm.includes(term)) score += 3;
        if (answerNorm.includes(term)) score += 1;
      }
      return { article, score };
    })
    .filter((item) => item.score >= 3)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, 3).map((s) => s.article);
}

export function getSupportThreadMessages(
  item: Pick<SupportQuestion, 'question' | 'answer' | 'messages' | 'createdAtMs' | 'updatedAtMs'>
): SupportMessage[] {
  if (Array.isArray(item.messages) && item.messages.length > 0) {
    return item.messages.filter(
      (m): m is SupportMessage =>
        Boolean(m) &&
        (m.sender === 'client' || m.sender === 'admin') &&
        typeof m.text === 'string' &&
        m.text.length > 0 &&
        typeof m.createdAtMs === 'number'
    );
  }

  const baseCreated = item.createdAtMs > 0 ? item.createdAtMs : Date.now();
  const baseUpdated = item.updatedAtMs > 0 ? item.updatedAtMs : baseCreated;
  const thread: SupportMessage[] = [];

  if (item.question.length > 0) {
    thread.push({
      sender: 'client',
      text: item.question,
      createdAtMs: baseCreated,
    });
  }
  if (item.answer.length > 0) {
    thread.push({
      sender: 'admin',
      text: item.answer,
      createdAtMs: baseUpdated,
    });
  }
  return thread;
}

export function sanitizeSupportReply(raw: string, sender: 'client' | 'admin'): string {
  const maxLen = sender === 'client' ? 1200 : 2500;
  return raw.trim().slice(0, maxLen);
}

