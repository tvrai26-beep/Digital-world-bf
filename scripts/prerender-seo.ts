import fs from 'node:fs';
import path from 'node:path';
import { FAQ_ITEMS, PRODUCTS } from '../src/data/catalog';

const SITE_URL = 'https://www.digitalworldbf.online';
const DEFAULT_IMAGE = `${SITE_URL}/assets/aistudio/Couverture_fb_Logo_fd5f7c3e.jpeg`;
const DIST_DIR = path.resolve(process.cwd(), 'dist');
const TODAY = new Date().toISOString().split('T')[0];

const COUNTRIES = [
  'Burkina Faso',
  "Côte d'Ivoire",
  'Sénégal',
  'Bénin',
  'Mali',
  'Togo',
  'Guinée',
];

const WEST_AFRICA_KEYWORDS =
  "Burkina Faso, Côte d'Ivoire, Sénégal, Bénin, Mali, Togo, Guinée, Afrique de l'Ouest, Ouagadougou, Abidjan, Dakar, Cotonou, Bamako, Lomé, Orange Money, Moov Money, Wave, Binance Pay, USDT, FCFA, Digital World BF";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatFcfa(amount: number): string {
  return `${Math.round(amount).toLocaleString('fr-FR').replace(/\u202f/g, ' ')} FCFA`;
}

function replaceMeta(html: string, pattern: RegExp, replacement: string): string {
  return pattern.test(html) ? html.replace(pattern, replacement) : html;
}

interface StaticPageMeta {
  routePath: string;
  title: string;
  description: string;
  keywords: string;
  image?: string;
  ogType?: 'website' | 'product';
  priceFcfa?: number;
  jsonLd: Record<string, unknown>;
  noscriptHtml: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
}

function renderHtml(template: string, meta: StaticPageMeta): string {
  const canonical = `${SITE_URL}${meta.routePath}`;
  const absImage = meta.image
    ? meta.image.startsWith('http')
      ? meta.image
      : `${SITE_URL}${meta.image}`
    : DEFAULT_IMAGE;
  const desc = meta.description.replace(/\s+/g, ' ').trim().slice(0, 160);

  let out = template;
  out = replaceMeta(out, /<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(meta.title)}</title>`);
  out = replaceMeta(
    out,
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta name="description" content="${escapeHtml(desc)}" />`
  );
  out = replaceMeta(
    out,
    /<meta\s+name="keywords"[\s\S]*?\/>/i,
    `<meta name="keywords" content="${escapeHtml(meta.keywords)}" />`
  );
  out = replaceMeta(
    out,
    /<link\s+rel="canonical"[\s\S]*?\/>/i,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`
  );
  out = replaceMeta(
    out,
    /<meta\s+property="og:url"[\s\S]*?\/>/i,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`
  );
  out = replaceMeta(
    out,
    /<meta\s+property="og:type"[\s\S]*?\/>/i,
    `<meta property="og:type" content="${meta.ogType ?? 'website'}" />`
  );
  out = replaceMeta(
    out,
    /<meta\s+property="og:title"[\s\S]*?\/>/i,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`
  );
  out = replaceMeta(
    out,
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    `<meta property="og:description" content="${escapeHtml(desc)}" />`
  );
  out = replaceMeta(
    out,
    /<meta\s+property="og:image"[\s\S]*?\/>/i,
    `<meta property="og:image" content="${escapeHtml(absImage)}" />`
  );
  out = replaceMeta(
    out,
    /<meta\s+property="og:image:alt"[\s\S]*?\/>/i,
    `<meta property="og:image:alt" content="${escapeHtml(meta.title)}" />`
  );
  out = replaceMeta(
    out,
    /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`
  );
  out = replaceMeta(
    out,
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    `<meta name="twitter:description" content="${escapeHtml(desc)}" />`
  );
  out = replaceMeta(
    out,
    /<meta\s+name="twitter:image"[\s\S]*?\/>/i,
    `<meta name="twitter:image" content="${escapeHtml(absImage)}" />`
  );

  // Replace template JSON-LD so each pre-rendered page emits a single clean Schema.org block
  out = out.replace(/<script\s+type="application\/ld\+json"\s+data-dw-seo-jsonld="true">[\s\S]*?<\/script>/gi, '');

  const extraHeadTags: string[] = [];
  if (meta.ogType === 'product' && meta.priceFcfa && meta.priceFcfa > 0) {
    extraHeadTags.push(`<meta property="product:price:amount" content="${meta.priceFcfa}" />`);
    extraHeadTags.push(`<meta property="product:price:currency" content="XOF" />`);
  }
  const safeJson = JSON.stringify(meta.jsonLd).replace(/<\/script>/gi, '<\\/script>');
  extraHeadTags.push(`<script type="application/ld+json" data-dw-seo-jsonld="true">${safeJson}</script>`);

  out = out.replace('</head>', `    ${extraHeadTags.join('\n    ')}\n  </head>`);
  out = out.replace('</body>', `    <noscript>${meta.noscriptHtml}</noscript>\n  </body>`);
  return out;
}

