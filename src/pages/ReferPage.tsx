import React, { useState } from 'react';
import { Check, Copy, Gift, Share2, Users } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ReferPage: React.FC = () => {
  const { user, navigate, showToast } = useStore();
  const [friendEmail, setFriendEmail] = useState('');
  const [copied, setCopied] = useState(false);

  const referralCode = user?.referralCode ?? 'DWB-AMIS5';
  const referralUrl = `${window.location.origin}/?ref=${referralCode}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(referralUrl);
    setCopied(true);
    showToast('Lien de parrainage copié !');
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendEmail.trim()) return;
    showToast(`Invitation envoyée à ${friendEmail.trim()} !`);
    setFriendEmail('');
  };

  return (
    <main className="bg-[#F8FBFF] min-h-screen pb-16">
      {/* Hero */}
      <section className="bg-gradient-to-r from-[#007D3A] to-[#009E49] text-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-4">
            <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[#F5B700] text-xs font-extrabold uppercase tracking-wider">
              Promotion valable jusqu’au 1er Décembre à 00h00
            </p>
            <h1 className="font-display font-black text-3xl sm:text-5xl leading-tight">
              <span className="text-[#F5B700]">Parrainez 5 Amis</span>
              <span className="block">1 Mois d’IPTV Gratuit !</span>
            </h1>
            <p className="text-sm sm:text-base text-white/95 max-w-lg leading-relaxed">
              Partagez Digital World BF avec vos proches : dès que <strong>5 personnes</strong> s’inscrivent avec votre lien de parrainage, vous bénéficiez d’un <strong>abonnement IPTV de 1 mois gratuitement</strong>.
            </p>
            <a
              href="#referral-box"
              className="inline-block px-7 py-3.5 rounded-xl bg-[#F5B700] hover:bg-[#D97706] text-[#14202C] font-display font-extrabold text-sm shadow-md transition-colors"
            >
              Parrainer maintenant
            </a>
          </div>

          <div className="md:col-span-5 flex justify-center">
            <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-full bg-white shadow-2xl flex flex-col items-center justify-center border-8 border-white/25 text-center px-4">
              <span className="font-display font-black text-4xl sm:text-5xl text-[#009E49] leading-none">5 amis</span>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#E31B23] mt-2">
                = 1 mois IPTV gratuit
              </span>
              <span className="text-[11px] font-semibold text-slate-500 mt-1">
                Jusqu’au 1er Déc. 00h00
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="max-w-[980px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-10">
        <div className="text-center space-y-3">
          <h2 className="font-display font-black text-2xl sm:text-3xl text-[#14202C]">
            Comment ça <span className="text-[#009E49]">Marche</span>
          </h2>
          <p className="text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Offre exceptionnelle valable jusqu’au <strong>1er Décembre à 00h00</strong> : invitez 5 personnes grâce à votre lien personnel et recevez un abonnement TV &amp; VOD Premium (IPTV) d’1 mois offert.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Share2,
              step: '1. Partagez votre lien',
              desc: 'Copiez votre lien unique de parrainage et partagez-le avec vos amis et votre famille.',
            },
            {
              icon: Users,
              step: '2. 5 amis parrainés',
              desc: 'Invitez 5 personnes qui rejoignent Digital World BF avant le 1er Décembre à 00h00.',
            },
            {
              icon: Gift,
              step: '3. 1 mois d’IPTV offert',
              desc: 'Dès 5 parrainages validés, recevez gratuitement votre abonnement IPTV de 1 mois.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.step} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs space-y-3">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#009E49] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-base text-[#14202C]">{card.step}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{card.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Interactive Referral Box */}
        <div id="referral-box" className="bg-white rounded-3xl border border-slate-100 shadow-md p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">VOTRE CODE DE PARRAINAGE</p>
              <p className="font-display font-black text-2xl text-[#00A8E8]">{referralCode}</p>
            </div>
            {!user && (
              <button
                type="button"
                onClick={() => navigate('/signin')}
                className="px-5 py-2.5 rounded-xl bg-[#14202C] text-white text-xs font-bold cursor-pointer"
              >
                Se connecter pour personnaliser
              </button>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="ref-link" className="block text-xs font-bold text-[#14202C]">
              Votre lien d'invitation unique
            </label>
            <div className="flex flex-col min-[420px]:flex-row gap-2">
              <input
                id="ref-link"
                type="text"
                readOnly
                value={referralUrl}
                className="flex-1 min-w-0 h-11 px-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#14202C]"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="px-5 h-11 rounded-xl bg-[#00A8E8] hover:bg-[#0082B8] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copié' : 'Copier'}</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleInvite} className="space-y-2 pt-2">
            <label htmlFor="friend-email" className="block text-xs font-bold text-[#14202C]">
              Ou invitez directement un ami par e-mail
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="friend-email"
                type="email"
                required
                value={friendEmail}
                onChange={(e) => setFriendEmail(e.target.value)}
                placeholder="ami@exemple.com"
                className="flex-1 h-11 px-4 rounded-xl border border-slate-200 text-sm"
              />
              <button
                type="submit"
                className="px-6 h-11 rounded-xl bg-[#F7941D] hover:bg-[#E07B0A] text-white font-bold text-xs cursor-pointer shrink-0"
              >
                Envoyer l'invitation
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
};
