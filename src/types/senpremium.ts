export type CurrencyCode = 'FCFA' | 'EUR' | 'USD';
export type LanguageCode = 'FR' | 'EN';

export type SupportedCountry =
  | 'Burkina Faso'
  | "Côte d'Ivoire"
  | 'Sénégal'
  | 'Bénin'
  | 'Mali'
  | 'Guinée Conakry'
  | 'Togo';

export const SUPPORTED_COUNTRIES: SupportedCountry[] = [
  'Burkina Faso',
  "Côte d'Ivoire",
  'Sénégal',
  'Bénin',
  'Mali',
  'Guinée Conakry',
  'Togo',
];

export const COUNTRY_FLAGS: Record<SupportedCountry, string> = {
  'Burkina Faso': '🇧🇫',
  "Côte d'Ivoire": '🇨🇮',
  Sénégal: '🇸🇳',
  Bénin: '🇧🇯',
  Mali: '🇲🇱',
  'Guinée Conakry': '🇬🇳',
  Togo: '🇹🇬',
};

export type CategorySlug =
  | 'tous'
  | 'cartes-cadeaux'
  | 'gaming'
  | 'streaming-video'
  | 'musique'
  | 'logiciels'
  | 'securite'
  | 'bons-plans';

export type BrandKey =
  | 'netflix'
  | 'playstation'
  | 'itunes'
  | 'roblox'
  | 'binance'
  | 'disney'
  | 'prime'
  | 'spotify'
  | 'xbox'
  | 'freefire'
  | 'fortnite'
  | 'steam'
  | 'nintendo'
  | 'deezer'
  | 'youtube'
  | 'pubg'
  | 'canva'
  | 'capcut'
  | 'gemini'
  | 'crunchyroll'
  | 'surfshark'
  | 'snapchat'
  | 'picsart'
  | 'scribd'
  | 'discord'
  | 'telegram'
  | 'telegram_premium'
  | 'zepeto'
  | 'imvu'
  | 'nba2k'
  | 'gtavi'
  | 'bloodstrike'
  | 'deltaforce'
  | 'iptv'
  | 'openai'
  | 'grok'
  | 'adobe'
  | 'elevenlabs'
  | 'manus'
  | 'nordvpn'
  | 'lovable'
  | 'bolt'
  | 'replit';

export interface ProductVariant {
  id: string;
  label: string;
  sublabel?: string;
  priceFcfa: number;
  oldPriceFcfa?: number;
}

export interface Product {
  id: string;
  title: string;
  subtitleTag: string;
  brand: BrandKey;
  platformName: string;
  category: CategorySlug;
  categoryLabel: string;
  typeLabel: string;
  priceFcfa: number;
  oldPriceFcfa?: number;
  discountPercent?: number;
  rating: number;
  reviewCount: number;
  region?: string;
  denomination?: string;
  isDeal?: boolean;
  isPopular?: boolean;
  isRecommended?: boolean;
  inStock?: boolean;
  imageUrl?: string;
  priceOnRequest?: boolean;
  deliveryNote?: string;
  warningNote?: string;
  description: string;
  activationSteps: string[];
  variants?: ProductVariant[];
  optionGroupLabel?: string;
  durationGroupLabel?: string;
}

export interface PlatformItem {
  id: string;
  name: string;
  brand: BrandKey;
  offerCount: number;
  category: CategorySlug;
}

export interface Review {
  id: string;
  author: string;
  date: string;
  rating: number;
  comment: string;
  productId: string;
  productTitle: string;
  productReviewCount: number;
  brand: BrandKey;
  avatarBg: string;
  verified: boolean;
}

export interface GamePack {
  id: string;
  label: string;
  bonus?: string;
  priceFcfa: number;
}

export interface GameRechargeTitle {
  id: string;
  name: string;
  brand: BrandKey;
  currencyLabel: string;
  playerIdPlaceholder: string;
  packs: GamePack[];
}

export interface MarketplaceOffer {
  id: string;
  serviceName: string;
  brand: BrandKey;
  title: string;
  hostName: string;
  hostRating: number;
  verified: boolean;
  seatsTotal: number;
  seatsAvailable: number;
  pricePerMonthFcfa: number;
  isPopular?: boolean;
  isNew?: boolean;
  description: string;
}

export interface FaqItem {
  id: string;
  topic: 'activation' | 'paiement' | 'commande';
  topicLabel: string;
  question: string;
  answer: string;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  title: string;
  brand: BrandKey;
  variantLabel?: string;
  region?: string;
  playerId?: string;
  unitPriceFcfa: number;
  quantity: number;
}

