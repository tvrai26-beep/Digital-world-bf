import React, { useEffect, useState } from 'react';
import { CalendarClock, Gift, Tv, Users, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const DISMISS_KEY = 'dwb_referral_popup_dismissed_v1';

export const ReferralPromoModal: React.FC = () => {
  const { navigate, route } = useStore();
  const [open, setOpen] = useState(false);

  const path = route.split('?')[0].toLowerCase();
  const isHiddenRoute =
    path === '/signin' || path === '/signup' || path === '/resetpassword' || path === '/admin';

  useEffect(() => {
    if (isHiddenRoute) return;
    try {
      if (sessionStorage.getItem(DISMISS_KEY) === '1') return;
    } catch {
      // Ignore storage access errors in restricted iframes
    }
    const timer = window.setTimeout(() => setOpen(true), 250);
    return () => window.clearTimeout(timer);
  }, [isHiddenRoute]);

  const dismiss = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  const handleGoRefer = () => {
    dismiss();
    navigate('/refer-a-friend');
  };

  if (!open || isHiddenRoute) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#14202C]/60 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="referral-promo-title"
      onClick={dismiss}
    >
      <div
        className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 my-auto max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-[#E31B23] via-[#F5B700] to-[#009E49]" />

        <button
          type="button"
          onClick={dismiss}
          aria-label="Fermer la notification de parrainage"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-5 sm:p-7 text-center space-y-4 sm:space-y-5">
          <div className="mx-auto w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-[#009E49] to-[#007D3A] text-white flex items-center justify-center shadow-lg shadow-[#009E49]/25">
            <Gift className="w-7 h-7 sm:w-8 sm:h-8" />
          </div>

          <div className="space-y-2">
            <p className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-[#B45309] text-[11px] font-extrabold uppercase tracking-wider">
              <Users className="w-3.5 h-3.5" />
              Offre Parrainage
            </p>
            <h2
              id="referral-promo-title"
              className="font-display font-black text-xl sm:text-2xl text-[#14202C] leading-tight"
            >
              Parrainez 5 personnes, gagnez{' '}
              <span className="text-[#009E49]">1 mois d’IPTV gratuit !</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Partagez votre lien Digital World BF à 5 proches et débloquez gratuitement{' '}
              <strong>1 mois d’abonnement TV &amp; VOD Premium (IPTV)</strong>.
            </p>
          </div>

          <div className="grid grid-cols-1 min-[390px]:grid-cols-2 gap-2.5 text-left">
            <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-3 flex items-start gap-2.5">
              <Tv className="w-4 h-4 text-[#009E49] shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-bold text-[#14202C]">Cadeau offert</p>
                <p className="text-slate-600">IPTV 1 mois gratuit</p>
              </div>
            </div>
            <div className="rounded-2xl bg-red-50 border border-red-100 p-3 flex items-start gap-2.5">
              <CalendarClock className="w-4 h-4 text-[#E31B23] shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-bold text-[#14202C]">Date limite</p>
                <p className="text-slate-700 font-semibold">1er Décembre à 00h00</p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={handleGoRefer}
              className="w-full py-3.5 px-6 rounded-xl bg-[#009E49] hover:bg-[#007D3A] text-white font-display font-bold text-sm shadow-md transition-colors cursor-pointer"
            >
              Parrainer maintenant
            </button>
            <button
              type="button"
              onClick={dismiss}
              className="w-full py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:text-[#14202C] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Plus tard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
