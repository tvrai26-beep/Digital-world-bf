import React, { useState } from 'react';
import { Check, MessageSquareText, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  COUNTRY_FLAGS,
  SUPPORTED_COUNTRIES,
  type CurrencyCode,
  type LanguageCode,
} from '../types/senpremium';
import { DigitalWorldLogo, PAYMENT_LOGO_IMAGES } from './BrandArtwork';

export const Footer: React.FC = () => {
  const {
    navigate,
    currency,
    setCurrency,
    language,
    setLanguage,
    setChatOpen,
    user,
    showToast,
  } = useStore();
  const [prefsOpen, setPrefsOpen] = useState(false);

  const linkTo = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    navigate(path);
  };

  return (
    <>
      <footer className="bg-[#111D29] text-slate-300 pt-14 pb-8 border-t-4 border-[#009E49]">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
            {/* Brand column */}
            <div className="md:col-span-4 space-y-4">
              <a
                href="/"
                onClick={linkTo('/')}
                aria-label="Digital World BF — accueil"
                className="inline-block"
              >
                <DigitalWorldLogo className="h-14" darkBg />
              </a>
              <p className="text-sm text-slate-300/90 leading-relaxed max-w-xs">
                Service de vente de produits digitaux, abonnements et services divers en ligne. Payez
                par Orange Money, Moov Money, Wave ou Crypto, suivez la validation et recevez vos
                commandes sur votre compte et par e-mail.
              </p>
              <button
                type="button"
                onClick={() => setChatOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#009E49] hover:bg-[#007D3A] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <MessageSquareText className="w-4 h-4" />
                Ouvrir le chat d’assistance
              </button>
            </div>

            {/* Footer Link Columns */}
            <nav
              aria-label="Liens du pied de page"
              className="md:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-8"
            >
              <div>
                <h2 className="text-xs font-display font-bold tracking-wider text-white uppercase mb-4">
                  BOUTIQUE
                </h2>
                <ul className="space-y-2.5 text-sm">
                  <li>
                    <a
                      href="/produits"
                      onClick={linkTo('/produits')}
                      className="hover:text-white transition-colors"
                    >
                      Tous les produits
                    </a>
                  </li>
                  <li>
                    <a
                      href="/products/products-category/streaming-video"
                      onClick={linkTo('/products/products-category/streaming-video')}
                      className="hover:text-white transition-colors"
                    >
                      Streaming &amp; TV (IPTV)
                    </a>
                  </li>
                  <li>
                    <a
                      href="/products/products-category/musique"
                      onClick={linkTo('/products/products-category/musique')}
                      className="hover:text-white transition-colors"
                    >
                      Musique
                    </a>
                  </li>
                  <li>
                    <a
                      href="/products/products-category/logiciels"
                      onClick={linkTo('/products/products-category/logiciels')}
                      className="hover:text-white transition-colors"
                    >
                      Logiciels &amp; IA
                    </a>
                  </li>
                  <li>
                    <a
                      href="/products/products-category/securite"
                      onClick={linkTo('/products/products-category/securite')}
                      className="hover:text-white transition-colors"
                    >
                      Sécurité &amp; VPN
                    </a>
                  </li>
                  <li>
                    <a
                      href="/promotions"
                      onClick={linkTo('/promotions')}
                      className="hover:text-white transition-colors"
                    >
                      Promotions
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="text-xs font-display font-bold tracking-wider text-white uppercase mb-4">
                  AIDE
                </h2>
                <ul className="space-y-2.5 text-sm">
                  <li>
                    <a
                      href="/faq"
                      onClick={linkTo('/faq')}
                      className="hover:text-white transition-colors"
                    >
                      FAQ &amp; Guides
                    </a>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setChatOpen(true)}
                      className="hover:text-white transition-colors text-left cursor-pointer"
                    >
                      Chat d’assistance
                    </button>
                  </li>
                  <li>
                    <a
                      href="/help-center/refund-policy"
                      onClick={linkTo('/help-center/refund-policy')}
                      className="hover:text-white transition-colors"
                    >
                      Politique de remboursement
                    </a>
                  </li>
                  <li>
                    <a
                      href="/help-center/cgu"
                      onClick={linkTo('/help-center/cgu')}
                      className="hover:text-white transition-colors"
                    >
                      Conditions d’utilisation
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h2 className="text-xs font-display font-bold tracking-wider text-white uppercase mb-4">
                  DIGITAL WORLD BF
                </h2>
                <ul className="space-y-2.5 text-sm">
                  <li>
                    <a
                      href="/blog"
                      onClick={linkTo('/blog')}
                      className="hover:text-white transition-colors"
                    >
                      Blog &amp; Guides
                    </a>
                  </li>
                  <li>
                    <a
                      href="/refer-a-friend"
                      onClick={linkTo('/refer-a-friend')}
                      className="hover:text-white transition-colors"
                    >
                      Programme Parrainage
                    </a>
                  </li>
                  <li>
                    <a
                      href="/account"
                      onClick={linkTo('/account')}
                      className="hover:text-white transition-colors"
                    >
                      Mon compte &amp; Commandes
                    </a>
                  </li>
                  {user?.isAdmin && (
                    <li>
                      <a
                        href="/admin"
                        onClick={linkTo('/admin')}
                        className="text-[#F5B700] hover:text-white font-semibold transition-colors"
                      >
                        Panneau Administrateur
                      </a>
                    </li>
                  )}
                </ul>
              </div>
            </nav>
          </div>

          {/* Supported Countries + Payments Bar */}
          <div className="py-5 border-b border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="font-bold text-slate-400 uppercase tracking-wider mr-1">
                Pays couverts :
              </span>
              {SUPPORTED_COUNTRIES.map((country) => (
                <span
                  key={country}
                  className="px-2.5 py-1 rounded-full bg-white/5 text-slate-200 whitespace-nowrap"
                >
                  {COUNTRY_FLAGS[country]} {country}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 shrink-0">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-orange-500/20 text-orange-300 font-bold">
                <img
                  src={PAYMENT_LOGO_IMAGES.orange_money_bf}
                  alt="Orange Money"
                  className="w-6 h-4 rounded-sm object-contain bg-[#EAEAEA] px-0.5 shrink-0"
                />
                Orange Money
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-sky-500/20 text-sky-300 font-bold">
                <img
                  src={PAYMENT_LOGO_IMAGES.moov_money_bf}
                  alt="Moov Money"
                  className="w-4 h-4 rounded-sm object-contain bg-white shrink-0"
                />
                Moov Money
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-cyan-500/20 text-cyan-200 font-bold">
                <img
                  src={PAYMENT_LOGO_IMAGES.wave_bf}
                  alt="Wave"
                  className="w-4 h-4 rounded-sm object-cover bg-[#1DC3FF] shrink-0"
                />
                Wave
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-400/20 text-amber-300 font-bold">
                <img
                  src={PAYMENT_LOGO_IMAGES.binance_pay}
                  alt="Binance Pay"
                  className="w-4 h-4 rounded-sm object-contain bg-[#181A20] shrink-0"
                />
                Binance Pay
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/15 text-amber-200 font-bold">
                <img
                  src={PAYMENT_LOGO_IMAGES.bybit_pay}
                  alt="Bybit Pay"
                  className="w-4 h-4 rounded-sm object-contain bg-[#17181E] shrink-0"
                />
                Bybit Pay
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 font-bold">
                <img
                  src={PAYMENT_LOGO_IMAGES.usdt_bep20}
                  alt="USDT BEP20"
                  className="w-4 h-4 rounded-full object-contain bg-white shrink-0"
                />
                USDT BEP20
              </span>
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div className="pt-6 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-400">
            <span>© 2026 Digital World BF</span>
            <span aria-hidden="true">·</span>
            <span>Burkina Faso &amp; Afrique de l’Ouest</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setPrefsOpen(true)}
              aria-label="Préférences de langue et devise"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-white font-semibold transition-colors cursor-pointer"
            >
              <span aria-hidden="true">🌍</span>
              <span>
                {language} / {currency}
              </span>
            </button>
          </div>
        </div>
      </footer>

      {/* Language & Currency Preferences Modal */}
      {prefsOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="prefs-modal-title"
        >
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 sm:p-6 shadow-2xl space-y-5 my-auto max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 id="prefs-modal-title" className="text-lg font-display font-bold text-[#14202C]">
                Préférences régionales
              </h3>
              <button
                type="button"
                onClick={() => setPrefsOpen(false)}
                aria-label="Fermer"
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Devise d’affichage
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['FCFA', 'EUR', 'USD'] as CurrencyCode[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCurrency(c)}
                    className={`py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                      currency === c
                        ? 'border-[#009E49] bg-emerald-50 text-[#009E49]'
                        : 'border-slate-200 text-[#14202C] hover:border-slate-300'
                    }`}
                  >
                    {currency === c && <Check className="w-3.5 h-3.5" />}
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Langue
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['FR', 'EN'] as LanguageCode[]).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLanguage(l)}
                    className={`py-2.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                      language === l
                        ? 'border-[#009E49] bg-emerald-50 text-[#009E49]'
                        : 'border-slate-200 text-[#14202C] hover:border-slate-300'
                    }`}
                  >
                    {l === 'FR' ? 'Français' : 'English'}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setPrefsOpen(false);
                showToast(`Préférences enregistrées : ${language} / ${currency}`);
              }}
              className="w-full py-3 rounded-xl bg-[#009E49] hover:bg-[#007D3A] text-white font-bold text-sm transition-colors cursor-pointer"
            >
              Enregistrer
            </button>
          </div>
        </div>
      )}
    </>
  );
};
