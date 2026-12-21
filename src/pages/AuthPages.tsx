import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  Copy,
  HelpCircle,
  ImagePlus,
  LogOut,
  Package,
  Save,
  Send,
  ShieldCheck,
  Star,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  COUNTRY_FLAGS,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABELS,
  SUPPORTED_COUNTRIES,
  type OrderStatus,
  type SupportedCountry,
  type SupportQuestion,
} from '../types/senpremium';
import { getSupportThreadMessages } from '../utils/storeLogic';
import { compressSupportImage } from '../utils/imageCompress';
import { DigitalWorldLogo } from '../components/BrandArtwork';

const STATUS_STEPS: Array<{ key: OrderStatus; label: string }> = [
  { key: 'en_attente', label: 'En attente' },
  { key: 'paiement_valide', label: 'Paiement validé' },
  { key: 'en_traitement', label: 'En traitement' },
  { key: 'livre', label: 'Livré' },
];

export const AuthPage: React.FC<{ mode: 'signin' | 'signup' | 'reset' }> = ({ mode }) => {
  const { navigate, goBack, signInWithGoogle, user } = useStore();
  const [busy, setBusy] = useState(false);

  if (user) {
    navigate(user.isAdmin ? '/admin' : '/account');
  }

  const handleGoogle = async () => {
    setBusy(true);
    try {
      const profile = await signInWithGoogle();
      if (profile) {
        navigate(profile.isAdmin ? '/admin' : '/account');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Left Form Column */}
      <div className="flex flex-col items-center justify-center p-6 sm:p-12 lg:p-16">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-3">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="inline-block"
            >
              <DigitalWorldLogo className="h-16 sm:h-20" />
            </a>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#14202C]">
              {mode === 'signup' ? 'Créer votre compte' : 'Connexion sécurisée'}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Créez votre compte Digital World BF pour passer commande, suivre la validation de
              vos paiements et recevoir vos produits directement ici et par e-mail.
            </p>
          </div>

          <div className="relative pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleGoogle()}
              className="w-full h-13 rounded-xl border-2 border-slate-200 bg-white hover:border-[#009E49] hover:bg-emerald-50/40 shadow-sm flex items-center justify-center gap-3 text-sm font-bold text-[#14202C] transition-all cursor-pointer disabled:opacity-60"
            >
              <span className="font-extrabold text-lg text-[#4285F4]">G</span>
              <span>
                {busy
                  ? 'Connexion en cours...'
                  : mode === 'signup'
                  ? 'Créer mon compte avec Google'
                  : 'Se connecter avec Google'}
              </span>
            </button>
            <span className="absolute -top-0.5 right-3 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold inline-flex items-center gap-1">
              <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
              Rapide &amp; vérifié
            </span>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-xs text-slate-600 leading-relaxed">
            <p className="font-bold text-[#14202C]">Pourquoi un compte est obligatoire ?</p>
            <ul className="space-y-1.5 list-disc pl-4">
              <li>Suivi en temps réel : En attente → Paiement validé → Livré.</li>
              <li>Notifications instantanées sur le site à chaque étape.</li>
              <li>Historique sécurisé de tous vos codes et abonnements livrés.</li>
            </ul>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => goBack('/')}
              className="text-xs font-bold text-[#009E49] hover:underline cursor-pointer"
            >
              ← Retour
            </button>
          </div>
        </div>
      </div>

      {/* Right Brand Showcase */}
      <div className="hidden lg:flex flex-col items-center justify-center p-14 bg-gradient-to-br from-[#009E49] via-[#007D3A] to-[#14202C] text-white text-center space-y-6 relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-[#E31B23] via-[#F5B700] to-[#009E49]" />
        <div className="w-80 rounded-3xl bg-white shadow-2xl p-8 flex flex-col items-center justify-center gap-4 text-[#14202C]">
          <DigitalWorldLogo className="h-24" />
          <div className="w-full pt-2 space-y-2">
            <div className="flex flex-wrap justify-center gap-1.5">
              {SUPPORTED_COUNTRIES.map((c) => (
                <span key={c} className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                  {COUNTRY_FLAGS[c]}
                </span>
              ))}
            </div>
            <div className="h-9 rounded-full border-2 border-[#009E49] w-full mt-2 flex items-center justify-center text-xs font-bold text-[#009E49]">
              Orange Money · Moov Money · Wave BF
            </div>
          </div>
        </div>

        <div className="space-y-2 max-w-md">
          <h2 className="font-display font-extrabold text-2xl">Digital World BF</h2>
          <p className="font-semibold text-sm text-emerald-100">
            Burkina Faso, Côte d’Ivoire, Sénégal, Bénin, Mali, Guinée Conakry &amp; Togo.
          </p>
          <p className="text-xs text-white/80">
            TV &amp; VOD (IPTV), Netflix, Prime Video, Canva Pro, CapCut Pro, IA, VPN et plus encore.
          </p>
        </div>
      </div>
    </main>
  );
};

