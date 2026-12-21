import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  Globe,
  Lock,
  MessageSquare,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  COUNTRY_AVAILABLE_MOBILE_METHODS,
  COUNTRY_FLAGS,
  DEFAULT_COUNTRY_PAYMENTS,
  PAYMENT_METHOD_LABELS,
  SUPPORTED_COUNTRIES,
  type OrderRecord,
  type PaymentMethod,
  type SupportedCountry,
} from '../types/senpremium';
import { calculateCartTotals, isCryptoPaymentMethod, validateCheckoutInput } from '../utils/storeLogic';
import { BrandLogoMark, PAYMENT_LOGO_IMAGES } from './BrandArtwork';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    formatMoney,
    submitOrder,
    user,
    signInWithGoogle,
    storeSettings,
    navigate,
    setChatOpen,
    showToast,
  } = useStore();

  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [country, setCountry] = useState<SupportedCountry>(user?.country ?? 'Burkina Faso');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('orange_money_bf');
  const [paymentReference, setPaymentReference] = useState('');
  const [errors, setErrors] = useState<{
    email?: string;
    phone?: string;
    paymentReference?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (user) {
      setEmail((prev) => prev || user.email);
      if (user.phone) setPhone((prev) => prev || user.phone || '');
      if (user.country) setCountry(user.country);
    }
  }, [user]);

  useEffect(() => {
    if (isCryptoPaymentMethod(paymentMethod)) return;
    const allowed = COUNTRY_AVAILABLE_MOBILE_METHODS[country];
    if (!allowed.includes(paymentMethod)) {
      setPaymentMethod(allowed[0]);
    }
  }, [country, paymentMethod]);

  const totals = useMemo(() => calculateCartTotals(cart, appliedPromo), [cart, appliedPromo]);

  if (!isCartOpen) return null;

  const isCrypto = isCryptoPaymentMethod(paymentMethod);

  const countryConfig =
    storeSettings.countryPayments?.[country] ?? DEFAULT_COUNTRY_PAYMENTS[country];
  const allowedMobileMethods = COUNTRY_AVAILABLE_MOBILE_METHODS[country];
  const isBurkina = country === 'Burkina Faso';
  const countryTag = `${COUNTRY_FLAGS[country]} ${country}`;

  const splitUssdInstruction = (raw: string) => {
    const trimmed = raw.trim();
    const match = trimmed.match(/([*#][0-9*]+#)/);
    if (!match) return { code: trimmed, note: '', copyValue: trimmed };
    const dialCode = match[1];
    const remainder = trimmed
      .replace(dialCode, '')
      .replace(/^\s*[—–\-:.,]+\s*/, '')
      .trim();
    return { code: dialCode, note: remainder, copyValue: dialCode };
  };

  const activePaymentInstructions = (() => {
    if (paymentMethod === 'orange_money_bf') {
      const hasCustom = Boolean(
        countryConfig?.orangeMoneyNumber?.trim() || countryConfig?.orangeMoneyCode?.trim()
      );
      const number =
        (countryConfig?.orangeMoneyNumber?.trim() || '') || storeSettings.orangeMoneyNumber;
      const rawCode =
        (countryConfig?.orangeMoneyCode?.trim() || '') || storeSettings.orangeMoneyCode;
      const parsed = splitUssdInstruction(rawCode);
      return {
        label: `Orange Money · ${countryTag}`,
        accent: 'border-orange-300 bg-orange-50/70',
        badge: 'bg-orange-500 text-white',
        beneficiaryLabel:
          isBurkina || hasCustom
            ? 'Numéro bénéficiaire'
            : `Numéro Burkina Faso (transfert depuis ${country})`,
        number,
        code: parsed.code,
        copyValue: parsed.copyValue || number,
        copyToast: parsed.copyValue.includes('#')
          ? `Code ${parsed.copyValue} copié !`
          : 'Instructions Orange Money copiées !',
        extraNote:
          parsed.note ||
          (!isBurkina && !hasCustom
            ? `Code USSD spécifique pour ${country} non encore configuré : effectuez un transfert vers le Burkina Faso ou choisissez un paiement crypto (Binance Pay / Bybit Pay / USDT BEP20).`
            : ''),
      };
    }
    if (paymentMethod === 'moov_money_bf') {
      const hasCustom = Boolean(
        countryConfig?.moovMoneyNumber?.trim() || countryConfig?.moovMoneyCode?.trim()
      );
      const number =
        (countryConfig?.moovMoneyNumber?.trim() || '') || storeSettings.moovMoneyNumber;
      const rawCode =
        (countryConfig?.moovMoneyCode?.trim() || '') || storeSettings.moovMoneyCode;
      const parsed = splitUssdInstruction(rawCode);
      return {
        label: `Moov Money · ${countryTag}`,
        accent: 'border-sky-300 bg-sky-50/70',
        badge: 'bg-sky-600 text-white',
        beneficiaryLabel:
          isBurkina || hasCustom
            ? 'Numéro bénéficiaire'
            : `Numéro Burkina Faso (transfert depuis ${country})`,
        number,
        code: parsed.code,
        copyValue: parsed.copyValue || number,
        copyToast: parsed.copyValue.includes('#')
          ? `Code ${parsed.copyValue} copié !`
          : 'Instructions Moov Money copiées !',
        extraNote:
          parsed.note ||
          (!isBurkina && !hasCustom
            ? `Code USSD spécifique pour ${country} non encore configuré : effectuez un transfert vers le Burkina Faso ou choisissez un paiement crypto (Binance Pay / Bybit Pay / USDT BEP20).`
            : ''),
      };
    }
    if (paymentMethod === 'binance_pay') {
      return {
        label: 'Binance Pay',
        accent: 'border-amber-300 bg-amber-50/80',
        badge: 'bg-[#F0B90B] text-[#14202C]',
        beneficiaryLabel: 'ID Binance Pay',
        number: storeSettings.binancePayId,
        code: storeSettings.binancePayId,
        copyValue: storeSettings.binancePayId,
        copyToast: 'ID Binance Pay copié !',
        extraNote: storeSettings.cryptoInstructions,
      };
    }
    if (paymentMethod === 'bybit_pay') {
      return {
        label: 'Bybit Pay',
        accent: 'border-slate-300 bg-slate-100/80',
        badge: 'bg-[#14202C] text-[#F7A600]',
        beneficiaryLabel: 'UID Bybit Pay',
        number: storeSettings.bybitUid,
        code: storeSettings.bybitUid,
        copyValue: storeSettings.bybitUid,
        copyToast: 'UID Bybit copié !',
        extraNote: storeSettings.cryptoInstructions,
      };
    }
    if (paymentMethod === 'usdt_bep20') {
      return {
        label: 'USDT · BEP20',
        accent: 'border-emerald-300 bg-emerald-50/80',
        badge: 'bg-[#009E49] text-white',
        beneficiaryLabel: 'Réseau',
        number: 'BEP20 (BNB Smart Chain) uniquement',
        code: storeSettings.usdtBep20Address,
        copyValue: storeSettings.usdtBep20Address,
        copyToast: 'Adresse USDT BEP20 copiée !',
        extraNote: storeSettings.cryptoInstructions,
      };
    }
    const hasCustomWave = Boolean(
      countryConfig?.waveNumber?.trim() || countryConfig?.waveInstructions?.trim()
    );
    const waveNumber =
      (countryConfig?.waveNumber?.trim() || '') || storeSettings.waveNumber;
    const waveInstructions =
      (countryConfig?.waveInstructions?.trim() || '') || storeSettings.waveInstructions;
    return {
      label: `Wave · ${countryTag}`,
      accent: 'border-cyan-300 bg-cyan-50/70',
      badge: 'bg-cyan-600 text-white',
      beneficiaryLabel:
        isBurkina || hasCustomWave
          ? 'Numéro bénéficiaire'
          : `Numéro Burkina Faso (transfert depuis ${country})`,
      number: waveNumber,
      code: waveInstructions,
      copyValue: waveNumber,
      copyToast: 'Numéro Wave copié !',
      extraNote:
        !isBurkina && !hasCustomWave
          ? `Instructions Wave spécifiques pour ${country} non encore configurées : envoyez vers le numéro Burkina Faso ci-dessus ou choisissez un paiement crypto.`
          : '',
    };
  })();

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const check = calculateCartTotals(cart, promoInput);
    if (check.promoValid) {
      setAppliedPromo(promoInput.trim().toUpperCase());
      showToast(`Code promo appliqué (-${check.discountPercent}%) !`);
    } else {
      showToast('Code promo invalide. Essayez DWB5.');
    }
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const validation = validateCheckoutInput({
      email,
      phone,
      paymentReference,
      country,
      paymentMethod,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const order = await submitOrder({
        email: email.trim(),
        phone: phone.trim(),
        country,
        paymentMethod,
        paymentReference: paymentReference.trim(),
        totalFcfa: totals.totalFcfa,
      });
      setCompletedOrder(order);
      setPaymentReference('');
      setStep('success');
    } catch {
      showToast('Impossible d’enregistrer la commande. Vérifiez votre connexion.');
    } finally {
      setSubmitting(false);
    }
  };

  const closeDrawer = () => {
    setCartOpen(false);
    if (step === 'success') {
      setStep('cart');
      setCompletedOrder(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Panier et paiement Digital World BF"
    >
      <div className="fixed inset-0 bg-black/50 backdrop-blur-[1px]" onClick={closeDrawer} />

      <div className="relative z-10 w-full max-w-md bg-white h-[100dvh] max-h-[100dvh] flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#009E49]" />
            <h2 className="font-display font-bold text-base text-[#14202C]">
              {step === 'cart' && `Mon panier (${totals.itemCount})`}
              {step === 'checkout' && 'Paiement Mobile Money'}
              {step === 'success' && 'Commande enregistrée'}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Fermer le panier"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {step === 'success' && completedOrder ? (
            <div className="space-y-5">
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-5 text-center space-y-2.5">
                <Clock className="w-10 h-10 text-amber-600 mx-auto" />
                <h3 className="font-display font-bold text-base text-amber-950">
                  Commande #{completedOrder.orderCode} en attente de validation
                </h3>
                <p className="text-xs text-amber-900 leading-relaxed">
                  Votre paiement ({PAYMENT_METHOD_LABELS[completedOrder.paymentMethod]} · réf.{' '}
                  <strong>{completedOrder.paymentReference}</strong>) est en cours de vérification.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/70">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Prochaines étapes
                </p>
                <ol className="space-y-2.5 text-xs text-slate-700">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#009E49] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                      1
                    </span>
                    <span>Vérification de votre paiement par l’administrateur Digital World BF.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#F5B700] text-[#14202C] text-[10px] font-bold flex items-center justify-center shrink-0">
                      2
                    </span>
                    <span>Vous recevez une notification en temps réel sur le site dès validation.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#14202C] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                      3
                    </span>
                    <span>
                      Votre produit est livré simultanément sur votre compte et par e-mail à{' '}
                      <strong>{completedOrder.customerEmail}</strong>.
                    </span>
                  </li>
                </ol>
              </div>

              {completedOrder.items.some((i) => i.productId === 'telegram-compte-personnel') && (
                <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-2.5">
                  <p className="text-xs font-bold text-sky-950">
                    Création / Récupération de compte Telegram personnel
                  </p>
                  <p className="text-xs text-sky-900 leading-relaxed">
                    Après paiement, continuez la discussion dans le chat d’assistance pour que notre équipe vous guide étape par étape avec votre propre numéro réel (aucun numéro virtuel).
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      closeDrawer();
                      setChatOpen(true);
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#0088CC] hover:bg-[#0070A8] text-white font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Continuer la discussion dans le chat
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  navigate('/account');
                }}
                className="w-full py-3 rounded-xl bg-[#009E49] hover:bg-[#007D3A] text-white font-bold text-sm transition-colors cursor-pointer"
              >
                Suivre ma commande dans Mon compte
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center text-[#009E49]">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display font-bold text-base text-[#14202C]">
                  Votre panier est vide
                </h3>
                <p className="text-sm text-slate-500 max-w-xs">
                  Explorez nos produits digitaux, abonnements TV &amp; VOD, streaming, logiciels et services en ligne.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/produits');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#E31B23] hover:bg-[#B91C1C] text-white font-bold text-sm transition-colors cursor-pointer"
              >
                Découvrir nos produits
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-4">
              {cart.map((item) => (
                <div
                  key={item.cartKey}
                  className="flex items-start gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/70"
                >
                  <div className="w-12 h-12 rounded-lg bg-white border border-slate-100 flex items-center justify-center shrink-0">
                    <BrandLogoMark brand={item.brand} size={32} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-[#14202C] leading-snug">{item.title}</h4>
                    {item.variantLabel && (
                      <p className="text-xs text-slate-500">{item.variantLabel}</p>
                    )}
                    {item.region && <p className="text-xs text-slate-500">Région : {item.region}</p>}
                    {item.playerId && (
                      <p className="text-xs text-slate-500">ID Joueur : {item.playerId}</p>
                    )}
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center border border-slate-200 rounded-lg bg-white">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cartKey, -1)}
                          aria-label={`Diminuer la quantité de ${item.title}`}
                          className="p-1.5 text-slate-600 hover:text-[#14202C] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-bold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.cartKey, 1)}
                          aria-label={`Augmenter la quantité de ${item.title}`}
                          className="p-1.5 text-slate-600 hover:text-[#14202C] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-extrabold text-[#14202C] tabular-nums">
                        {formatMoney(item.unitPriceFcfa * item.quantity)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.cartKey)}
                    aria-label={`Supprimer ${item.title}`}
                    className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}

              {/* Promo Code */}
              <form onSubmit={handleApplyPromo} className="pt-2 flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Code promo (ex: DWB5)"
                  aria-label="Code promo"
                  className="flex-1 min-w-0 h-10 px-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#009E49]"
                />
                <button
                  type="submit"
                  className="px-4 h-10 rounded-xl border border-[#009E49] text-[#009E49] font-bold text-xs hover:bg-emerald-50 transition-colors cursor-pointer"
                >
                  Appliquer
                </button>
              </form>
            </div>
          ) : !user ? (
            /* Require account before checkout */
            <div className="py-10 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-[#009E49] mx-auto flex items-center justify-center">
                <UserCheck className="w-7 h-7" />
              </div>
              <h3 className="font-display font-bold text-lg text-[#14202C]">
                Créez un compte pour commander
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed max-w-xs mx-auto">
                Un compte est nécessaire pour suivre la validation de votre paiement, recevoir vos
                notifications et accéder à vos produits livrés.
              </p>
              <button
                type="button"
                onClick={async () => {
                  await signInWithGoogle();
                }}
                className="w-full h-12 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 shadow-sm flex items-center justify-center gap-3 text-sm font-bold text-[#14202C] cursor-pointer"
              >
                <span className="font-extrabold text-base text-[#4285F4]">G</span>
                <span>Continuer avec Google</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/signin');
                }}
                className="text-xs font-bold text-[#009E49] hover:underline cursor-pointer"
              >
                Aller à la page de connexion
              </button>
            </div>
          ) : (
            /* Checkout Form */
            <form id="checkout-form" onSubmit={handleConfirmOrder} className="space-y-4">
              {/* Country Selector */}
              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-country"
                  className="text-xs font-bold text-[#14202C] flex items-center gap-1.5"
                >
                  <Globe className="w-3.5 h-3.5 text-[#009E49]" />
                  Votre pays *
                </label>
                <select
                  id="checkout-country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value as SupportedCountry)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-white text-sm font-medium focus:outline-none focus:border-[#009E49]"
                >
                  {SUPPORTED_COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {COUNTRY_FLAGS[c]} {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Payment Method Selector */}
              <div className="space-y-2">
                <span className="block text-xs font-bold text-[#14202C]">
                  Moyen de paiement *
                </span>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    {
                      id: 'orange_money_bf' as PaymentMethod,
                      label: `Orange Money · ${country}`,
                      sub: isBurkina
                        ? 'Transfert national / code USSD'
                        : `Vers Orange Burkina (${country})`,
                      dot: 'bg-orange-500',
                      logo: PAYMENT_LOGO_IMAGES.orange_money_bf as string | undefined,
                      logoBg: '#EAEAEA',
                    },
                    {
                      id: 'moov_money_bf' as PaymentMethod,
                      label: `Moov Money · ${country}`,
                      sub: isBurkina
                        ? 'Transfert national / code USSD'
                        : country === 'Bénin' || country === 'Togo'
                        ? `Moov Money uniquement (${country})`
                        : `Code USSD selon pays (${country})`,
                      dot: 'bg-sky-600',
                      logo: PAYMENT_LOGO_IMAGES.moov_money_bf,
                      logoBg: '#FFFFFF',
                    },
                    {
                      id: 'wave_bf' as PaymentMethod,
                      label: `Wave · ${country}`,
                      sub: isBurkina ? 'Transfert direct Wave BF' : `Transfert Wave (${country})`,
                      dot: 'bg-cyan-500',
                      logo: PAYMENT_LOGO_IMAGES.wave_bf,
                      logoBg: '#1DC3FF',
                    },
                    {
                      id: 'binance_pay' as PaymentMethod,
                      label: 'Binance Pay',
                      sub: 'Demandez le prix en crypto avant paiement',
                      dot: 'bg-[#F0B90B]',
                      logo: PAYMENT_LOGO_IMAGES.binance_pay,
                      logoBg: '#181A20',
                    },
                    {
                      id: 'bybit_pay' as PaymentMethod,
                      label: 'Bybit Pay',
                      sub: 'Demandez le prix en crypto avant paiement',
                      dot: 'bg-[#14202C]',
                      logo: PAYMENT_LOGO_IMAGES.bybit_pay,
                      logoBg: '#17181E',
                    },
                    {
                      id: 'usdt_bep20' as PaymentMethod,
                      label: 'USDT (BEP20)',
                      sub: 'Prix en crypto sur demande · Réseau BEP20',
                      dot: 'bg-[#26A17B]',
                      logo: PAYMENT_LOGO_IMAGES.usdt_bep20,
                      logoBg: '#FFFFFF',
                    },
                  ]
                    .filter(
                      (pm) =>
                        isCryptoPaymentMethod(pm.id) || allowedMobileMethods.includes(pm.id)
                    )
                    .map((pm) => {
                    const active = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`p-3 rounded-xl border text-left transition-colors cursor-pointer flex items-center gap-3 ${
                          active
                            ? 'border-[#009E49] bg-emerald-50/70 ring-1 ring-[#009E49]'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        {pm.logo ? (
                          <span
                            className={`rounded-lg overflow-hidden shrink-0 flex items-center justify-center border border-black/5 ${
                              pm.id === 'orange_money_bf'
                                ? 'w-12 h-8 px-1'
                                : pm.id === 'usdt_bep20'
                                ? 'w-8 h-8 rounded-full'
                                : 'w-8 h-8'
                            }`}
                            style={{ backgroundColor: pm.logoBg }}
                          >
                            <img
                              src={pm.logo}
                              alt={pm.label}
                              className={`w-full h-full ${pm.id === 'wave_bf' ? 'object-cover' : 'object-contain'}`}
                            />
                          </span>
                        ) : (
                          <span className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/80 flex items-center justify-center shrink-0">
                            <span className={`w-3.5 h-3.5 rounded-full ${pm.dot}`} />
                          </span>
                        )}
                        <div className="flex-1 min-w-0">
                          <span className="text-xs font-bold text-[#14202C] block">{pm.label}</span>
                          <span className="text-[11px] text-slate-500">{pm.sub}</span>
                        </div>
                        {active && <CheckCircle2 className="w-4 h-4 text-[#009E49] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic USSD Code / Payment Instructions Card */}
              <div className={`rounded-xl border p-3.5 space-y-2 ${activePaymentInstructions.accent}`}>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span
                      className={`overflow-hidden shrink-0 flex items-center justify-center border border-black/10 ${
                        paymentMethod === 'orange_money_bf'
                          ? 'h-6 w-auto rounded-md bg-[#EAEAEA] px-1'
                          : paymentMethod === 'usdt_bep20'
                          ? 'w-6 h-6 rounded-full bg-white'
                          : paymentMethod === 'moov_money_bf'
                          ? 'w-6 h-6 rounded-md bg-white'
                          : paymentMethod === 'wave_bf'
                          ? 'w-6 h-6 rounded-md bg-[#1DC3FF]'
                          : 'w-6 h-6 rounded-md bg-[#181A20]'
                      }`}
                    >
                      <img
                        src={PAYMENT_LOGO_IMAGES[paymentMethod]}
                        alt={activePaymentInstructions.label}
                        className={
                          paymentMethod === 'orange_money_bf'
                            ? 'h-full w-auto object-contain'
                            : `w-full h-full ${paymentMethod === 'wave_bf' ? 'object-cover' : 'object-contain'}`
                        }
                      />
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${activePaymentInstructions.badge}`}
                    >
                      {activePaymentInstructions.label}
                    </span>
                  </div>
                  <span className="text-xs font-extrabold text-[#14202C] tabular-nums">
                    {isCrypto
                      ? 'Montant : Sur demande'
                      : `Montant : ${formatMoney(totals.totalFcfa)}`}
                  </span>
                </div>
                {isCrypto && (
                  <div className="rounded-lg bg-amber-100/90 border border-amber-300 px-3 py-2 text-[11px] font-semibold text-amber-950 leading-relaxed space-y-1.5">
                    <p>
                      Avant tout paiement en crypto, veuillez nous demander le prix exact en crypto : nous vous le communiquerons avant votre transfert.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setCartOpen(false);
                        setChatOpen(true);
                      }}
                      className="inline-flex items-center gap-1 font-bold text-[#007D3A] hover:underline cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Demander le prix dans le chat
                    </button>
                  </div>
                )}
                <div className="flex items-center justify-between gap-2 bg-white rounded-lg px-3 py-2 border border-slate-200/80">
                  <code className="text-xs font-mono font-bold text-[#14202C] break-all">
                    {activePaymentInstructions.code}
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(activePaymentInstructions.copyValue);
                      showToast(activePaymentInstructions.copyToast);
                    }}
                    className="text-[11px] font-bold text-[#009E49] hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    Copier
                  </button>
                </div>
                <p className="text-[11px] text-slate-700">
                  {activePaymentInstructions.beneficiaryLabel} : <strong>{activePaymentInstructions.number}</strong>
                </p>
                {activePaymentInstructions.extraNote && (
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {activePaymentInstructions.extraNote}
                  </p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label htmlFor="checkout-email" className="block text-xs font-bold text-[#14202C]">
                  Adresse e-mail de livraison *
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemple@gmail.com"
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#009E49]"
                />
                {errors.email && <p className="text-xs text-rose-600">{errors.email}</p>}
              </div>

              {/* Sender Phone */}
              <div className="space-y-1">
                <label htmlFor="checkout-phone" className="text-xs font-bold text-[#14202C] flex items-center gap-1">
                  <Smartphone className="w-3.5 h-3.5 text-[#009E49]" />
                  {isCrypto ? 'Numéro de contact / WhatsApp *' : 'Numéro Mobile Money expéditeur *'}
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ex: +226 XX XX XX XX"
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#009E49]"
                />
                {errors.phone && <p className="text-xs text-rose-600">{errors.phone}</p>}
              </div>

              {/* Transaction Reference */}
              <div className="space-y-1">
                <label htmlFor="checkout-ref" className="block text-xs font-bold text-[#14202C]">
                  {isCrypto
                    ? 'ID de transaction / TXID / Order ID Binance ou Bybit *'
                    : 'Référence / ID de transaction (SMS reçu) *'}
                </label>
                <input
                  id="checkout-ref"
                  type="text"
                  required
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder={isCrypto ? 'Ex: TXID BEP20 ou Order ID' : 'Ex: CI261220.1234.A12345'}
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#009E49]"
                />
                {errors.paymentReference && (
                  <p className="text-xs text-rose-600">{errors.paymentReference}</p>
                )}
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-[11px] text-slate-600 leading-relaxed">
                {storeSettings.deliveryDelayNote}
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && step !== 'success' && (
          <div className="p-4 sm:p-5 border-t border-slate-100 bg-slate-50/60 space-y-3">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Sous-total</span>
                <span className="tabular-nums font-medium">{formatMoney(totals.subtotalFcfa)}</span>
              </div>
              {totals.discountFcfa > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Réduction ({appliedPromo})</span>
                  <span className="tabular-nums">−{formatMoney(totals.discountFcfa)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-display font-extrabold text-[#14202C] pt-1 border-t border-slate-200/70">
                <span>Total</span>
                <span className="tabular-nums">{formatMoney(totals.totalFcfa)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 rounded-xl bg-[#E31B23] hover:bg-[#B91C1C] text-white font-bold text-sm transition-colors shadow-sm cursor-pointer"
              >
                Passer au paiement
              </button>
            ) : !user ? (
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="w-full py-3 rounded-xl border border-slate-200 bg-white text-xs font-bold text-[#14202C] hover:bg-slate-50 cursor-pointer"
              >
                Retour au panier
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-[#14202C] hover:bg-slate-50 cursor-pointer"
                >
                  Retour
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="flex-1 py-3 sm:py-3.5 px-3 rounded-xl bg-[#009E49] hover:bg-[#007D3A] disabled:opacity-60 text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 sm:gap-2 transition-colors shadow-sm cursor-pointer text-center leading-tight"
                >
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>{submitting ? 'Envoi...' : 'J’ai payé — Valider'}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