function writeRouteHtml(routePath: string, html: string) {
  const cleanRel = routePath.replace(/^\/+|\/+$/g, '');
  const targetDir = cleanRel ? path.join(DIST_DIR, cleanRel) : DIST_DIR;
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf8');
}

function main() {
  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    console.warn('[prerender-seo] dist/index.html introuvable — étape ignorée.');
    return;
  }

  const template = fs.readFileSync(indexHtmlPath, 'utf8');
  const nextYear = `${new Date().getFullYear() + 1}-12-31`;
  const allLinksHtml = PRODUCTS.map(
    (p) =>
      `<li><a href="/subscription/${escapeHtml(p.id)}">${escapeHtml(p.title)}</a>${
        p.priceFcfa > 0 ? ` — ${formatFcfa(p.priceFcfa)}` : ' — Prix sur demande'
      }</li>`
  ).join('');

  const itemListGraph = (items: typeof PRODUCTS, name: string, routePath: string) => ({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    url: `${SITE_URL}${routePath}`,
    inLanguage: 'fr-FR',
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: p.title,
        url: `${SITE_URL}/subscription/${p.id}`,
      })),
    },
  });

  const pages: StaticPageMeta[] = [
    {
      routePath: '/produits',
      title: 'Catalogue Produits Digitaux & Abonnements Afrique | Digital World BF',
      description:
        "Tous les abonnements en Afrique de l'Ouest : IPTV, Netflix, Prime Video, ChatGPT, Gemini, CapCut Pro, Canva Pro, VPN, Telegram Stars & Premium. Paiement Orange Money, Moov & Wave.",
      keywords: `catalogue abonnements Afrique, streaming IA VPN Telegram, ${WEST_AFRICA_KEYWORDS}`,
      jsonLd: itemListGraph(PRODUCTS, 'Catalogue Digital World BF', '/produits'),
      noscriptHtml: `<h1>Catalogue Digital World BF</h1><p>Abonnements et produits digitaux en Afrique de l'Ouest.</p><ul>${allLinksHtml}</ul>`,
      changefreq: 'daily',
      priority: '0.95',
    },
    {
      routePath: '/promotions',
      title: 'Promotions & Bons Plans Abonnements FCFA | Digital World BF',
      description:
        "Réductions sur Netflix, IPTV, CapCut Pro, ChatGPT, VPN et outils IA en Afrique de l'Ouest. Paiement rapide Orange Money, Moov Money, Wave et crypto.",
      keywords: `promotions abonnements FCFA, bons plans Netflix IPTV, ${WEST_AFRICA_KEYWORDS}`,
      jsonLd: itemListGraph(
        PRODUCTS.filter((p) => p.oldPriceFcfa || p.discountPercent),
        'Promotions Digital World BF',
        '/promotions'
      ),
      noscriptHtml: `<h1>Promotions Digital World BF</h1><ul>${allLinksHtml}</ul>`,
      changefreq: 'daily',
      priority: '0.9',
    },
    {
      routePath: '/products/products-category/streaming-video',
      title: "Streaming Vidéo, IPTV, Netflix & Prime Video Afrique | Digital World BF",
      description:
        "Abonnements IPTV 35 000+ chaînes, Netflix 4K et Prime Video en Afrique de l'Ouest. Paiement Orange Money, Moov Money, Wave et crypto.",
      keywords: `IPTV Burkina Faso, Netflix Afrique, Prime Video FCFA, ${WEST_AFRICA_KEYWORDS}`,
      jsonLd: itemListGraph(
        PRODUCTS.filter((p) => p.category === 'streaming-video'),
        'Streaming Vidéo & IPTV',
        '/products/products-category/streaming-video'
      ),
      noscriptHtml: `<h1>Streaming Vidéo &amp; IPTV</h1><ul>${allLinksHtml}</ul>`,
      changefreq: 'weekly',
      priority: '0.85',
    },
    {
      routePath: '/products/products-category/logiciels',
      title: "Logiciels, IA, CapCut, Canva, ChatGPT & Telegram | Digital World BF",
      description:
        "ChatGPT Plus, Google Gemini, CapCut Pro, Canva Pro, Adobe Express, ElevenLabs, Telegram Stars & Premium livrés vite en Afrique de l'Ouest.",
      keywords: `ChatGPT Burkina Faso, CapCut Pro FCFA, Canva Pro Afrique, Telegram Stars, ${WEST_AFRICA_KEYWORDS}`,
      jsonLd: itemListGraph(
        PRODUCTS.filter((p) => p.category === 'logiciels'),
        'Logiciels, IA, Design & Telegram',
        '/products/products-category/logiciels'
      ),
      noscriptHtml: `<h1>Logiciels, IA &amp; Telegram</h1><ul>${allLinksHtml}</ul>`,
      changefreq: 'weekly',
      priority: '0.85',
    },
    {
      routePath: '/products/products-category/securite',
      title: "VPN & Sécurité (Surfshark, NordVPN) Afrique | Digital World BF",
      description:
        "Protégez votre connexion avec Surfshark VPN et NordVPN au meilleur prix FCFA en Afrique de l'Ouest. Paiement Orange Money, Moov & Wave.",
      keywords: `Surfshark VPN Burkina Faso, NordVPN Afrique, VPN Orange Money, ${WEST_AFRICA_KEYWORDS}`,
      jsonLd: itemListGraph(
        PRODUCTS.filter((p) => p.category === 'securite'),
        'Sécurité & VPN',
        '/products/products-category/securite'
      ),
      noscriptHtml: `<h1>Sécurité &amp; VPN</h1><ul>${allLinksHtml}</ul>`,
      changefreq: 'weekly',
      priority: '0.85',
    },
    {
      routePath: '/products/products-category/musique',
      title: "Musique & Audio Premium Afrique | Digital World BF",
      description:
        "Offres musique et audio premium en Afrique de l'Ouest. Paiement simple par Orange Money, Moov Money, Wave et crypto.",
      keywords: `musique streaming Afrique, abonnements audio FCFA, ${WEST_AFRICA_KEYWORDS}`,
      jsonLd: itemListGraph(PRODUCTS, 'Musique & Audio', '/products/products-category/musique'),
      noscriptHtml: `<h1>Musique &amp; Audio</h1><ul>${allLinksHtml}</ul>`,
      changefreq: 'weekly',
      priority: '0.75',
    },
    {
      routePath: '/faq',
      title: 'FAQ Paiement Mobile Money, Retraits & Activation | Digital World BF',
      description:
        "Questions fréquentes sur le paiement Orange Money, Moov Money, Wave, crypto, l'activation des abonnements et les retraits TikTok/Facebook/YouTube.",
      keywords: `aide Digital World BF, paiement Orange Money, retrait TikTok Mobile Money, ${WEST_AFRICA_KEYWORDS}`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: FAQ_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
      noscriptHtml: `<h1>FAQ Digital World BF</h1>${FAQ_ITEMS.map(
        (f) => `<h2>${escapeHtml(f.question)}</h2><p>${escapeHtml(f.answer)}</p>`
      ).join('')}`,
      changefreq: 'weekly',
      priority: '0.8',
    },
    {
      routePath: '/blog',
      title: 'Blog, Guides Abonnements & Retraits Créateurs | Digital World BF',
      description:
        "Guides et astuces pour payer moins cher vos abonnements streaming/IA/VPN et retirer vos gains TikTok, Facebook, YouTube et CapCut via Mobile Money.",
      keywords: `blog digital Afrique, tutoriel retrait TikTok Burkina, ${WEST_AFRICA_KEYWORDS}`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Blog Digital World BF',
        url: `${SITE_URL}/blog`,
      },
      noscriptHtml: `<h1>Blog Digital World BF</h1><ul>${allLinksHtml}</ul>`,
      changefreq: 'weekly',
      priority: '0.8',
    },
    {
      routePath: '/refer-a-friend',
      title: 'Parrainage Digital World BF — Gagnez des réductions FCFA',
      description:
        "Partagez Digital World BF avec vos amis sur WhatsApp et Facebook et gagnez des réductions sur tous nos abonnements en Afrique de l'Ouest.",
      keywords: `parrainage Digital World BF, code promo abonnements Afrique, ${WEST_AFRICA_KEYWORDS}`,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Parrainage Digital World BF',
        url: `${SITE_URL}/refer-a-friend`,
      },
      noscriptHtml: `<h1>Parrainage Digital World BF</h1>`,
      changefreq: 'monthly',
      priority: '0.7',
    },
    {
      routePath: '/help-center/refund-policy',
      title: 'Politique de remboursement | Digital World BF',
      description:
        "Garantie, remplacement et politique de remboursement de vos achats numériques sur Digital World BF.",
      keywords: `remboursement Digital World BF, garantie abonnements`,
      jsonLd: { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Politique de remboursement', url: `${SITE_URL}/help-center/refund-policy` },
      noscriptHtml: `<h1>Politique de remboursement</h1>`,
      changefreq: 'monthly',
      priority: '0.4',
    },
    {
      routePath: '/help-center/cgu',
      title: "Conditions générales d'utilisation | Digital World BF",
      description:
        "Conditions générales de vente et d'utilisation des produits digitaux Digital World BF.",
      keywords: `CGU Digital World BF`,
      jsonLd: { '@context': 'https://schema.org', '@type': 'WebPage', name: 'CGU Digital World BF', url: `${SITE_URL}/help-center/cgu` },
      noscriptHtml: `<h1>Conditions générales d'utilisation</h1>`,
      changefreq: 'monthly',
      priority: '0.4',
    },
  ];

  // Add all product pages
  for (const product of PRODUCTS) {
    const positivePrices = (product.variants ?? []).map((v) => v.priceFcfa).filter((n) => n > 0);
    const minPrice = positivePrices.length > 0 ? Math.min(...positivePrices) : product.priceFcfa;
    const priceLabel = minPrice > 0 ? `${formatFcfa(minPrice)}` : 'Prix sur demande';
    const routePath = `/subscription/${product.id}`;
    const absImage = product.imageUrl
      ? product.imageUrl.startsWith('http')
        ? product.imageUrl
        : `${SITE_URL}${product.imageUrl}`
      : DEFAULT_IMAGE;
    const suffix = ' — Orange Money, Moov, Wave.';
    const rawDesc = `${product.title} (${priceLabel}) : ${product.description
      .replace(/\s+/g, ' ')
      .trim()}`;
    const maxBody = 160 - suffix.length;
    const trimmedBody =
      rawDesc.length > maxBody
        ? rawDesc.slice(0, maxBody).replace(/\s+\S*$/, '').trimEnd() + '…'
        : rawDesc;
    const cleanDesc = `${trimmedBody}${suffix}`;
    const availability =
      product.inStock === false
        ? 'https://schema.org/OutOfStock'
        : 'https://schema.org/InStock';

    const productSchema: Record<string, unknown> = {
      '@type': 'Product',
      name: product.title,
      description: cleanDesc,
      sku: product.id,
      category: product.categoryLabel,
      brand: { '@type': 'Brand', name: product.brand.toUpperCase() },
      image: [absImage],
      url: `${SITE_URL}${routePath}`,
    };

    if (minPrice > 0) {
      if (positivePrices.length > 1) {
        productSchema.offers = {
          '@type': 'AggregateOffer',
          url: `${SITE_URL}${routePath}`,
          priceCurrency: 'XOF',
          lowPrice: Math.min(...positivePrices),
          highPrice: Math.max(...positivePrices),
          offerCount: positivePrices.length,
          priceValidUntil: nextYear,
          availability,
          eligibleRegion: COUNTRIES.map((name) => ({ '@type': 'Country', name })),
        };
      } else {
        productSchema.offers = {
          '@type': 'Offer',
          url: `${SITE_URL}${routePath}`,
          priceCurrency: 'XOF',
          price: minPrice,
          priceValidUntil: nextYear,
          availability,
          eligibleRegion: COUNTRIES.map((name) => ({ '@type': 'Country', name })),
          seller: { '@type': 'Organization', name: 'Digital World BF', url: SITE_URL },
        };
      }
    }

    if (product.reviewCount > 0) {
      productSchema.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: Number(product.rating.toFixed(1)),
        reviewCount: product.reviewCount,
      };
    }

    const breadcrumbSchema: Record<string, unknown> = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Produits', item: `${SITE_URL}/produits` },
        { '@type': 'ListItem', position: 3, name: product.title, item: `${SITE_URL}${routePath}` },
      ],
    };

    const brandUpper = product.brand.toUpperCase();
    pages.push({
      routePath,
      title: `${product.title} — ${priceLabel} | Digital World BF`,
      description: cleanDesc,
      keywords: `${product.title}, ${product.title} Burkina Faso, ${product.title} Côte d'Ivoire, ${product.title} Sénégal, ${brandUpper} FCFA, ${brandUpper} Orange Money, ${brandUpper} Wave, ${WEST_AFRICA_KEYWORDS}`,
      image: absImage,
      ogType: 'product',
      priceFcfa: minPrice > 0 ? minPrice : undefined,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [productSchema, breadcrumbSchema],
      },
      noscriptHtml: `<h1>${escapeHtml(product.title)}</h1><p>${escapeHtml(
        product.description
      )}</p><p><strong>Tarif :</strong> ${escapeHtml(
        priceLabel
      )} — Paiement Orange Money, Moov Money, Wave &amp; Crypto en Afrique de l'Ouest.</p><ul>${allLinksHtml}</ul>`,
      changefreq: 'weekly',
      priority: product.isPopular ? '0.95' : '0.88',
    });
  }

  for (const page of pages) {
    writeRouteHtml(page.routePath, renderHtml(template, page));
  }

  // Also add full noscript catalog links to homepage dist/index.html for crawlers
  const updatedHome = template.replace(
    '</body>',
    `    <noscript><section><h1>Digital World BF — Produits Digitaux &amp; Abonnements Afrique de l'Ouest</h1><p>Burkina Faso, Côte d'Ivoire, Sénégal, Bénin, Mali, Togo, Guinée. Paiement Orange Money, Moov Money, Wave, Binance Pay, Bybit, USDT. Retraits TikTok, Facebook, YouTube &amp; CapCut vers Mobile Money.</p><ul>${allLinksHtml}</ul></section></noscript>\n  </body>`
  );
  fs.writeFileSync(indexHtmlPath, updatedHome, 'utf8');

  // Auto-generate dist/sitemap.xml with lastmod and image:image tags
  const sitemapEntries = [
    {
      loc: `${SITE_URL}/`,
      changefreq: 'daily',
      priority: '1.0',
      image: DEFAULT_IMAGE,
      title: 'Digital World BF — Produits Digitaux & Abonnements Afrique de l’Ouest',
    },
    ...pages.map((p) => ({
      loc: `${SITE_URL}${p.routePath}`,
      changefreq: p.changefreq,
      priority: p.priority,
      image: p.image
        ? p.image.startsWith('http')
          ? p.image
          : `${SITE_URL}${p.image}`
        : DEFAULT_IMAGE,
      title: p.title,
    })),
  ];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${sitemapEntries
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
    <image:image>
      <image:loc>${escapeXml(entry.image)}</image:loc>
      <image:title>${escapeXml(entry.title)}</image:title>
    </image:image>
  </url>`
  )
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  console.log(`[prerender-seo] ${pages.length} pages SEO statiques générées + sitemap.xml mis à jour (${PRODUCTS.length} produits).`);
}

main();