export const AccountPage: React.FC = () => {
  const {
    user,
    signOut,
    updateUserProfile,
    orders,
    notifications,
    unreadCount,
    markAllNotificationsRead,
    supportQuestions,
    clientReplySupportQuestion,
    navigate,
    formatMoney,
    showToast,
  } = useStore();

  const [nameDraft, setNameDraft] = useState(user?.name ?? '');
  const [phoneDraft, setPhoneDraft] = useState(user?.phone ?? '');
  const [countryDraft, setCountryDraft] = useState<SupportedCountry>(user?.country ?? 'Burkina Faso');
  const [savingProfile, setSavingProfile] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyImages, setReplyImages] = useState<Record<string, string>>({});
  const [sendingReplyId, setSendingReplyId] = useState<string | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  if (!user) {
    return <AuthPage mode="signin" />;
  }

  const handlePickReplyImage = async (ticketId: string, file?: File) => {
    if (!file) return;
    try {
      const compressed = await compressSupportImage(file);
      setReplyImages((prev) => ({ ...prev, [ticketId]: compressed }));
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Impossible d’ajouter cette photo.');
    }
  };

  const handleClientReply = async (e: React.FormEvent, item: SupportQuestion) => {
    e.preventDefault();
    const draft = (replyDrafts[item.id] ?? '').trim();
    const img = replyImages[item.id];
    if (!draft && !img) return;
    setSendingReplyId(item.id);
    try {
      await clientReplySupportQuestion(item, draft || '📷 Photo jointe', img);
      setReplyDrafts((prev) => ({ ...prev, [item.id]: '' }));
      setReplyImages((prev) => {
        const next = { ...prev };
        delete next[item.id];
        return next;
      });
    } finally {
      setSendingReplyId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateUserProfile({
        name: nameDraft || user.name,
        phone: phoneDraft,
        country: countryDraft,
      });
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <main className="bg-[#F8FBFF] min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1000px] mx-auto space-y-8">
        {/* Account Header */}
        <div className="bg-white rounded-3xl border border-slate-200/70 shadow-xs p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#009E49]">
              ESPACE CLIENT DIGITAL WORLD BF
            </p>
            <h1 className="font-display font-black text-2xl text-[#14202C] mt-1">
              Bonjour, {user.name}
            </h1>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {user.isAdmin && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="px-4 py-2.5 rounded-xl bg-[#E31B23] hover:bg-[#B91C1C] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                Panneau Admin
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/refer-a-friend')}
              className="px-4 py-2.5 rounded-xl border border-[#009E49] text-[#009E49] text-xs font-bold cursor-pointer"
            >
              Code : {user.referralCode}
            </button>
            <button
              type="button"
              onClick={async () => {
                await signOut();
                navigate('/');
              }}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#14202C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Déconnexion
            </button>
          </div>
        </div>

        {/* Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-2xl border border-slate-200/70 shadow-xs p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">Nom complet</label>
            <input
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">
              Téléphone Mobile Money
            </label>
            <input
              type="tel"
              value={phoneDraft}
              onChange={(e) => setPhoneDraft(e.target.value)}
              placeholder="+226 XX XX XX XX"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1">Pays</label>
            <select
              value={countryDraft}
              onChange={(e) => setCountryDraft(e.target.value as SupportedCountry)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm"
            >
              {SUPPORTED_COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {COUNTRY_FLAGS[c]} {c}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="h-10 px-4 rounded-xl bg-[#009E49] hover:bg-[#007D3A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Enregistrer
          </button>
        </form>

        {/* Notifications Section */}
        {notifications.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-extrabold text-lg text-[#14202C] flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#E31B23]" />
                <span>Notifications ({unreadCount} non lue{unreadCount > 1 ? 's' : ''})</span>
              </h2>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => void markAllNotificationsRead()}
                  className="text-xs font-bold text-[#009E49] hover:underline cursor-pointer"
                >
                  Tout marquer lu
                </button>
              )}
            </div>
            <div className="space-y-2">
              {notifications.slice(0, 6).map((n) => (
                <div
                  key={n.id}
                  className={`rounded-2xl border p-4 text-xs flex items-start justify-between gap-3 ${
                    n.read
                      ? 'bg-white border-slate-200/70'
                      : 'bg-emerald-50/70 border-emerald-200'
                  }`}
                >
                  <div>
                    <p className="font-bold text-[#14202C]">{n.title}</p>
                    <p className="text-slate-600 mt-0.5">{n.message}</p>
                  </div>
                  <span className="text-[10px] text-slate-400 shrink-0">
                    {new Date(n.createdAtMs).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Orders Tracker Section */}
        <section className="space-y-4">
          <h2 className="font-display font-extrabold text-xl text-[#14202C] flex items-center gap-2">
            <Package className="w-5 h-5 text-[#009E49]" />
            <span>Mes commandes &amp; livraisons ({orders.length})</span>
          </h2>

          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/70 p-8 text-center space-y-3">
              <p className="text-sm text-slate-500">Vous n’avez pas encore passé de commande.</p>
              <button
                type="button"
                onClick={() => navigate('/produits')}
                className="px-5 py-2.5 rounded-xl bg-[#E31B23] text-white text-xs font-bold cursor-pointer"
              >
                Explorer la boutique
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const meta = ORDER_STATUS_META[order.status];
                const stepIdx = STATUS_STEPS.findIndex((s) => s.key === order.status);
                return (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl border border-slate-200/70 shadow-xs p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div>
                        <span className="font-display font-black text-sm text-[#14202C]">
                          Commande #{order.orderCode}
                        </span>
                        <span className="text-xs text-slate-400 ml-2">
                          {new Date(order.createdAtMs).toLocaleString('fr-FR')}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${meta.bgClass} ${meta.colorClass} ${meta.borderClass}`}
                        >
                          {meta.label}
                        </span>
                        <span className="font-display font-extrabold text-sm text-[#14202C] tabular-nums">
                          {formatMoney(order.totalFcfa)}
                        </span>
                      </div>
                    </div>

                    {/* Visual Progress Steps */}
                    {order.status !== 'rejete' && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {STATUS_STEPS.map((st, idx) => {
                          const done = stepIdx >= idx;
                          return (
                            <div key={st.key} className="space-y-1">
                              <div
                                className={`h-1.5 rounded-full ${
                                  done ? 'bg-[#009E49]' : 'bg-slate-200'
                                }`}
                              />
                              <p
                                className={`text-[10px] font-bold ${
                                  done ? 'text-[#009E49]' : 'text-slate-400'
                                }`}
                              >
                                {st.label}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="text-xs text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
                      <span>
                        {COUNTRY_FLAGS[order.country]} {order.country}
                      </span>
                      <span>{PAYMENT_METHOD_LABELS[order.paymentMethod]}</span>
                      <span>Réf. : {order.paymentReference}</span>
                    </div>

                    <div className="space-y-1.5">
                      {order.items.map((item, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between gap-2 text-xs bg-slate-50 rounded-xl p-3"
                        >
                          <span className="font-bold text-[#14202C] min-w-0 break-words">
                            {item.quantity}× {item.title}
                            {item.variantLabel ? ` (${item.variantLabel})` : ''}
                            {item.playerId ? ` · ID: ${item.playerId}` : ''}
                          </span>
                          <span className="tabular-nums text-slate-600 shrink-0">
                            {formatMoney(item.unitPriceFcfa * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {order.status === 'livre' && order.deliveredContent ? (
                      <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-emerald-900 inline-flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            Votre produit livré
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(order.deliveredContent);
                              showToast('Produit copié !');
                            }}
                            className="text-xs font-bold text-[#009E49] hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            Copier
                          </button>
                        </div>
                        <code className="block font-mono text-xs font-bold text-[#14202C] bg-white rounded-lg p-3 border border-emerald-100 whitespace-pre-wrap break-all">
                          {order.deliveredContent}
                        </code>
                      </div>
                    ) : order.status !== 'rejete' ? (
                      <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 px-3.5 py-2.5 text-xs text-amber-900 flex items-center gap-2">
                        <Clock className="w-4 h-4 shrink-0 text-amber-600" />
                        <span>
                          Dès la validation et le traitement, votre produit apparaîtra ici et vous recevrez une notification ainsi qu’un e-mail.
                        </span>
                      </div>
                    ) : null}

                    {order.adminNote && (
                      <p className="text-xs text-slate-700 bg-slate-50 rounded-xl px-3.5 py-2.5">
                        <strong>Message de l’équipe :</strong> {order.adminNote}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* User Support Questions */}
        {supportQuestions.length > 0 && (
          <section className="space-y-3">
            <h2 className="font-display font-extrabold text-lg text-[#14202C] flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-[#009E49]" />
              <span>Mes questions d’assistance ({supportQuestions.length})</span>
            </h2>
            <div className="space-y-3">
              {supportQuestions.map((q) => {
                const thread = getSupportThreadMessages(q);
                const reachedLimit = thread.length >= 100;
                const draft = replyDrafts[q.id] ?? '';
                return (
                  <div
                    key={q.id}
                    className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          q.status === 'ouvert'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {q.status === 'ouvert' ? 'En attente de réponse' : 'Répondu'}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {new Date(q.updatedAtMs || q.createdAtMs).toLocaleString('fr-FR')}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {thread.map((msg, idx) =>
                        msg.sender === 'client' ? (
                          <div key={`${q.id}-m-${idx}`} className="flex justify-end">
                            <div className="max-w-[88%] sm:max-w-[78%] rounded-2xl rounded-tr-sm bg-slate-100 border border-slate-200/70 px-3.5 py-2.5 text-[#14202C] space-y-1">
                              <p className="text-[10px] font-bold text-slate-500">
                                Vous · {new Date(msg.createdAtMs).toLocaleString('fr-FR')}
                              </p>
                              {msg.imageDataUrl && (
                                <button
                                  type="button"
                                  onClick={() => setLightboxSrc(msg.imageDataUrl!)}
                                  className="block rounded-lg overflow-hidden cursor-pointer"
                                  aria-label="Agrandir la photo envoyée"
                                >
                                  <img
                                    src={msg.imageDataUrl}
                                    alt="Photo envoyée"
                                    className="max-h-48 w-auto object-cover rounded-lg"
                                  />
                                </button>
                              )}
                              <p className="whitespace-pre-wrap break-words leading-relaxed">{msg.text}</p>
                            </div>
                          </div>
                        ) : (
                          <div key={`${q.id}-m-${idx}`} className="flex justify-start">
                            <div className="max-w-[88%] sm:max-w-[78%] rounded-2xl rounded-tl-sm bg-emerald-50 border border-emerald-200/80 px-3.5 py-2.5 text-emerald-950 space-y-1">
                              <p className="text-[10px] font-bold text-[#007D3A]">
                                Équipe Digital World BF · {new Date(msg.createdAtMs).toLocaleString('fr-FR')}
                              </p>
                              {msg.imageDataUrl && (
                                <button
                                  type="button"
                                  onClick={() => setLightboxSrc(msg.imageDataUrl!)}
                                  className="block rounded-lg overflow-hidden cursor-pointer"
                                  aria-label="Agrandir la photo reçue"
                                >
                                  <img
                                    src={msg.imageDataUrl}
                                    alt="Photo de l'équipe"
                                    className="max-h-48 w-auto object-cover rounded-lg"
                                  />
                                </button>
                              )}
                              <p className="whitespace-pre-wrap break-words leading-relaxed">{msg.text}</p>
                            </div>
                          </div>
                        )
                      )}
                    </div>

                    {reachedLimit ? (
                      <p className="text-[11px] text-slate-500 bg-slate-50 rounded-xl px-3 py-2">
                        Cette discussion a atteint 100 messages. Posez une nouvelle question depuis le chat d’assistance.
                      </p>
                    ) : (
                      <div className="space-y-2 pt-2 border-t border-slate-100">
                        {replyImages[q.id] && (
                          <div className="inline-flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-2.5 py-1.5">
                            <img
                              src={replyImages[q.id]}
                              alt="Aperçu photo"
                              className="w-10 h-10 rounded-lg object-cover"
                            />
                            <span className="text-[11px] font-semibold text-emerald-900">Photo jointe</span>
                            <button
                              type="button"
                              onClick={() =>
                                setReplyImages((prev) => {
                                  const next = { ...prev };
                                  delete next[q.id];
                                  return next;
                                })
                              }
                              aria-label="Retirer la photo"
                              className="p-1 text-slate-500 hover:text-rose-600 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                        <form
                          onSubmit={(e) => void handleClientReply(e, q)}
                          className="flex flex-col sm:flex-row gap-2"
                        >
                          <label className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-[#009E49] text-slate-600 hover:text-[#009E49] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0">
                            <ImagePlus className="w-4 h-4" />
                            <span>Photo</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                e.target.value = '';
                                void handlePickReplyImage(q.id, f);
                              }}
                            />
                          </label>
                          <input
                            type="text"
                            value={draft}
                            maxLength={1200}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))
                            }
                            placeholder="Écrire une réponse à l’équipe..."
                            aria-label="Votre réponse au support"
                            className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 text-xs text-[#14202C] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#009E49]/25 focus:border-[#009E49]"
                          />
                          <button
                            type="submit"
                            disabled={sendingReplyId === q.id || (!draft.trim() && !replyImages[q.id])}
                            className="h-10 px-4 rounded-xl bg-[#009E49] hover:bg-[#007D3A] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                          >
                            <Send className="w-3.5 h-3.5" />
                            Répondre
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {lightboxSrc && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Aperçu de la photo"
            onClick={() => setLightboxSrc(null)}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          >
            <div className="relative max-w-3xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => setLightboxSrc(null)}
                aria-label="Fermer l'aperçu"
                className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white text-[#14202C] shadow-lg flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <img
                src={lightboxSrc}
                alt="Photo d'assistance agrandie"
                className="max-h-[85vh] max-w-full rounded-xl shadow-2xl object-contain bg-white"
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
