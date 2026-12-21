import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Gift,
  Menu,
  MessageSquare,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandLogoMark, DigitalWorldLogo } from './BrandArtwork';

export const Navbar: React.FC = () => {
  const {
    route,
    navigate,
    cart,
    setCartOpen,
    user,
    formatMoney,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    products,
    setChatOpen,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [withdrawalBannerDismissed, setWithdrawalBannerDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('dwb_withdrawal_notif_dismissed') === '1';
    } catch {
      return false;
    }
  });

  const dismissWithdrawalBanner = () => {
    setWithdrawalBannerDismissed(true);
    try {
      sessionStorage.setItem('dwb_withdrawal_notif_dismissed', '1');
    } catch {
      // Ignore storage errors
    }
  };

  const totalItems = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return products.filter((p) =>
      `${p.title} ${p.platformName} ${p.categoryLabel}`.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [searchQuery, products]);

  const currentPath = route.split('?')[0];

  const isNavActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath.startsWith(path);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchFocused(false);
    navigate(`/produits?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white shadow-xs">
      {/* Subtle Burkina Faso accent strip */}
      <div className="h-1 w-full bg-gradient-to-r from-[#E31B23] via-[#F5B700] to-[#009E49]" />

      {/* Main Top Bar */}
      <div className="max-w-[1380px] mx-auto px-3 sm:px-6 lg:px-8 h-[64px] sm:h-[72px] flex items-center justify-between gap-1.5 sm:gap-4 lg:gap-6">
        {/* Zone 1: Brand + Mobile Menu Button */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            className="lg:hidden p-1.5 sm:p-2 rounded-lg text-[#14202C] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            aria-label="Digital World BF - Accueil"
            className="shrink-0 focus-visible:outline-2 focus-visible:outline-[#009E49] rounded-lg"
          >
            <DigitalWorldLogo className="h-9 min-[390px]:h-10 sm:h-12" />
          </a>
        </div>

        {/* Zone 2: Nav Links + Compact Search */}
        <nav
          className="hidden lg:flex items-center gap-5 xl:gap-6 flex-1 justify-center"
          aria-label="Navigation principale"
        >
          {[
            { label: 'ACCUEIL', path: '/' },
            { label: 'ABONNEMENTS', path: '/produits' },
            { label: 'FAQ', path: '/faq' },
          ].map((item) => {
            const active =
              item.path === '/produits'
                ? isNavActive('/produits') ||
                  isNavActive('/products') ||
                  isNavActive('/subscription')
                : isNavActive(item.path);
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => {
                  e.preventDefault();
                  navigate(item.path);
                }}
                className={`text-[13px] font-display font-bold tracking-wide whitespace-nowrap shrink-0 transition-colors ${
                  active ? 'text-[#009E49]' : 'text-[#14202C] hover:text-[#009E49]'
                }`}
              >
                {item.label}
              </a>
            );
          })}

          {user?.isAdmin && (
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                navigate('/admin');
              }}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[12px] font-display font-extrabold whitespace-nowrap shrink-0 transition-colors ${
                isNavActive('/admin')
                  ? 'bg-[#E31B23] text-white'
                  : 'bg-red-50 text-[#E31B23] border border-red-200 hover:bg-red-100'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              ADMIN
            </a>
          )}

          {/* Header Inline Search */}
          <div className="relative w-48 xl:w-56 ml-1">
            <form onSubmit={handleSearchSubmit} role="search">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                placeholder="Rechercher..."
                aria-label="Rechercher un produit"
                className="w-full h-9 pl-8 pr-3 rounded-full bg-slate-100 border border-slate-200/80 text-xs text-[#14202C] placeholder:text-slate-400 focus:outline-none focus:border-[#009E49] focus:bg-white transition-colors"
              />
            </form>
            {searchFocused && searchResults.length > 0 && (
              <div className="absolute right-0 left-auto top-11 w-72 xl:w-80 max-w-[calc(100vw-2rem)] bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50">
                {searchResults.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onMouseDown={() => {
                      setSearchFocused(false);
                      setSearchQuery('');
                      navigate(`/subscription/${p.id}`);
                    }}
                    className="w-full px-3 py-2 flex items-center gap-3 hover:bg-slate-50 text-left transition-colors cursor-pointer"
                  >
                    <BrandLogoMark brand={p.brand} size={28} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#14202C] truncate">{p.title}</p>
                      <p className="text-[11px] text-slate-500">{p.platformName}</p>
                    </div>
                    <span className="text-xs font-bold text-[#009E49] tabular-nums shrink-0">
                      {formatMoney(p.priceFcfa)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Notifications, Cart, Parrainer, Connexion */}
        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          {user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label={`Notifications (${unreadCount} non lue${unreadCount > 1 ? 's' : ''})`}
                className="relative p-1.5 sm:p-2 rounded-lg text-[#14202C] hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E31B23] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
                  <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-[70px] sm:top-12 z-40 sm:w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                      <span className="font-display font-bold text-xs text-[#14202C]">
                        Notifications ({unreadCount})
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={() => void markAllNotificationsRead()}
                          className="text-[11px] font-bold text-[#009E49] hover:underline cursor-pointer"
                        >
                          Tout marquer lu
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          setChatOpen(true);
                        }}
                        className="w-full text-left px-4 py-3 bg-emerald-50/80 hover:bg-emerald-100/70 transition-colors cursor-pointer"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold text-[#007D3A] inline-flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 shrink-0" />
                            Bonne nouvelle !
                          </p>
                          <span className="w-2 h-2 rounded-full bg-[#009E49] shrink-0 mt-1" />
                        </div>
                        <p className="text-[11px] text-slate-700 mt-0.5 leading-relaxed">
                          Nous vous assistons pour vos retraits sur TikTok, Facebook, YouTube et CapCut vers Mobile Money. Cliquez pour ouvrir le chat.
                        </p>
                      </button>
                      {notifications.length === 0 ? (
                        <p className="p-4 text-xs text-slate-500 text-center">
                          Aucune autre notification pour le moment.
                        </p>
                      ) : (
                        notifications.slice(0, 8).map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              if (!n.read) void markNotificationRead(n.id);
                              setNotifOpen(false);
                              navigate('/account');
                            }}
                            className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                              !n.read ? 'bg-emerald-50/50' : 'bg-white'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-bold text-[#14202C]">{n.title}</p>
                              {!n.read && (
                                <span className="w-2 h-2 rounded-full bg-[#009E49] shrink-0 mt-1" />
                              )}
                            </div>
                            <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">
                              {n.message}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/account');
                      }}
                      className="w-full py-2.5 bg-slate-50 text-xs font-bold text-[#009E49] hover:bg-slate-100 border-t border-slate-100 cursor-pointer"
                    >
                      Voir mon espace client
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Voir le panier (${totalItems} article${totalItems > 1 ? 's' : ''})`}
            className="relative p-1.5 sm:p-2 rounded-lg text-[#009E49] hover:bg-emerald-50 transition-colors cursor-pointer"
          >
            <ShoppingCart className="w-5 h-5" />
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#009E49] text-white text-[11px] font-bold flex items-center justify-center tabular-nums">
              {totalItems}
            </span>
          </button>

          <a
            href="/refer-a-friend"
            onClick={(e) => {
              e.preventDefault();
              navigate('/refer-a-friend');
            }}
            aria-label="Parrainer un ami"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#009E49] text-[#009E49] text-xs font-bold hover:bg-emerald-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Gift className="w-4 h-4" />
            <span>Parrainer</span>
          </a>

          <a
            href={user ? '/account' : '/signin'}
            onClick={(e) => {
              e.preventDefault();
              navigate(user ? '/account' : '/signin');
            }}
            aria-label={user ? 'Mon compte' : 'Se connecter'}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-[#E31B23] hover:bg-[#B91C1C] text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            <User className="w-4 h-4 shrink-0" />
            <span className="max-w-[74px] sm:max-w-none truncate">{user ? user.name.split(' ')[0] : 'Connexion'}</span>
          </a>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un produit..."
              className="w-full h-10 pl-9 pr-4 rounded-xl bg-slate-100 text-sm text-[#14202C] focus:outline-none focus:ring-2 focus:ring-[#009E49]"
            />
          </form>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { label: 'Accueil', path: '/' },
              { label: 'Abonnements', path: '/produits' },
              { label: 'FAQ', path: '/faq' },
              { label: 'Parrainer', path: '/refer-a-friend' },
              { label: user ? 'Mon compte' : 'Connexion', path: user ? '/account' : '/signin' },
              ...(user?.isAdmin ? [{ label: 'Panneau Admin', path: '/admin' }] : []),
            ].map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate(item.path);
                }}
                className={`px-3 py-2.5 rounded-lg text-left text-sm font-semibold cursor-pointer ${
                  isNavActive(item.path)
                    ? 'bg-emerald-50 text-[#009E49]'
                    : item.path === '/admin'
                    ? 'bg-red-50 text-[#E31B23]'
                    : 'bg-slate-50 text-[#14202C]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Marquee Banner (calm dark navy, smooth infinite scroll, pauses on hover) */}
      <div
        role="region"
        aria-label="Informations Digital World BF"
        className="w-full overflow-hidden bg-[#14202C] text-slate-100 py-2 border-b border-white/10"
      >
        <div className="animate-sen-marquee">
          {[0, 1].map((trackIdx) => (
            <div key={trackIdx} className="flex items-center shrink-0">
              <div className="flex items-center gap-3 px-8 text-xs sm:text-[13px] font-medium tracking-[0.01em] whitespace-nowrap">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-[#F5B700]" aria-hidden="true" />
                <span>
                  <strong className="font-bold text-white">Digital World BF :</strong> Service de
                  vente de produits digitaux, abonnements et services divers en ligne. Paiement
                  Orange Money, Moov Money, Wave &amp; Crypto.
                </span>
                <span aria-hidden="true" className="text-[#F5B700]/80 pl-3">
                  •
                </span>
              </div>
              <button
                type="button"
                onClick={() => setChatOpen(true)}
                className="flex items-center gap-2.5 px-8 text-xs sm:text-[13px] font-medium tracking-[0.01em] whitespace-nowrap cursor-pointer text-slate-100 hover:text-white group"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#34D399]" aria-hidden="true" />
                <span>
                  <strong className="font-bold text-white">Bonne nouvelle :</strong> assistance pour
                  vos retraits TikTok, Facebook, YouTube et CapCut vers Mobile Money —{' '}
                  <span className="text-[#34D399] font-bold underline decoration-[#34D399]/70 underline-offset-2 group-hover:text-emerald-200">
                    Ouvrir le chat
                  </span>
                </span>
                <span aria-hidden="true" className="text-[#F5B700]/80 pl-3">
                  •
                </span>
              </button>
              <div className="flex items-center gap-3 px-8 text-xs sm:text-[13px] font-medium tracking-[0.01em] whitespace-nowrap">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-[#F5B700]" aria-hidden="true" />
                <span>
                  <strong className="font-bold text-white">Digital World BF :</strong> Service de
                  vente de produits digitaux, abonnements et services divers en ligne. Paiement
                  Orange Money, Moov Money, Wave &amp; Crypto.
                </span>
                <span aria-hidden="true" className="text-[#F5B700]/80 pl-3">
                  •
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Clickable Site Notification: Creator Withdrawals -> Mobile Money */}
      {!withdrawalBannerDismissed && (
        <div
          role="status"
          className="w-full bg-[#F0F9F4] text-[#14202C] border-b border-emerald-200"
        >
          <div className="max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setChatOpen(true)}
              className="flex-1 min-w-0 flex flex-wrap sm:flex-nowrap items-center justify-center sm:justify-start gap-x-3 gap-y-1.5 text-left cursor-pointer group"
            >
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#009E49] text-white shrink-0 shadow-xs">
                <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              <span className="text-xs sm:text-[13px] font-medium text-[#14202C] leading-snug">
                <strong className="font-extrabold text-[#006B31]">Bonne nouvelle !</strong> Nous
                vous assistons pour vos retraits sur{' '}
                <strong className="font-bold">TikTok, Facebook, YouTube et CapCut</strong> vers{' '}
                <strong className="font-bold">Mobile Money</strong>.
              </span>
              <span className="text-xs font-bold text-white bg-[#007D3A] group-hover:bg-[#006630] transition-colors px-3 py-1 rounded-full whitespace-nowrap shrink-0 shadow-xs">
                Aller au chat →
              </span>
            </button>
            <button
              type="button"
              onClick={dismissWithdrawalBanner}
              aria-label="Fermer la notification"
              className="p-1.5 rounded-lg text-slate-500 hover:text-[#14202C] hover:bg-emerald-100/80 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
