import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Edit3,
  Inbox,
  Mail,
  Package,
  Plus,
  Save,
  Send,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AdminProductsTab } from '../components/AdminProductsTab';
import { PAYMENT_LOGO_IMAGES } from '../components/BrandArtwork';
import {
  COUNTRY_AVAILABLE_MOBILE_METHODS,
  COUNTRY_FLAGS,
  DEFAULT_COUNTRY_PAYMENTS,
  KB_CATEGORY_LABELS,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABELS,
  SUPPORTED_COUNTRIES,
  type CountryPaymentConfig,
  type KbArticle,
  type KbCategory,
  type OrderRecord,
  type OrderStatus,
  type StoreSettings,
  type SupportedCountry,
  type SupportQuestion,
} from '../types/senpremium';
import { getSupportThreadMessages } from '../utils/storeLogic';

type AdminTab = 'orders' | 'products' | 'kb' | 'questions' | 'settings';

export const AdminPage: React.FC = () => {
  const {
    user,
    authReady,
    signInWithGoogle,
    gmailSenderEmail,
    connectGmailSender,
    disconnectGmailSender,
    navigate,
    orders,
    products,
    validateOrderPayment,
    markOrderProcessing,
    deliverOrder,
    rejectOrder,
    formatMoney,
    kbArticles,
    saveKbArticle,
    deleteKbArticle,
    seedDefaultKb,
    supportQuestions,
    replySupportQuestion,
    storeSettings,
    saveStoreSettings,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('orders');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [deliveringOrder, setDeliveringOrder] = useState<OrderRecord | null>(null);
  const [deliveredContent, setDeliveredContent] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [rejectingOrder, setRejectingOrder] = useState<OrderRecord | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  // KB editor state
  const [editingKb, setEditingKb] = useState<KbArticle | null>(null);
  const [kbCategory, setKbCategory] = useState<KbCategory>('paiement');
  const [kbTitle, setKbTitle] = useState('');
  const [kbKeywords, setKbKeywords] = useState('');
  const [kbAnswer, setKbAnswer] = useState('');
  const [kbPublished, setKbPublished] = useState(true);

  // Support replies state
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [promoteDrafts, setPromoteDrafts] = useState<Record<string, boolean>>({});

  // Settings form state
  const [settingsForm, setSettingsForm] = useState<StoreSettings>(storeSettings);
  const [settingsDirty, setSettingsDirty] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<SupportedCountry>('Burkina Faso');

  React.useEffect(() => {
    if (!settingsDirty) {
      setSettingsForm(storeSettings);
    }
  }, [storeSettings, settingsDirty]);

  const activeCountryConfig: CountryPaymentConfig =
    settingsForm.countryPayments?.[selectedCountry] ??
    (selectedCountry === 'Burkina Faso'
      ? {
          orangeMoneyCode: settingsForm.orangeMoneyCode,
          orangeMoneyNumber: settingsForm.orangeMoneyNumber,
          moovMoneyCode: settingsForm.moovMoneyCode,
          moovMoneyNumber: settingsForm.moovMoneyNumber,
          waveInstructions: settingsForm.waveInstructions,
          waveNumber: settingsForm.waveNumber,
        }
      : DEFAULT_COUNTRY_PAYMENTS[selectedCountry] ?? {
          orangeMoneyCode: '',
          orangeMoneyNumber: '',
          moovMoneyCode: '',
          moovMoneyNumber: '',
          waveInstructions: '',
          waveNumber: '',
        });

  const selectedAllowedMobile = COUNTRY_AVAILABLE_MOBILE_METHODS[selectedCountry];

  const updateCountryField = (field: keyof CountryPaymentConfig, value: string) => {
    setSettingsDirty(true);
    setSettingsForm((prev) => {
      const prevMap = prev.countryPayments ?? {};
      const currentEntry: CountryPaymentConfig =
        prevMap[selectedCountry] ??
        (selectedCountry === 'Burkina Faso'
          ? {
              orangeMoneyCode: prev.orangeMoneyCode,
              orangeMoneyNumber: prev.orangeMoneyNumber,
              moovMoneyCode: prev.moovMoneyCode,
              moovMoneyNumber: prev.moovMoneyNumber,
              waveInstructions: prev.waveInstructions,
              waveNumber: prev.waveNumber,
            }
          : DEFAULT_COUNTRY_PAYMENTS[selectedCountry] ?? {
              orangeMoneyCode: '',
              orangeMoneyNumber: '',
              moovMoneyCode: '',
              moovMoneyNumber: '',
              waveInstructions: '',
              waveNumber: '',
            });
      const nextEntry: CountryPaymentConfig = {
        ...currentEntry,
        [field]: value,
      };
      return {
        ...prev,
        ...(selectedCountry === 'Burkina Faso' ? { [field]: value } : {}),
        countryPayments: {
          ...prevMap,
          [selectedCountry]: nextEntry,
        },
      };
    });
  };

  const counts = useMemo(() => {
    return {
      en_attente: orders.filter((o) => o.status === 'en_attente').length,
      paiement_valide: orders.filter((o) => o.status === 'paiement_valide').length,
      en_traitement: orders.filter((o) => o.status === 'en_traitement').length,
      livre: orders.filter((o) => o.status === 'livre').length,
      openQuestions: supportQuestions.filter((q) => q.status === 'ouvert').length,
    };
  }, [orders, supportQuestions]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  if (!authReady) {
    return (
      <main className="min-h-[60vh] flex items-center justify-center bg-[#F8FBFF]">
        <p className="text-sm font-semibold text-slate-500">Vérification des accès...</p>
      </main>
    );
  }

  if (!user || !user.isAdmin) {
    return (
      <main className="min-h-[70vh] flex items-center justify-center bg-[#F8FBFF] px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-lg p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-red-50 text-[#E31B23] mx-auto flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="font-display font-black text-xl text-[#14202C]">
            Accès réservé à l’administrateur
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            {user
              ? `Le compte connecté (${user.email}) ne dispose pas des droits d’administration.`
              : 'Connectez-vous avec votre compte administrateur Google pour accéder au panneau de gestion Digital World BF.'}
          </p>
          {!user ? (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="w-full py-3 rounded-xl bg-[#009E49] hover:bg-[#007D3A] text-white font-bold text-sm cursor-pointer"
            >
              Connexion Google Admin
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/')}
              className="w-full py-3 rounded-xl bg-[#14202C] text-white font-bold text-sm cursor-pointer"
            >
              Retour à l’accueil
            </button>
          )}
        </div>
      </main>
    );
  }

  const resetKbForm = () => {
    setEditingKb(null);
    setKbCategory('paiement');
    setKbTitle('');
    setKbKeywords('');
    setKbAnswer('');
    setKbPublished(true);
  };

  const handleSaveKb = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kbTitle.trim() || !kbAnswer.trim()) return;
    await saveKbArticle({
      id: editingKb?.id,
      category: kbCategory,
      title: kbTitle,
      keywords: kbKeywords,
      answer: kbAnswer,
      published: kbPublished,
    });
    resetKbForm();
  };

  const handleDeliverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveringOrder || !deliveredContent.trim()) return;
    setBusyId(deliveringOrder.id);
    try {
      await deliverOrder({
        order: deliveringOrder,
        deliveredContent,
        adminNote,
      });
      setDeliveringOrder(null);
      setDeliveredContent('');
      setAdminNote('');
    } finally {
      setBusyId(null);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingOrder) return;
    setBusyId(rejectingOrder.id);
    try {
      await rejectOrder(rejectingOrder, rejectReason);
      setRejectingOrder(null);
      setRejectReason('');
    } finally {
      setBusyId(null);
    }
  };

  const handleReplySubmit = async (item: SupportQuestion) => {
    const text = (replyDrafts[item.id] ?? '').trim();
    if (!text) return;
    setBusyId(item.id);
    try {
      await replySupportQuestion(item, text, Boolean(promoteDrafts[item.id]));
      setReplyDrafts((prev) => ({ ...prev, [item.id]: '' }));
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveStoreSettings(settingsForm);
    setSettingsDirty(false);
  };

  return (
    <main className="bg-[#F8FBFF] min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1260px] mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#E31B23]">
              PANNEAU ADMINISTRATEUR
            </p>
            <h1 className="font-display font-black text-2xl sm:text-3xl text-[#14202C] mt-0.5">
              Gestion Digital World BF
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Validez les paiements Mobile Money, livrez les produits et gérez la base de connaissances du chat.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
            {[
              { label: 'En attente', value: counts.en_attente, cls: 'bg-amber-50 text-amber-800 border-amber-200' },
              { label: 'Validées', value: counts.paiement_valide, cls: 'bg-sky-50 text-sky-800 border-sky-200' },
              { label: 'Livrées', value: counts.livre, cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
              { label: 'Questions', value: counts.openQuestions, cls: 'bg-red-50 text-[#E31B23] border-red-200' },
            ].map((kpi) => (
              <div key={kpi.label} className={`px-4 py-2.5 rounded-2xl border ${kpi.cls}`}>
                <p className="font-display font-black text-xl tabular-nums leading-none">{kpi.value}</p>
                <p className="text-[10px] font-bold uppercase tracking-wider mt-1">{kpi.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-2 pb-1">
          {[
            { id: 'orders' as const, label: `Commandes (${orders.length})`, icon: Package },
            { id: 'products' as const, label: `Produits (${products.length})`, icon: ShoppingBag },
            { id: 'kb' as const, label: `Base Chat (${kbArticles.length})`, icon: BookOpen },
            {
              id: 'questions' as const,
              label: `Questions clients (${counts.openQuestions})`,
              icon: Inbox,
            },
            { id: 'settings' as const, label: 'Codes USSD & Paiements', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-3.5 sm:px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#14202C] text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-[#14202C] hover:border-[#009E49]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* TAB 2: PRODUCTS */}
        {tab === 'products' && <AdminProductsTab />}

        {/* TAB 1: ORDERS */}
        {tab === 'orders' && (
          <section className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    gmailSenderEmail
                      ? 'bg-emerald-50 text-[#009E49]'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  <Mail className="w-4 h-4" />
                </div>
                <div className="text-xs">
                  <p className="font-bold text-[#14202C]">
                    {gmailSenderEmail
                      ? `Envoi d’e-mails Gmail actif (${gmailSenderEmail})`
                      : 'Envoi d’e-mails via Gmail'}
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    {gmailSenderEmail
                      ? 'Les livraisons seront envoyées automatiquement depuis votre compte Gmail.'
                      : 'Connectez votre compte Gmail pour envoyer les codes et confirmations directement sans clé Resend ni mot de passe SMTP.'}
                  </p>
                </div>
              </div>
              {gmailSenderEmail ? (
                <button
                  type="button"
                  onClick={disconnectGmailSender}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shrink-0 cursor-pointer"
                >
                  Déconnecter Gmail
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void connectGmailSender()}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-[#14202C] text-xs font-bold shadow-xs shrink-0 cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 48 48" aria-hidden="true">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  </svg>
                  Connecter Gmail
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {(['all', 'en_attente', 'paiement_valide', 'en_traitement', 'livre', 'rejete'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                      statusFilter === st
                        ? 'bg-[#009E49] text-white border-[#009E49]'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {st === 'all' ? 'Toutes' : ORDER_STATUS_META[st].label}
                  </button>
                )
              )}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                Aucune commande dans cette catégorie pour le moment.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status];
                  const isBusy = busyId === order.id;
                  return (
                    <div
                      key={order.id}
                      className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display font-black text-base text-[#14202C]">
                              #{order.orderCode}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${meta.bgClass} ${meta.colorClass} ${meta.borderClass}`}
                            >
                              {meta.label}
                            </span>
                            {order.status === 'livre' && (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                                  order.emailStatus === 'envoye'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                <Mail className="w-3 h-3" />
                                {order.emailStatus === 'envoye'
                                  ? 'E-mail envoyé'
                                  : 'E-mail non configuré'}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">
                            {new Date(order.createdAtMs).toLocaleString('fr-FR')} ·{' '}
                            <strong>{order.customerName}</strong> ({order.customerEmail})
                          </p>
                        </div>

                        <span className="font-display font-black text-lg text-[#14202C] tabular-nums">
                          {formatMoney(order.totalFcfa)}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-1.5 bg-slate-50 rounded-xl p-3.5">
                          <p className="font-bold text-slate-500 uppercase text-[10px]">
                            Détails du paiement
                          </p>
                          <p>
                            Pays :{' '}
                            <strong>
                              {COUNTRY_FLAGS[order.country]} {order.country}
                            </strong>
                          </p>
                          <p>
                            Moyen : <strong>{PAYMENT_METHOD_LABELS[order.paymentMethod]}</strong>
                          </p>
                          <p>
                            N° Mobile Money : <strong>{order.customerPhone}</strong>
                          </p>
                          <p className="break-words">
                            Réf. transaction :{' '}
                            <code className="font-mono font-bold text-[#009E49] bg-white px-1.5 py-0.5 rounded border border-slate-200 break-all">
                              {order.paymentReference}
                            </code>
                          </p>
                        </div>

                        <div className="space-y-1.5 bg-slate-50 rounded-xl p-3.5">
                          <p className="font-bold text-slate-500 uppercase text-[10px]">
                            Articles commandés
                          </p>
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between gap-2">
                              <span className="font-semibold text-[#14202C]">
                                {item.quantity}× {item.title}
                                {item.variantLabel ? ` (${item.variantLabel})` : ''}
                                {item.playerId ? ` · ID: ${item.playerId}` : ''}
                              </span>
                              <span className="tabular-nums shrink-0 text-slate-600">
                                {formatMoney(item.unitPriceFcfa * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {order.deliveredContent && (
                        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs">
                          <p className="font-bold text-emerald-900 mb-1">Produit livré :</p>
                          <code className="font-mono text-emerald-950 whitespace-pre-wrap break-all">
                            {order.deliveredContent}
                          </code>
                        </div>
                      )}

                      {order.adminNote && (
                        <p className="text-xs text-slate-600 bg-slate-50 rounded-lg px-3 py-2">
                          <strong>Note :</strong> {order.adminNote}
                        </p>
                      )}

                      {/* Workflow Action Buttons */}
                      <div className="flex flex-wrap gap-2 pt-1">
                        {order.status === 'en_attente' && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={async () => {
                                setBusyId(order.id);
                                try {
                                  await validateOrderPayment(order);
                                } finally {
                                  setBusyId(null);
                                }
                              }}
                              className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Valider le paiement
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => {
                                setRejectingOrder(order);
                                setRejectReason('');
                              }}
                              className="px-4 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              Rejeter
                            </button>
                          </>
                        )}

                        {order.status === 'paiement_valide' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={async () => {
                              setBusyId(order.id);
                              try {
                                await markOrderProcessing(order);
                              } finally {
                                setBusyId(null);
                              }
                            }}
                            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Clock className="w-3.5 h-3.5" />
                            Marquer en traitement
                          </button>
                        )}

                        {(order.status === 'paiement_valide' ||
                          order.status === 'en_traitement' ||
                          order.status === 'livre') && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setDeliveringOrder(order);
                              setDeliveredContent(order.deliveredContent || '');
                              setAdminNote(order.adminNote || '');
                            }}
                            className="px-4 py-2 rounded-xl bg-[#009E49] hover:bg-[#007D3A] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            {order.status === 'livre'
                              ? 'Mettre à jour la livraison'
                              : 'Soumettre & livrer le produit'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: KNOWLEDGE BASE */}
        {tab === 'kb' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleSaveKb}
              className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-4 h-fit"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-[#14202C]">
                  {editingKb ? 'Modifier l’article' : 'Nouvel article de chat'}
                </h2>
                {editingKb && (
                  <button
                    type="button"
                    onClick={resetKbForm}
                    className="text-xs font-bold text-slate-500 hover:text-[#14202C] cursor-pointer"
                  >
                    Annuler
                  </button>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#14202C]">Catégorie</label>
                <select
                  value={kbCategory}
                  onChange={(e) => setKbCategory(e.target.value as KbCategory)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm"
                >
                  {(Object.keys(KB_CATEGORY_LABELS) as KbCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {KB_CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#14202C]">Question / Titre *</label>
                <input
                  type="text"
                  required
                  value={kbTitle}
                  onChange={(e) => setKbTitle(e.target.value)}
                  placeholder="Ex: Comment payer avec Orange Money Burkina ?"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#14202C]">
                  Mots-clés de recherche (séparés par espace)
                </label>
                <input
                  type="text"
                  value={kbKeywords}
                  onChange={(e) => setKbKeywords(e.target.value)}
                  placeholder="orange money burkina ussd payer code"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#14202C]">Réponse affichée dans le chat *</label>
                <textarea
                  rows={5}
                  required
                  value={kbAnswer}
                  onChange={(e) => setKbAnswer(e.target.value)}
                  placeholder="Rédigez la réponse complète qui sera retournée automatiquement au client..."
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#14202C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={kbPublished}
                  onChange={(e) => setKbPublished(e.target.checked)}
                />
                Publier immédiatement dans le chat client
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#009E49] hover:bg-[#007D3A] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {editingKb ? 'Enregistrer les modifications' : 'Ajouter à la base'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-4">
              {kbArticles.length === 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-xs text-amber-900">
                    <p className="font-bold text-sm">Base vide dans Firestore</p>
                    <p className="mt-0.5">
                      Importez en un clic les 8 réponses par défaut Digital World BF pour les personnaliser.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void seedDefaultKb()}
                    className="px-4 py-2.5 rounded-xl bg-[#14202C] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Importer la base par défaut
                  </button>
                </div>
              )}

              <div className="space-y-3">
                {kbArticles.map((art) => (
                  <div
                    key={art.id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#009E49]">
                          {KB_CATEGORY_LABELS[art.category]} · {art.published ? 'Publié' : 'Brouillon'}
                        </span>
                        <h3 className="font-display font-bold text-sm text-[#14202C]">
                          {art.title}
                        </h3>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingKb(art);
                            setKbCategory(art.category);
                            setKbTitle(art.title);
                            setKbKeywords(art.keywords);
                            setKbAnswer(art.answer);
                            setKbPublished(art.published);
                          }}
                          aria-label="Modifier"
                          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#14202C] cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteKbArticle(art.id)}
                          aria-label="Supprimer"
                          className="p-2 rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                      {art.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: CLIENT SUPPORT QUESTIONS */}
        {tab === 'questions' && (
          <section className="space-y-4">
            {supportQuestions.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                Aucune question soumise depuis le chat d’assistance.
              </div>
            ) : (
              supportQuestions.map((q) => {
                const thread = getSupportThreadMessages(q);
                const reachedLimit = thread.length >= 100;
                return (
                  <div
                    key={q.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            q.status === 'ouvert'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {q.status === 'ouvert' ? 'En attente de réponse' : 'Répondu'}
                        </span>
                        <p className="text-xs text-slate-500 mt-1">
                          De <strong>{q.customerName}</strong> ({q.customerEmail})
                        </p>
                      </div>
                      <span className="text-xs text-slate-400">
                        {new Date(q.updatedAtMs || q.createdAtMs).toLocaleString('fr-FR')}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {thread.map((msg, idx) =>
                        msg.sender === 'client' ? (
                          <div key={`${q.id}-admin-m-${idx}`} className="flex justify-start">
                            <div className="max-w-[88%] sm:max-w-[78%] rounded-2xl rounded-tl-sm bg-slate-100 border border-slate-200/70 px-3.5 py-2.5 text-xs text-[#14202C] space-y-1">
                              <p className="text-[10px] font-bold text-slate-500">
                                {q.customerName} · {new Date(msg.createdAtMs).toLocaleString('fr-FR')}
                              </p>
                              {msg.imageDataUrl && (
                                <img
                                  src={msg.imageDataUrl}
                                  alt={`Photo envoyée par ${q.customerName}`}
                                  className="max-h-64 w-auto object-contain rounded-lg border border-slate-200 bg-white"
                                />
                              )}
                              <p className="whitespace-pre-wrap break-words leading-relaxed">{msg.text}</p>
                            </div>
                          </div>
                        ) : (
                          <div key={`${q.id}-admin-m-${idx}`} className="flex justify-end">
                            <div className="max-w-[88%] sm:max-w-[78%] rounded-2xl rounded-tr-sm bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-950 space-y-1">
                              <p className="text-[10px] font-bold text-[#007D3A]">
                                Votre équipe · {new Date(msg.createdAtMs).toLocaleString('fr-FR')}
                              </p>
                              {msg.imageDataUrl && (
                                <img
                                  src={msg.imageDataUrl}
                                  alt="Photo envoyée par votre équipe"
                                  className="max-h-64 w-auto object-contain rounded-lg border border-emerald-200 bg-white"
                                />
                              )}
                              <p className="whitespace-pre-wrap break-words leading-relaxed">{msg.text}</p>
                            </div>
                          </div>
                        )
                      )}
                    </div>

                    {reachedLimit ? (
                      <p className="text-xs text-slate-500 bg-slate-50 rounded-xl px-3 py-2">
                        Cette discussion a atteint la limite de 100 messages.
                      </p>
                    ) : (
                      <div className="space-y-2.5 pt-2 border-t border-slate-100">
                        <textarea
                          rows={3}
                          maxLength={2500}
                          value={replyDrafts[q.id] ?? ''}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))
                          }
                          placeholder="Écrivez votre réponse (le client recevra une notification sur son compte)..."
                          className="w-full p-3 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#009E49]/25 focus:border-[#009E49]"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(promoteDrafts[q.id])}
                              onChange={(e) =>
                                setPromoteDrafts((prev) => ({
                                  ...prev,
                                  [q.id]: e.target.checked,
                                }))
                              }
                            />
                            Ajouter aussi cette réponse à la base de connaissances du chat
                          </label>
                          <button
                            type="button"
                            disabled={busyId === q.id || !(replyDrafts[q.id] ?? '').trim()}
                            onClick={() => void handleReplySubmit(q)}
                            className="px-4 py-2 rounded-xl bg-[#009E49] hover:bg-[#007D3A] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            Envoyer la réponse
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </section>
        )}

        {/* TAB 4: STORE PAYMENT SETTINGS */}
        {tab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-6 max-w-3xl"
          >
            <div>
              <h2 className="font-display font-bold text-lg text-[#14202C]">
                Codes USSD &amp; numéros de paiement par pays
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Choisissez un pays ci-dessous pour configurer ses numéros et codes USSD. Dès que vous sauvegardez, le paiement en caisse s’adapte automatiquement au pays sélectionné par le client.
              </p>
            </div>

            {/* Country selector pills */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-700">
                Pays à configurer :
              </p>
              <div className="flex flex-wrap gap-2">
                {SUPPORTED_COUNTRIES.map((country) => {
                  const isSelected = selectedCountry === country;
                  const entry = settingsForm.countryPayments?.[country];
                  const isConfigured =
                    country === 'Burkina Faso' ||
                    Boolean(
                      entry &&
                        (entry.orangeMoneyNumber ||
                          entry.orangeMoneyCode ||
                          entry.moovMoneyNumber ||
                          entry.moovMoneyCode ||
                          entry.waveNumber ||
                          entry.waveInstructions)
                    );
                  return (
                    <button
                      key={country}
                      type="button"
                      onClick={() => setSelectedCountry(country)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#14202C] text-white border-[#14202C] shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      <span>{COUNTRY_FLAGS[country]}</span>
                      <span>{country}</span>
                      {isConfigured && (
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isSelected ? 'bg-[#00C85D]' : 'bg-[#009E49]'
                          }`}
                          title="Configuré"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              {selectedCountry !== 'Burkina Faso' && (
                <p className="text-[11px] text-slate-600">
                  Moyens Mobile Money affichés au client pour{' '}
                  <strong>{COUNTRY_FLAGS[selectedCountry]} {selectedCountry}</strong> :{' '}
                  <strong>
                    {selectedAllowedMobile
                      .map((m) =>
                        m === 'orange_money_bf'
                          ? 'Orange Money'
                          : m === 'moov_money_bf'
                          ? 'Moov Money'
                          : 'Wave'
                      )
                      .join(', ')}
                  </strong>
                  {' '}(+ Binance Pay, Bybit Pay et USDT BEP20).
                </p>
              )}
            </div>

            <div className="space-y-3 p-4 rounded-2xl bg-orange-50/70 border border-orange-200">
              <div className="flex items-center gap-2">
                <img
                  src={PAYMENT_LOGO_IMAGES.orange_money_bf}
                  alt="Orange Money"
                  className="h-6 w-auto rounded-md object-contain bg-[#EAEAEA] px-1 shrink-0"
                />
                <p className="font-display font-bold text-sm text-orange-950">
                  Orange Money · {COUNTRY_FLAGS[selectedCountry]} {selectedCountry}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Numéro Orange Money ({selectedCountry})
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={activeCountryConfig.orangeMoneyNumber}
                    onChange={(e) => updateCountryField('orangeMoneyNumber', e.target.value)}
                    placeholder={
                      selectedCountry === 'Burkina Faso'
                        ? '+226 56 85 32 44'
                        : `Numéro local ${selectedCountry}`
                    }
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Code USSD / Instructions ({selectedCountry})
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    value={activeCountryConfig.orangeMoneyCode}
                    onChange={(e) => updateCountryField('orangeMoneyCode', e.target.value)}
                    placeholder="Ex: *144*2*1*NUMERO*MONTANT#"
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 p-4 rounded-2xl bg-sky-50/70 border border-sky-200">
              <div className="flex items-center gap-2">
                <img
                  src={PAYMENT_LOGO_IMAGES.moov_money_bf}
                  alt="Moov Money"
                  className="w-6 h-6 rounded-md object-contain bg-white shrink-0"
                />
                <p className="font-display font-bold text-sm text-sky-950">
                  Moov Money · {COUNTRY_FLAGS[selectedCountry]} {selectedCountry}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Numéro Moov Money ({selectedCountry})
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={activeCountryConfig.moovMoneyNumber}
                    onChange={(e) => updateCountryField('moovMoneyNumber', e.target.value)}
                    placeholder={
                      selectedCountry === 'Burkina Faso'
                        ? '+226 51507834'
                        : `Numéro local ${selectedCountry}`
                    }
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Code USSD / Instructions ({selectedCountry})
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    value={activeCountryConfig.moovMoneyCode}
                    onChange={(e) => updateCountryField('moovMoneyCode', e.target.value)}
                    placeholder="Ex: *555*2*1*NUMERO*MONTANT#"
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 p-4 rounded-2xl bg-cyan-50/70 border border-cyan-200">
              <div className="flex items-center gap-2">
                <img
                  src={PAYMENT_LOGO_IMAGES.wave_bf}
                  alt="Wave"
                  className="w-6 h-6 rounded-md object-cover bg-[#1DC3FF] shrink-0"
                />
                <p className="font-display font-bold text-sm text-cyan-950">
                  Wave · {COUNTRY_FLAGS[selectedCountry]} {selectedCountry}
                </p>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Numéro Wave ({selectedCountry})
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={activeCountryConfig.waveNumber}
                    onChange={(e) => updateCountryField('waveNumber', e.target.value)}
                    placeholder={
                      selectedCountry === 'Burkina Faso'
                        ? '+22656853244'
                        : `Numéro Wave ${selectedCountry}`
                    }
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Instructions Wave ({selectedCountry})
                  </label>
                  <textarea
                    rows={2}
                    maxLength={300}
                    value={activeCountryConfig.waveInstructions}
                    onChange={(e) => updateCountryField('waveInstructions', e.target.value)}
                    placeholder={`Instructions de transfert Wave pour ${selectedCountry}...`}
                    className="w-full p-3 rounded-xl border border-slate-200 bg-white text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 p-4 rounded-2xl bg-amber-50/70 border border-amber-200">
              <div className="flex items-center gap-2.5 flex-wrap">
                <div className="flex items-center -space-x-1.5">
                  <img
                    src={PAYMENT_LOGO_IMAGES.binance_pay}
                    alt="Binance Pay"
                    className="w-6 h-6 rounded-md object-contain bg-[#181A20] ring-2 ring-amber-50"
                  />
                  <img
                    src={PAYMENT_LOGO_IMAGES.bybit_pay}
                    alt="Bybit Pay"
                    className="w-6 h-6 rounded-md object-contain bg-[#17181E] ring-2 ring-amber-50"
                  />
                  <img
                    src={PAYMENT_LOGO_IMAGES.usdt_bep20}
                    alt="USDT BEP20"
                    className="w-6 h-6 rounded-full object-contain bg-white ring-2 ring-amber-50"
                  />
                </div>
                <p className="font-display font-bold text-sm text-amber-950">
                  Binance Pay · Bybit Pay · USDT (BEP20)
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    ID Binance Pay
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={settingsForm.binancePayId}
                    onChange={(e) => {
                      setSettingsDirty(true);
                      setSettingsForm({ ...settingsForm, binancePayId: e.target.value });
                    }}
                    placeholder="1036871979"
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm font-mono"
                  />
                  <p className="text-[11px] text-amber-900 mt-1">
                    Pour tous les paiements crypto (Binance, Bybit, BEP20), le client est invité à demander le prix exact avant de payer.
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    UID Bybit Pay
                  </label>
                  <input
                    type="text"
                    value={settingsForm.bybitUid}
                    onChange={(e) => {
                      setSettingsDirty(true);
                      setSettingsForm({ ...settingsForm, bybitUid: e.target.value });
                    }}
                    placeholder="Ex: 98765432"
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Adresse de dépôt USDT (réseau BEP20 / BNB Smart Chain)
                </label>
                <input
                  type="text"
                  value={settingsForm.usdtBep20Address}
                  onChange={(e) => {
                    setSettingsDirty(true);
                    setSettingsForm({ ...settingsForm, usdtBep20Address: e.target.value });
                  }}
                  placeholder="Ex: 0x..."
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Instructions crypto (Binance / Bybit / BEP20)
                </label>
                <textarea
                  rows={2}
                  value={settingsForm.cryptoInstructions}
                  onChange={(e) => {
                    setSettingsDirty(true);
                    setSettingsForm({ ...settingsForm, cryptoInstructions: e.target.value });
                  }}
                  className="w-full p-3 rounded-xl border border-slate-200 bg-white text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Message affiché sur le délai de validation &amp; livraison
              </label>
              <textarea
                rows={2}
                value={settingsForm.deliveryDelayNote}
                onChange={(e) => {
                  setSettingsDirty(true);
                  setSettingsForm({ ...settingsForm, deliveryDelayNote: e.target.value });
                }}
                className="w-full p-3 rounded-xl border border-slate-200 bg-white text-sm"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-[#009E49] hover:bg-[#007D3A] text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Enregistrer les codes &amp; paramètres
            </button>
          </form>
        )}
      </div>

      {/* Deliver Product Modal */}
      {deliveringOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleDeliverSubmit}
            className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 my-auto max-h-[90dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[#14202C]">
                Livrer la commande #{deliveringOrder.orderCode}
              </h3>
              <button
                type="button"
                onClick={() => setDeliveringOrder(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Le produit saisi ci-dessous sera affiché immédiatement dans le compte de{' '}
              <strong>{deliveringOrder.customerName}</strong>, accompagné d’une notification en temps réel
              {gmailSenderEmail ? (
                <>
                  {' '}et envoyé par e-mail via <strong>{gmailSenderEmail}</strong> à{' '}
                  <strong>{deliveringOrder.customerEmail}</strong>.
                </>
              ) : (
                <>
                  {' '}(e-mail vers <strong>{deliveringOrder.customerEmail}</strong> envoyé seulement si Gmail, Resend ou SMTP est connecté).
                </>
              )}
            </p>
            {!gmailSenderEmail && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
                <span>Gmail non connecté pour cette session.</span>
                <button
                  type="button"
                  onClick={() => void connectGmailSender()}
                  className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 font-bold text-[#14202C] hover:bg-amber-100/50 cursor-pointer"
                >
                  Connecter Gmail
                </button>
              </div>
            )}
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#14202C]">
                Code digital / identifiants / confirmation de livraison *
              </label>
              <textarea
                rows={4}
                required
                value={deliveredContent}
                onChange={(e) => setDeliveredContent(e.target.value)}
                placeholder="Collez ici l’e-mail & mot de passe, le lien d’invitation, les identifiants TV & VOD ou la confirmation de service..."
                className="w-full p-3 rounded-xl border border-slate-200 font-mono text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#14202C]">
                Note / instructions d’activation (optionnel)
              </label>
              <textarea
                rows={2}
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder="Ex: Merci pour votre commande ! Ne modifiez pas le mot de passe du compte."
                className="w-full p-3 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <button
                type="button"
                onClick={() => setDeliveringOrder(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={busyId === deliveringOrder.id}
                className="px-5 py-2.5 rounded-xl bg-[#009E49] hover:bg-[#007D3A] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {busyId === deliveringOrder.id ? 'Livraison...' : 'Livrer & notifier le client'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Reject Order Modal */}
      {rejectingOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleRejectSubmit}
            className="bg-white rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-4 my-auto max-h-[90dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[#14202C]">
                Rejeter #{rejectingOrder.orderCode}
              </h3>
              <button
                type="button"
                onClick={() => setRejectingOrder(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#14202C]">Motif envoyé au client</label>
              <textarea
                rows={3}
                required
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Ex: Référence de transaction introuvable ou montant incomplet."
                className="w-full p-3 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setRejectingOrder(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={busyId === rejectingOrder.id}
                className="px-5 py-2.5 rounded-xl bg-[#E31B23] hover:bg-[#B91C1C] text-white text-xs font-bold cursor-pointer"
              >
                Confirmer le rejet
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
};
