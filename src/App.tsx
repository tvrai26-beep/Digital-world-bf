import React, { useEffect } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { SupportChatWidget } from './components/SupportChatWidget';
import { ReferralPromoModal } from './components/ReferralPromoModal';
import { BackBar } from './components/BackBar';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { FaqPage } from './pages/FaqPage';
import { ReferPage } from './pages/ReferPage';
import { AccountPage, AuthPage } from './pages/AuthPages';
import { InfoPage } from './pages/InfoPages';
import { AdminPage } from './pages/AdminPage';
import {
  applyPageSeo,
  getOrigin,
  WEST_AFRICA_COUNTRIES,
  WEST_AFRICA_KEYWORDS_BASE,
} from './utils/seo';
import type { CategorySlug } from './types/senpremium';

function AppRouter() {
  const { route, toastMessage, products } = useStore();
  const path = route.split('?')[0].toLowerCase();

  let content: React.ReactNode = <HomePage />;
  const isAuthPage = path === '/signin' || path === '/signup' || path === '/resetpassword';

  if (path === '/' || path === '') {
    content = <HomePage />;
  } else if (path === '/admin') {
    content = <AdminPage />;
  } else if (path === '/produits' || path === '/products') {
    content = <CatalogPage key={route} />;
  } else if (path === '/promotions') {
    content = <CatalogPage key={route} initialPromoOnly />;
  } else if (path.startsWith('/products/products-category/')) {
    const rawCat = decodeURIComponent(path.replace('/products/products-category/', ''));
    const mapped: CategorySlug = rawCat.includes('stream')
      ? 'streaming-video'
      : rawCat.includes('musique')
      ? 'musique'
      : rawCat.includes('logiciel')
      ? 'logiciels'
      : rawCat.includes('secur')
      ? 'securite'
      : rawCat.includes('bons') || rawCat.includes('promo')
      ? 'bons-plans'
      : 'tous';
    content = <CatalogPage key={route} initialCategory={mapped} />;
  } else if (path.startsWith('/subscription/')) {
    const id = route.split('?')[0].replace('/subscription/', '');
    content = <ProductDetailPage key={id} productId={id} />;
  } else if (path === '/marketplace') {
    content = <CatalogPage key={route} />;
  } else if (path === '/faq') {
    content = <FaqPage />;
  } else if (path === '/refer-a-friend') {
    content = <ReferPage />;
  } else if (path === '/signin') {
    content = <AuthPage mode="signin" />;
  } else if (path === '/signup') {
    content = <AuthPage mode="signup" />;
  } else if (path === '/resetpassword') {
    content = <AuthPage mode="reset" />;
  } else if (path === '/account') {
    content = <AccountPage />;
  } else if (path === '/help-center/refund-policy') {
    content = <InfoPage page="refund" />;
  } else if (path === '/help-center/cgu') {
    content = <InfoPage page="cgu" />;
  } else if (path === '/blog') {
    content = <InfoPage page="blog" />;
  }

  useEffect(() => {
    // ProductDetailPage and FaqPage manage their own rich JSON-LD
    if (path.startsWith('/subscription/') || path === '/faq') return;

    const origin = getOrigin();
    if (path === '/' || path === '') {
      applyPageSeo({
        title: 'Digital World BF — Produits Digitaux & Abonnements Afrique',
        description:
          'Abonnements Netflix, IPTV, Canva Pro, ChatGPT, CapCut, Google Gemini, VPN, Telegram et retraits créateurs. Paiement Orange Money, Moov, Wave & crypto.',
        path: '/',
        jsonLd: [
          {
            '@type': 'WebSite',
            name: 'Digital World BF',
            url: `${origin}/`,
            inLanguage: 'fr-FR',
            potentialAction: {
              '@type': 'SearchAction',
              target: `${origin}/produits?q={search_term_string}`,
              'query-input': 'required name=search_term_string',
            },
          },
          {
            '@type': 'OnlineStore',
            name: 'Digital World BF',
            url: `${origin}/`,
            description:
              "Vente de produits digitaux, abonnements streaming, IA, VPN, Telegram et retraits créateurs TikTok/Facebook/YouTube vers Mobile Money en Afrique de l'Ouest.",
            areaServed: WEST_AFRICA_COUNTRIES.map((name) => ({ '@type': 'Country', name })),
            currenciesAccepted: 'XOF, EUR, USD',
            paymentAccepted:
              'Orange Money, Moov Money, Wave, Binance Pay, Bybit Pay, USDT BEP20',
          },
        ],
      });
    } else if (path === '/produits' || path === '/products' || path === '/marketplace') {
      applyPageSeo({
        title: "Catalogue Produits Digitaux & Abonnements Afrique | Digital World BF",
        description:
          "Parcourez tous nos abonnements : IPTV, Netflix, Prime Video, ChatGPT, Gemini, CapCut Pro, Canva Pro, VPN, Telegram Stars & Premium au meilleur prix FCFA.",
        keywords: `catalogue abonnements Afrique, Netflix IPTV ChatGPT Canva CapCut, ${WEST_AFRICA_KEYWORDS_BASE}`,
        path: '/produits',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Catalogue Digital World BF',
          numberOfItems: products.length,
          itemListElement: products.map((p, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: p.title,
            url: `${origin}/subscription/${p.id}`,
          })),
        },
      });
    } else if (path === '/promotions') {
      const promos = products.filter((p) => p.oldPriceFcfa || p.discountPercent);
      applyPageSeo({
        title: "Promotions & Bons Plans Abonnements FCFA | Digital World BF",
        description:
          "Profitez de nos réductions sur Netflix, IPTV, CapCut Pro, ChatGPT, VPN et outils IA. Paiement rapide par Orange Money, Moov Money, Wave et crypto.",
        keywords: `promotions abonnements FCFA, bons plans Afrique de l'Ouest, ${WEST_AFRICA_KEYWORDS_BASE}`,
        path: '/promotions',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: 'Promotions Digital World BF',
          numberOfItems: promos.length,
          itemListElement: promos.map((p, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: p.title,
            url: `${origin}/subscription/${p.id}`,
          })),
        },
      });
    } else if (path.startsWith('/products/products-category/')) {
      const rawCat = decodeURIComponent(path.replace('/products/products-category/', ''));
      const catSlug: CategorySlug = rawCat.includes('stream')
        ? 'streaming-video'
        : rawCat.includes('musique')
        ? 'musique'
        : rawCat.includes('logiciel')
        ? 'logiciels'
        : rawCat.includes('secur')
        ? 'securite'
        : 'bons-plans';
      const catLabel =
        catSlug === 'streaming-video'
          ? 'Streaming Vidéo & IPTV'
          : catSlug === 'musique'
          ? 'Musique & Audio'
          : catSlug === 'logiciels'
          ? 'Logiciels, IA, Design & Telegram'
          : catSlug === 'securite'
          ? 'Sécurité & VPN'
          : 'Bons plans';
      const catItems = products.filter((p) => p.category === catSlug);
      applyPageSeo({
        title: `${catLabel} Afrique | Digital World BF`,
        description: `Découvrez nos offres ${catLabel} livrées rapidement en Afrique de l'Ouest. Paiement Mobile Money (Orange, Moov, Wave) et Crypto.`,
        keywords: `${catLabel}, ${WEST_AFRICA_KEYWORDS_BASE}`,
        path,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: `${catLabel} — Digital World BF`,
          numberOfItems: catItems.length,
          itemListElement: catItems.map((p, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: p.title,
            url: `${origin}/subscription/${p.id}`,
          })),
        },
      });
    } else if (path === '/refer-a-friend') {
      applyPageSeo({
        title: 'Parrainage Digital World BF — Gagnez des récompenses',
        description:
          'Invitez vos amis sur Digital World BF et profitez de réductions exclusives sur vos abonnements streaming, IA, VPN et services Telegram.',
        keywords: `parrainage Digital World BF, code promo, ${WEST_AFRICA_KEYWORDS_BASE}`,
        path: '/refer-a-friend',
      });
    } else if (path === '/blog') {
      applyPageSeo({
        title: 'Blog & Guides Pratiques | Digital World BF',
        description:
          'Astuces, tutoriels et guides sur les abonnements digitaux, les retraits créateurs Mobile Money, les VPN et les outils IA en Afrique de l’Ouest.',
        keywords: `guides abonnements Afrique, retrait TikTok Facebook YouTube Mobile Money, ${WEST_AFRICA_KEYWORDS_BASE}`,
        path: '/blog',
      });
    } else if (path === '/help-center/refund-policy') {
      applyPageSeo({
        title: 'Politique de remboursement | Digital World BF',
        description:
          'Consultez les conditions de garantie, d’échange et de remboursement de vos achats numériques sur Digital World BF.',
        path: '/help-center/refund-policy',
      });
    } else if (path === '/help-center/cgu') {
      applyPageSeo({
        title: 'Conditions générales d’utilisation | Digital World BF',
        description:
          'Conditions générales de vente et d’utilisation des produits digitaux et services proposés par Digital World BF.',
        path: '/help-center/cgu',
      });
    } else if (path === '/admin' || path === '/account' || isAuthPage) {
      applyPageSeo({
        title:
          path === '/admin'
            ? 'Administration | Digital World BF'
            : path === '/account'
            ? 'Mon espace client | Digital World BF'
            : 'Connexion | Digital World BF',
        description: 'Espace sécurisé Digital World BF.',
        path,
        noindex: true,
      });
    }
  }, [path, isAuthPage, products]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#14202C]">
      {!isAuthPage && <Navbar />}
      {!isAuthPage && <BackBar />}
      <div className="flex-1">{content}</div>
      {!isAuthPage && <Footer />}
      <CartDrawer />
      {!isAuthPage && <SupportChatWidget />}
      <ReferralPromoModal />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-full bg-[#14202C] text-white text-xs font-bold shadow-xl border border-white/10"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppRouter />
    </StoreProvider>
  );
}
