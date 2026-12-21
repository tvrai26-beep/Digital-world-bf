import React from 'react';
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
import type { CategorySlug } from './types/senpremium';

function AppRouter() {
  const { route, toastMessage } = useStore();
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
