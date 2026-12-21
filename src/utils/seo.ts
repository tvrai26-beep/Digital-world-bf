export interface PageSeoOptions {
  title: string;
  description: string;
  keywords?: string;
  path?: string;
  image?: string;
  type?: 'website' | 'product' | 'article';
  noindex?: boolean;
  priceFcfa?: number;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
}

export const SITE_URL = 'https://www.digitalworldbf.online';
const DEFAULT_OG_IMAGE = '/assets/aistudio/Couverture_fb_Logo_fd5f7c3e.jpeg';
const JSON_LD_ATTR = 'data-dw-seo-jsonld';

export const WEST_AFRICA_COUNTRIES = [
  'Burkina Faso',
  "Côte d'Ivoire",
  'Sénégal',
  'Bénin',
  'Mali',
  'Togo',
  'Guinée',
] as const;

export const WEST_AFRICA_CITIES = [
  'Ouagadougou',
  'Bobo-Dioulasso',
  'Abidjan',
  'Dakar',
  'Cotonou',
  'Bamako',
  'Lomé',
  'Conakry',
] as const;

export const WEST_AFRICA_KEYWORDS_BASE =
  "Burkina Faso, Côte d'Ivoire, Sénégal, Bénin, Mali, Togo, Guinée, Afrique de l'Ouest, Ouagadougou, Abidjan, Dakar, Cotonou, Bamako, Lomé, Orange Money, Moov Money, Wave, Binance Pay, USDT, FCFA, pas cher, livraison rapide, Digital World BF";

function upsertMeta(selector: string, attrs: Record<string, string>, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    Object.entries(attrs).forEach(([k, v]) => el!.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMeta(selector: string) {
  document.head.querySelectorAll(selector).forEach((el) => el.remove());
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function toAbsoluteUrl(urlOrPath: string): string {
  if (/^https?:\/\//i.test(urlOrPath)) return urlOrPath;
  const origin =
    typeof window !== 'undefined' && window.location.hostname !== 'localhost'
      ? window.location.origin
      : SITE_URL;
  return `${origin}${urlOrPath.startsWith('/') ? urlOrPath : `/${urlOrPath}`}`;
}

export function clearDynamicJsonLd() {
  document.head.querySelectorAll(`script[${JSON_LD_ATTR}]`).forEach((node) => node.remove());
}

export function buildProductKeywords(title: string, brand: string, categoryLabel: string): string {
  const b = brand.toUpperCase();
  return [
    title,
    `${title} Burkina Faso`,
    `${title} Côte d'Ivoire`,
    `${title} Sénégal`,
    `${b} Orange Money`,
    `${b} Wave`,
    `${b} Moov Money`,
    `${b} FCFA`,
    `${b} Afrique`,
    categoryLabel,
    WEST_AFRICA_KEYWORDS_BASE,
  ].join(', ');
}

export function applyPageSeo({
  title,
  description,
  keywords,
  path,
  image = DEFAULT_OG_IMAGE,
  type = 'website',
  noindex = false,
  priceFcfa,
  jsonLd,
}: PageSeoOptions) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const cleanDesc = description.replace(/\s+/g, ' ').trim().slice(0, 160);
  const canonicalUrl = toAbsoluteUrl(path ?? window.location.pathname);
  const absImage = toAbsoluteUrl(image);

  document.title = title;
  upsertCanonical(canonicalUrl);

  upsertMeta('meta[name="description"]', { name: 'description' }, cleanDesc);
  if (keywords) {
    upsertMeta('meta[name="keywords"]', { name: 'keywords' }, keywords);
  }
  upsertMeta(
    'meta[name="robots"]',
    { name: 'robots' },
    noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1'
  );

  upsertMeta('meta[property="og:type"]', { property: 'og:type' }, type);
  upsertMeta('meta[property="og:title"]', { property: 'og:title' }, title);
  upsertMeta('meta[property="og:description"]', { property: 'og:description' }, cleanDesc);
  upsertMeta('meta[property="og:url"]', { property: 'og:url' }, canonicalUrl);
  upsertMeta('meta[property="og:image"]', { property: 'og:image' }, absImage);
  upsertMeta('meta[property="og:image:alt"]', { property: 'og:image:alt' }, title);

  if (type === 'product' && priceFcfa && priceFcfa > 0) {
    upsertMeta('meta[property="product:price:amount"]', { property: 'product:price:amount' }, String(priceFcfa));
    upsertMeta('meta[property="product:price:currency"]', { property: 'product:price:currency' }, 'XOF');
  } else {
    removeMeta('meta[property="product:price:amount"]');
    removeMeta('meta[property="product:price:currency"]');
  }

  upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, title);
  upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description' }, cleanDesc);
  upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image' }, absImage);

  clearDynamicJsonLd();
  if (jsonLd) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute(JSON_LD_ATTR, 'true');
    script.textContent = JSON.stringify(
      Array.isArray(jsonLd) ? { '@context': 'https://schema.org', '@graph': jsonLd } : jsonLd
    );
    document.head.appendChild(script);
  }
}

export function getOrigin(): string {
  return typeof window !== 'undefined' && window.location.hostname !== 'localhost'
    ? window.location.origin
    : SITE_URL;
}