export type PaymentMethod =
  | 'orange_money_bf'
  | 'moov_money_bf'
  | 'wave_bf'
  | 'binance_pay'
  | 'bybit_pay'
  | 'usdt_bep20';

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  orange_money_bf: 'Orange Money Burkina',
  moov_money_bf: 'Moov Money Burkina',
  wave_bf: 'Wave Burkina',
  binance_pay: 'Binance Pay',
  bybit_pay: 'Bybit Pay',
  usdt_bep20: 'USDT (BEP20)',
};

export type OrderStatus =
  | 'en_attente'
  | 'paiement_valide'
  | 'en_traitement'
  | 'livre'
  | 'rejete';

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; colorClass: string; bgClass: string; borderClass: string }
> = {
  en_attente: {
    label: 'En attente de validation',
    colorClass: 'text-amber-800',
    bgClass: 'bg-amber-50',
    borderClass: 'border-amber-200',
  },
  paiement_valide: {
    label: 'Paiement validé',
    colorClass: 'text-sky-800',
    bgClass: 'bg-sky-50',
    borderClass: 'border-sky-200',
  },
  en_traitement: {
    label: 'En traitement',
    colorClass: 'text-indigo-800',
    bgClass: 'bg-indigo-50',
    borderClass: 'border-indigo-200',
  },
  livre: {
    label: 'Livré',
    colorClass: 'text-emerald-800',
    bgClass: 'bg-emerald-50',
    borderClass: 'border-emerald-200',
  },
  rejete: {
    label: 'Rejeté',
    colorClass: 'text-rose-800',
    bgClass: 'bg-rose-50',
    borderClass: 'border-rose-200',
  },
};

export type EmailStatus = 'non_envoye' | 'envoye' | 'en_attente_config';

export interface OrderItem {
  productId: string;
  title: string;
  variantLabel?: string;
  region?: string;
  playerId?: string;
  quantity: number;
  unitPriceFcfa: number;
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  country: SupportedCountry;
  paymentMethod: PaymentMethod;
  paymentReference: string;
  totalFcfa: number;
  currency: CurrencyCode;
  status: OrderStatus;
  items: OrderItem[];
  deliveredContent: string;
  adminNote: string;
  emailStatus: EmailStatus;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface AppNotification {
  id: string;
  userId: string;
  orderId: string;
  title: string;
  message: string;
  type: 'paiement' | 'traitement' | 'livraison' | 'rejet' | 'support';
  read: boolean;
  createdAtMs: number;
}

export type KbCategory =
  | 'paiement'
  | 'commande'
  | 'livraison'
  | 'compte'
  | 'activation'
  | 'general';

export const KB_CATEGORY_LABELS: Record<KbCategory, string> = {
  paiement: 'Paiement Mobile Money',
  commande: 'Commandes & Suivi',
  livraison: 'Livraison & Délais',
  compte: 'Compte Client',
  activation: 'Guides d’activation',
  general: 'Général',
};

export interface KbArticle {
  id: string;
  category: KbCategory;
  title: string;
  keywords: string;
  answer: string;
  published: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface SupportMessage {
  sender: 'client' | 'admin';
  text: string;
  createdAtMs: number;
  imageDataUrl?: string;
}

export interface SupportQuestion {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  question: string;
  answer: string;
  messages?: SupportMessage[];
  status: 'ouvert' | 'repondu';
  createdAtMs: number;
  updatedAtMs: number;
}

export interface CountryPaymentConfig {
  orangeMoneyCode: string;
  orangeMoneyNumber: string;
  moovMoneyCode: string;
  moovMoneyNumber: string;
  waveInstructions: string;
  waveNumber: string;
}

export interface StoreSettings {
  orangeMoneyCode: string;
  orangeMoneyNumber: string;
  moovMoneyCode: string;
  moovMoneyNumber: string;
  waveInstructions: string;
  waveNumber: string;
  binancePayId: string;
  bybitUid: string;
  usdtBep20Address: string;
  cryptoInstructions: string;
  deliveryDelayNote: string;
  countryPayments?: Partial<Record<SupportedCountry, CountryPaymentConfig>>;
}

export const BURKINA_DEFAULT_PAYMENTS: CountryPaymentConfig = {
  orangeMoneyNumber: '+226 56 85 32 44',
  orangeMoneyCode: 'Transfert national Orange Money BF au +226 56 85 32 44 (code USSD modifiable dans l’admin)',
  moovMoneyNumber: '+226 51507834',
  moovMoneyCode: 'Transfert national Moov Money BF au +226 51507834 (code USSD modifiable dans l’admin)',
  waveNumber: '+22656853244',
  waveInstructions: 'Ouvrez votre application Wave Burkina et envoyez le montant exact au +22656853244.',
};

export const COUNTRY_AVAILABLE_MOBILE_METHODS: Record<SupportedCountry, PaymentMethod[]> = {
  'Burkina Faso': ['orange_money_bf', 'moov_money_bf', 'wave_bf'],
  "Côte d'Ivoire": ['orange_money_bf', 'wave_bf'],
  Sénégal: ['wave_bf'],
  Bénin: ['moov_money_bf'],
  Mali: ['orange_money_bf', 'wave_bf'],
  'Guinée Conakry': ['orange_money_bf', 'moov_money_bf', 'wave_bf'],
  Togo: ['moov_money_bf'],
};

export const DEFAULT_COUNTRY_PAYMENTS: Partial<Record<SupportedCountry, CountryPaymentConfig>> = {
  'Burkina Faso': { ...BURKINA_DEFAULT_PAYMENTS },
  Bénin: {
    orangeMoneyNumber: '',
    orangeMoneyCode: '',
    moovMoneyNumber: '+226 51507834',
    moovMoneyCode: '*855*1*1*3#',
    waveNumber: '',
    waveInstructions: '',
  },
  Togo: {
    orangeMoneyNumber: '',
    orangeMoneyCode: '',
    moovMoneyNumber: '+226 51507834',
    moovMoneyCode: '*155*1*2*22651507834# — Saisir le montant exact affiché et valider le paiement.',
    waveNumber: '',
    waveInstructions: '',
  },
  "Côte d'Ivoire": {
    orangeMoneyNumber: '+22656853244',
    orangeMoneyCode: '#144*13# — Choisir le Burkina Faso et le numéro +22656853244.',
    moovMoneyNumber: '',
    moovMoneyCode: '',
    waveNumber: '+22656853244',
    waveInstructions: 'Ouvrez votre application Wave et envoyez le montant exact au +22656853244.',
  },
  Sénégal: {
    orangeMoneyNumber: '',
    orangeMoneyCode: '',
    moovMoneyNumber: '',
    moovMoneyCode: '',
    waveNumber: '+22656853244',
    waveInstructions: 'Ouvrez votre application Wave et envoyez le montant exact au +22656853244.',
  },
  Mali: {
    orangeMoneyNumber: '+22656853244',
    orangeMoneyCode: '#144*1*2# — Choisir le Burkina Faso puis le numéro +22656853244, envoyer exactement le prix mentionné.',
    moovMoneyNumber: '',
    moovMoneyCode: '',
    waveNumber: '+22656853244',
    waveInstructions: 'Ouvrez votre application Wave et envoyez le montant exact au +22656853244.',
  },
};

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  orangeMoneyCode: BURKINA_DEFAULT_PAYMENTS.orangeMoneyCode,
  orangeMoneyNumber: BURKINA_DEFAULT_PAYMENTS.orangeMoneyNumber,
  moovMoneyCode: BURKINA_DEFAULT_PAYMENTS.moovMoneyCode,
  moovMoneyNumber: BURKINA_DEFAULT_PAYMENTS.moovMoneyNumber,
  waveInstructions: BURKINA_DEFAULT_PAYMENTS.waveInstructions,
  waveNumber: BURKINA_DEFAULT_PAYMENTS.waveNumber,
  binancePayId: '1036871979',
  bybitUid: '608193763',
  usdtBep20Address: '0x33ca43f5b2e6d9a83db480f7076c076ea65ea15d',
  cryptoInstructions:
    'Avant tout paiement en crypto (Binance Pay, Bybit Pay ou USDT BEP20), veuillez nous contacter afin que nous vous donnions le prix exact à payer en crypto. Pour USDT BEP20, utilisez le réseau BNB Smart Chain uniquement, puis saisissez votre TXID ou ID de transaction.',
  deliveryDelayNote: 'Validation du paiement puis livraison directement sur le site et par e-mail après vérification.',
  countryPayments: { ...DEFAULT_COUNTRY_PAYMENTS },
};

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  country?: SupportedCountry;
  referralCode: string;
  isAdmin: boolean;
}
