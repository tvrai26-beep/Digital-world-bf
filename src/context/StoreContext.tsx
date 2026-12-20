import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  CUSTOMER_REVIEWS,
  INITIAL_MARKETPLACE_OFFERS,
  PRODUCTS,
} from '../data/catalog';
import { DEFAULT_KB_ARTICLES } from '../data/defaultKb';
import { isValidSupportImageDataUrl } from '../utils/imageCompress';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  DEFAULT_STORE_SETTINGS,
  PAYMENT_METHOD_LABELS,
  type AppNotification,
  type CartItem,
  type CurrencyCode,
  type EmailStatus,
  type KbArticle,
  type KbCategory,
  type LanguageCode,
  type MarketplaceOffer,
  type OrderRecord,
  type OrderStatus,
  type PaymentMethod,
  type Review,
  type StoreSettings,
  type SupportedCountry,
  type SupportMessage,
  type SupportQuestion,
  type UserProfile,
} from '../types/senpremium';
import {
  formatPrice,
  generateOrderCode,
  getSupportThreadMessages,
  sanitizeSupportReply,
} from '../utils/storeLogic';

interface StoreContextValue {
  route: string;
  navigate: (path: string) => void;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  language: LanguageCode;
  setLanguage: (l: LanguageCode) => void;
  formatMoney: (amountFcfa: number) => string;
  cart: CartItem[];
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isChatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'cartKey'>, openDrawer?: boolean) => void;
  updateCartQty: (cartKey: string, delta: number) => void;
  removeFromCart: (cartKey: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  authReady: boolean;
  user: UserProfile | null;
  signInWithGoogle: () => Promise<UserProfile | null>;
  signOut: () => Promise<void>;
  updateUserProfile: (patch: { name: string; phone?: string; country?: SupportedCountry }) => Promise<void>;
  orders: OrderRecord[];
  submitOrder: (params: {
    email: string;
    phone: string;
    country: SupportedCountry;
    paymentMethod: PaymentMethod;
    paymentReference: string;
    totalFcfa: number;
  }) => Promise<OrderRecord>;
  validateOrderPayment: (order: OrderRecord) => Promise<void>;
  markOrderProcessing: (order: OrderRecord) => Promise<void>;
  deliverOrder: (params: {
    order: OrderRecord;
    deliveredContent: string;
    adminNote?: string;
  }) => Promise<{ emailSent: boolean; emailReason?: string }>;
  rejectOrder: (order: OrderRecord, reason: string) => Promise<void>;
  notifications: AppNotification[];
  unreadCount: number;
  markNotificationRead: (notifId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  storeSettings: StoreSettings;
  saveStoreSettings: (settings: StoreSettings) => Promise<void>;
  kbArticles: KbArticle[];
  saveKbArticle: (input: {
    id?: string;
    category: KbCategory;
    title: string;
    keywords: string;
    answer: string;
    published: boolean;
  }) => Promise<void>;
  deleteKbArticle: (id: string) => Promise<void>;
  seedDefaultKb: () => Promise<void>;
  supportQuestions: SupportQuestion[];
  submitSupportQuestion: (questionText: string, imageDataUrl?: string) => Promise<void>;
  replySupportQuestion: (item: SupportQuestion, answerText: string, publishToKb?: boolean) => Promise<void>;
  clientReplySupportQuestion: (item: SupportQuestion, replyText: string, imageDataUrl?: string) => Promise<void>;
  marketplaceOffers: MarketplaceOffer[];
  addMarketplaceOffer: (
    offer: Omit<MarketplaceOffer, 'id' | 'hostRating' | 'verified' | 'isNew'>
  ) => void;
  joinMarketplaceOffer: (offerId: string) => void;
  reviews: Review[];
  addProductReview: (review: Omit<Review, 'id' | 'date' | 'avatarBg' | 'verified'>) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEYS = {
  cart: 'dwbf_cart_v1',
  wishlist: 'dwbf_wishlist_v1',
  currency: 'dwbf_currency_v1',
  language: 'dwbf_lang_v1',
  marketplace: 'dwbf_marketplace_v1',
  reviews: 'dwbf_reviews_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function toMs(val: unknown): number {
  if (!val) return Date.now();
  if (typeof val === 'number') return val;
  if (typeof val === 'object' && val !== null && 'toMillis' in val) {
    return (val as Timestamp).toMillis();
  }
  return Date.now();
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<string>(
    () => window.location.pathname + window.location.search || '/'
  );
  const [currency, setCurrency] = useState<CurrencyCode>(() =>
    loadJson(STORAGE_KEYS.currency, 'FCFA')
  );
  const [language, setLanguage] = useState<LanguageCode>(() =>
    loadJson(STORAGE_KEYS.language, 'FR')
  );
  const [cart, setCart] = useState<CartItem[]>(() => loadJson(STORAGE_KEYS.cart, []));
  const [isCartOpen, setCartOpen] = useState(false);
  const [isChatOpen, setChatOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>(() => loadJson(STORAGE_KEYS.wishlist, []));
  const [marketplaceOffers, setMarketplaceOffers] = useState<MarketplaceOffer[]>(() =>
    loadJson(STORAGE_KEYS.marketplace, INITIAL_MARKETPLACE_OFFERS)
  );
  const [reviews, setReviews] = useState<Review[]>(() =>
    loadJson(STORAGE_KEYS.reviews, CUSTOMER_REVIEWS)
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Firebase-backed state
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [kbArticles, setKbArticles] = useState<KbArticle[]>([]);
  const [supportQuestions, setSupportQuestions] = useState<SupportQuestion[]>([]);
  const seenNotifIdsRef = useRef<Set<string>>(new Set());
  const firstNotifLoadRef = useRef(true);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname + window.location.search || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
  }, [wishlist]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.currency, JSON.stringify(currency));
  }, [currency]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.language, JSON.stringify(language));
  }, [language]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.marketplace, JSON.stringify(marketplaceOffers));
  }, [marketplaceOffers]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews));
  }, [reviews]);

  // Auth listener & profile hydration
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (!fbUser) {
        setUser(null);
        setOrders([]);
        setNotifications([]);
        setSupportQuestions([]);
        firstNotifLoadRef.current = true;
        seenNotifIdsRef.current.clear();
        setAuthReady(true);
        return;
      }

      const isAdminEmail = fbUser.emailVerified && fbUser.email === ADMIN_EMAIL;
      let isAdmin = isAdminEmail;
      if (!isAdmin && fbUser.emailVerified) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', fbUser.uid));
          isAdmin = adminDoc.exists();
        } catch {
          isAdmin = false;
        }
      }

      const userRef = doc(db, 'users', fbUser.uid);
      try {
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          const d = snap.data();
          setUser({
            uid: fbUser.uid,
            name: String(d.name || fbUser.displayName || 'Client'),
            email: String(d.email || fbUser.email || ''),
            phone: d.phone ? String(d.phone) : undefined,
            country: (d.country as SupportedCountry | undefined) ?? 'Burkina Faso',
            referralCode: String(d.referralCode || `DWB-${fbUser.uid.slice(0, 5).toUpperCase()}`),
            isAdmin,
          });
        } else {
          const cleanName = (
            fbUser.displayName ||
            fbUser.email?.split('@')[0]?.replace(/[._-]/g, ' ') ||
            'Client'
          ).slice(0, 100);
          const referralCode = `DWB-${fbUser.uid.slice(0, 5).toUpperCase()}`;
          if (fbUser.emailVerified && fbUser.email) {
            await setDoc(userRef, {
              uid: fbUser.uid,
              name: cleanName,
              email: fbUser.email,
              country: 'Burkina Faso',
              referralCode,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
          setUser({
            uid: fbUser.uid,
            name: cleanName,
            email: fbUser.email || '',
            country: 'Burkina Faso',
            referralCode,
            isAdmin,
          });
        }
      } catch (err) {
        console.warn('Profil utilisateur inaccessible:', err);
        setUser({
          uid: fbUser.uid,
          name: fbUser.displayName || 'Client',
          email: fbUser.email || '',
          country: 'Burkina Faso',
          referralCode: `DWB-${fbUser.uid.slice(0, 5).toUpperCase()}`,
          isAdmin,
        });
      } finally {
        setAuthReady(true);
      }
    });
    return unsub;
  }, []);

  // Load public store settings
  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'settings', 'store'),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setStoreSettings({
            orangeMoneyCode: String(d.orangeMoneyCode || DEFAULT_STORE_SETTINGS.orangeMoneyCode),
            orangeMoneyNumber: String(d.orangeMoneyNumber || DEFAULT_STORE_SETTINGS.orangeMoneyNumber),
            moovMoneyCode: String(d.moovMoneyCode || DEFAULT_STORE_SETTINGS.moovMoneyCode),
            moovMoneyNumber: String(d.moovMoneyNumber || DEFAULT_STORE_SETTINGS.moovMoneyNumber),
            waveInstructions: String(d.waveInstructions || DEFAULT_STORE_SETTINGS.waveInstructions),
            waveNumber: String(d.waveNumber || DEFAULT_STORE_SETTINGS.waveNumber),
            binancePayId: String(d.binancePayId || DEFAULT_STORE_SETTINGS.binancePayId),
            bybitUid: String(d.bybitUid || DEFAULT_STORE_SETTINGS.bybitUid),
            usdtBep20Address: String(d.usdtBep20Address || DEFAULT_STORE_SETTINGS.usdtBep20Address),
            cryptoInstructions: String(d.cryptoInstructions || DEFAULT_STORE_SETTINGS.cryptoInstructions),
            deliveryDelayNote: String(d.deliveryDelayNote || DEFAULT_STORE_SETTINGS.deliveryDelayNote),
          });
        }
      },
      () => {
        // Keep defaults cleanly if not yet created by admin
      }
    );
    return unsub;
  }, []);

  // Load KB articles (admin sees all; visitors see published only)
  const isAdminUser = Boolean(user?.isAdmin);
  useEffect(() => {
    const q = isAdminUser
      ? query(collection(db, 'kb_articles'), limit(100))
      : query(collection(db, 'kb_articles'), where('published', '==', true), limit(100));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows: KbArticle[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            category: (d.category as KbCategory) || 'general',
            title: String(d.title || ''),
            keywords: String(d.keywords || ''),
            answer: String(d.answer || ''),
            published: Boolean(d.published),
            createdAtMs: toMs(d.createdAt),
            updatedAtMs: toMs(d.updatedAt),
          };
        });
        rows.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
        setKbArticles(rows);
      },
      (error) => {
        console.warn('KB articles listener:', error);
      }
    );
    return unsub;
  }, [isAdminUser]);

  // Live Orders listener (scoped by uid for customers, all orders for admin)
  const uid = firebaseUser?.uid;
  useEffect(() => {
    if (!authReady || !uid) return;
    const q = isAdminUser
      ? query(collection(db, 'orders'), limit(150))
      : query(collection(db, 'orders'), where('userId', '==', uid), limit(60));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows: OrderRecord[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            orderCode: String(d.orderCode || docSnap.id),
            userId: String(d.userId || ''),
            customerName: String(d.customerName || 'Client'),
            customerEmail: String(d.customerEmail || ''),
            customerPhone: String(d.customerPhone || ''),
            country: (d.country as SupportedCountry) || 'Burkina Faso',
            paymentMethod: (d.paymentMethod as PaymentMethod) || 'orange_money_bf',
            paymentReference: String(d.paymentReference || ''),
            totalFcfa: Number(d.totalFcfa || 0),
            currency: (d.currency as CurrencyCode) || 'FCFA',
            status: (d.status as OrderStatus) || 'en_attente',
            items: Array.isArray(d.items) ? d.items : [],
            deliveredContent: String(d.deliveredContent || ''),
            adminNote: String(d.adminNote || ''),
            emailStatus: (d.emailStatus as EmailStatus) || 'non_envoye',
            createdAtMs: toMs(d.createdAt),
            updatedAtMs: toMs(d.updatedAt),
          };
        });
        rows.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setOrders(rows);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );
    return unsub;
  }, [authReady, uid, isAdminUser]);

  // Live Notifications listener (strictly scoped to user's own uid)
  useEffect(() => {
    if (!authReady || !uid) return;
    const q = query(collection(db, 'notifications'), where('userId', '==', uid), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows: AppNotification[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          return {
            id: docSnap.id,
            userId: String(d.userId || ''),
            orderId: String(d.orderId || ''),
            title: String(d.title || ''),
            message: String(d.message || ''),
            type: (d.type as AppNotification['type']) || 'paiement',
            read: Boolean(d.read),
            createdAtMs: toMs(d.createdAt),
          };
        });
        rows.sort((a, b) => b.createdAtMs - a.createdAtMs);
        if (!firstNotifLoadRef.current) {
          const fresh = rows.find((n) => !n.read && !seenNotifIdsRef.current.has(n.id));
          if (fresh) {
            showToast(`${fresh.title} — ${fresh.message}`);
          }
        }
        firstNotifLoadRef.current = false;
        rows.forEach((n) => seenNotifIdsRef.current.add(n.id));
        setNotifications(rows);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'notifications');
      }
    );
    return unsub;
  }, [authReady, uid]);

  // Live Support Questions listener
  useEffect(() => {
    if (!authReady || !uid) return;
    const q = isAdminUser
      ? query(collection(db, 'support_questions'), limit(100))
      : query(collection(db, 'support_questions'), where('userId', '==', uid), limit(30));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows: SupportQuestion[] = snap.docs.map((docSnap) => {
          const d = docSnap.data();
          const rawMessages = Array.isArray(d.messages)
            ? d.messages
                .filter(
                  (m): m is Record<string, unknown> =>
                    typeof m === 'object' && m !== null
                )
                .map((m): SupportMessage | null => {
                  const sender = m.sender === 'admin' ? 'admin' : m.sender === 'client' ? 'client' : null;
                  const text = typeof m.text === 'string' ? m.text : '';
                  const createdAtMs = typeof m.createdAtMs === 'number' ? m.createdAtMs : 0;
                  const imageDataUrl = isValidSupportImageDataUrl(m.imageDataUrl) ? m.imageDataUrl : undefined;
                  if (!sender || !text) return null;
                  return imageDataUrl ? { sender, text, createdAtMs, imageDataUrl } : { sender, text, createdAtMs };
                })
                .filter((m): m is SupportMessage => m !== null)
            : undefined;
          return {
            id: docSnap.id,
            userId: String(d.userId || ''),
            customerName: String(d.customerName || 'Client'),
            customerEmail: String(d.customerEmail || ''),
            question: String(d.question || ''),
            answer: String(d.answer || ''),
            messages: rawMessages && rawMessages.length > 0 ? rawMessages : undefined,
            status: (d.status as SupportQuestion['status']) || 'ouvert',
            createdAtMs: toMs(d.createdAt),
            updatedAtMs: toMs(d.updatedAt),
          };
        });
        rows.sort((a, b) => b.updatedAtMs - a.updatedAtMs || b.createdAtMs - a.createdAtMs);
        setSupportQuestions(rows);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'support_questions');
      }
    );
    return unsub;
  }, [authReady, uid, isAdminUser]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const navigate = (path: string) => {
    if (path !== route) {
      window.history.pushState({}, '', path);
      setRoute(path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatMoney = (amountFcfa: number) => formatPrice(amountFcfa, currency);

  const addToCart = (item: Omit<CartItem, 'cartKey'>, openDrawer = false) => {
    const cartKey = `${item.productId}::${item.variantLabel ?? ''}::${item.region ?? ''}::${item.playerId ?? ''}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey);
      if (existing) {
        return prev.map((i) =>
          i.cartKey === cartKey ? { ...i, quantity: i.quantity + item.quantity } : i
        );
      }
      return [...prev, { ...item, cartKey }];
    });
    if (openDrawer) {
      setCartOpen(true);
    } else {
      showToast(`Ajouté au panier : ${item.title}`);
    }
  };

  const updateCartQty = (cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      showToast(exists ? 'Retiré des favoris' : 'Ajouté aux favoris');
      return next;
    });
  };

  const signInWithGoogle = async (): Promise<UserProfile | null> => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const fbUser = cred.user;
      const isAdmin = Boolean(fbUser.emailVerified && fbUser.email === ADMIN_EMAIL);
      showToast(`Bienvenue, ${fbUser.displayName || fbUser.email} !`);
      return {
        uid: fbUser.uid,
        name: fbUser.displayName || 'Client',
        email: fbUser.email || '',
        country: 'Burkina Faso',
        referralCode: `DWB-${fbUser.uid.slice(0, 5).toUpperCase()}`,
        isAdmin,
      };
    } catch (err) {
      console.error('Google Sign-In error:', err);
      showToast('Connexion annulée ou impossible.');
      return null;
    }
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    showToast('Vous êtes déconnecté.');
  };

  const updateUserProfile = async (patch: {
    name: string;
    phone?: string;
    country?: SupportedCountry;
  }) => {
    if (!firebaseUser || !user) return;
    const cleanName = patch.name.trim().slice(0, 100);
    const cleanPhone = (patch.phone ?? '').trim().slice(0, 30);
    const country = patch.country ?? user.country ?? 'Burkina Faso';
    try {
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        name: cleanName,
        phone: cleanPhone,
        country,
        updatedAt: serverTimestamp(),
      });
      setUser({ ...user, name: cleanName, phone: cleanPhone, country });
      showToast('Profil mis à jour.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${firebaseUser.uid}`);
    }
  };

  const submitOrder = async (params: {
    email: string;
    phone: string;
    country: SupportedCountry;
    paymentMethod: PaymentMethod;
    paymentReference: string;
    totalFcfa: number;
  }): Promise<OrderRecord> => {
    if (!firebaseUser || !user) {
      throw new Error('Connexion requise pour commander.');
    }
    const orderCode = generateOrderCode();
    const cleanItems = cart.slice(0, 20).map((item) => ({
      productId: item.productId,
      title: item.title,
      ...(item.variantLabel ? { variantLabel: item.variantLabel } : {}),
      ...(item.region ? { region: item.region } : {}),
      ...(item.playerId ? { playerId: item.playerId } : {}),
      quantity: item.quantity,
      unitPriceFcfa: item.unitPriceFcfa,
    }));

    const payload = {
      orderCode,
      userId: firebaseUser.uid,
      customerName: user.name.slice(0, 100),
      customerEmail: params.email.trim().slice(0, 180),
      customerPhone: params.phone.trim().slice(0, 30),
      country: params.country,
      paymentMethod: params.paymentMethod,
      paymentReference: params.paymentReference.trim().slice(0, 100),
      totalFcfa: Math.round(params.totalFcfa),
      currency,
      status: 'en_attente' as OrderStatus,
      items: cleanItems,
      deliveredContent: '',
      adminNote: '',
      emailStatus: 'non_envoye' as EmailStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const ref = await addDoc(collection(db, 'orders'), payload);
      setCart([]);
      showToast(`Commande #${orderCode} enregistrée ! En attente de validation.`);
      return {
        id: ref.id,
        orderCode,
        userId: firebaseUser.uid,
        customerName: payload.customerName,
        customerEmail: payload.customerEmail,
        customerPhone: payload.customerPhone,
        country: payload.country,
        paymentMethod: payload.paymentMethod,
        paymentReference: payload.paymentReference,
        totalFcfa: payload.totalFcfa,
        currency: payload.currency,
        status: 'en_attente',
        items: cleanItems,
        deliveredContent: '',
        adminNote: '',
        emailStatus: 'non_envoye',
        createdAtMs: Date.now(),
        updatedAtMs: Date.now(),
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'orders');
    }
  };

  const pushNotification = async (input: {
    userId: string;
    orderId: string;
    title: string;
    message: string;
    type: AppNotification['type'];
  }) => {
    try {
      await addDoc(collection(db, 'notifications'), {
        userId: input.userId,
        orderId: input.orderId.slice(0, 128),
        title: input.title.slice(0, 160),
        message: input.message.slice(0, 1000),
        type: input.type,
        read: false,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'notifications');
    }
  };

  const validateOrderPayment = async (order: OrderRecord) => {
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        status: 'paiement_valide',
        updatedAt: serverTimestamp(),
      });
      await pushNotification({
        userId: order.userId,
        orderId: order.id,
        title: `Paiement validé — #${order.orderCode}`,
        message: `Votre paiement ${PAYMENT_METHOD_LABELS[order.paymentMethod]} a été confirmé. Votre commande est en cours de préparation.`,
        type: 'paiement',
      });
      showToast(`Paiement validé pour #${order.orderCode}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  const markOrderProcessing = async (order: OrderRecord) => {
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        status: 'en_traitement',
        updatedAt: serverTimestamp(),
      });
      await pushNotification({
        userId: order.userId,
        orderId: order.id,
        title: `Commande en traitement — #${order.orderCode}`,
        message: 'Notre équipe prépare actuellement votre produit numérique.',
        type: 'traitement',
      });
      showToast(`#${order.orderCode} marquée en traitement`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  const deliverOrder = async ({
    order,
    deliveredContent,
    adminNote = '',
  }: {
    order: OrderRecord;
    deliveredContent: string;
    adminNote?: string;
  }): Promise<{ emailSent: boolean; emailReason?: string }> => {
    let emailStatus: EmailStatus = 'en_attente_config';
    let emailReason: string | undefined;

    try {
      const resp = await fetch('/api/send-order-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: order.customerEmail,
          customerName: order.customerName,
          orderCode: order.orderCode,
          statusLabel: 'Livré',
          deliveredContent: deliveredContent.trim(),
          adminNote: adminNote.trim(),
          items: order.items,
        }),
      });
      const json = (await resp.json()) as { sent?: boolean; reason?: string };
      if (json.sent) {
        emailStatus = 'envoye';
      } else {
        emailStatus = 'en_attente_config';
        emailReason = json.reason;
      }
    } catch {
      emailStatus = 'en_attente_config';
      emailReason = 'network_error';
    }

    try {
      await updateDoc(doc(db, 'orders', order.id), {
        status: 'livre',
        deliveredContent: deliveredContent.trim().slice(0, 4000),
        adminNote: adminNote.trim().slice(0, 1000),
        emailStatus,
        updatedAt: serverTimestamp(),
      });
      await pushNotification({
        userId: order.userId,
        orderId: order.id,
        title: `Produit livré — #${order.orderCode}`,
        message:
          'Votre produit est disponible dans votre espace client « Mon compte »' +
          (emailStatus === 'envoye' ? ' et a été envoyé par e-mail.' : '.'),
        type: 'livraison',
      });
      showToast(
        emailStatus === 'envoye'
          ? `Commande #${order.orderCode} livrée sur le site et par e-mail !`
          : `Commande #${order.orderCode} livrée sur le site (e-mail SMTP/Resend à configurer).`
      );
      return { emailSent: emailStatus === 'envoye', emailReason };
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  const rejectOrder = async (order: OrderRecord, reason: string) => {
    const cleanReason = reason.trim().slice(0, 1000) || 'Paiement non vérifié.';
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        status: 'rejete',
        adminNote: cleanReason,
        updatedAt: serverTimestamp(),
      });
      await pushNotification({
        userId: order.userId,
        orderId: order.id,
        title: `Commande rejetée — #${order.orderCode}`,
        message: `Motif : ${cleanReason}`,
        type: 'rejet',
      });
      showToast(`Commande #${order.orderCode} rejetée.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  const markNotificationRead = async (notifId: string) => {
    try {
      await updateDoc(doc(db, 'notifications', notifId), { read: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `notifications/${notifId}`);
    }
  };

  const markAllNotificationsRead = async () => {
    const unread = notifications.filter((n) => !n.read);
    await Promise.all(unread.map((n) => markNotificationRead(n.id)));
  };

  const saveStoreSettings = async (settings: StoreSettings) => {
    try {
      await setDoc(doc(db, 'settings', 'store'), {
        orangeMoneyCode: settings.orangeMoneyCode.trim().slice(0, 200),
        orangeMoneyNumber: settings.orangeMoneyNumber.trim().slice(0, 60),
        moovMoneyCode: settings.moovMoneyCode.trim().slice(0, 200),
        moovMoneyNumber: settings.moovMoneyNumber.trim().slice(0, 60),
        waveInstructions: settings.waveInstructions.trim().slice(0, 300),
        waveNumber: settings.waveNumber.trim().slice(0, 60),
        binancePayId: settings.binancePayId.trim().slice(0, 120),
        bybitUid: settings.bybitUid.trim().slice(0, 120),
        usdtBep20Address: settings.usdtBep20Address.trim().slice(0, 160),
        cryptoInstructions: settings.cryptoInstructions.trim().slice(0, 400),
        deliveryDelayNote: settings.deliveryDelayNote.trim().slice(0, 300),
        updatedAt: serverTimestamp(),
      });
      showToast('Paramètres de paiement enregistrés !');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'settings/store');
    }
  };

  const saveKbArticle = async (input: {
    id?: string;
    category: KbCategory;
    title: string;
    keywords: string;
    answer: string;
    published: boolean;
  }) => {
    const data = {
      category: input.category,
      title: input.title.trim().slice(0, 200),
      keywords: input.keywords.trim().slice(0, 400),
      answer: input.answer.trim().slice(0, 2500),
      published: input.published,
      updatedAt: serverTimestamp(),
    };
    try {
      if (input.id) {
        await updateDoc(doc(db, 'kb_articles', input.id), data);
        showToast('Article mis à jour.');
      } else {
        await addDoc(collection(db, 'kb_articles'), {
          ...data,
          createdAt: serverTimestamp(),
        });
        showToast('Article ajouté à la base de connaissances !');
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'kb_articles');
    }
  };

  const deleteKbArticle = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'kb_articles', id));
      showToast('Article supprimé.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `kb_articles/${id}`);
    }
  };

  const seedDefaultKb = async () => {
    try {
      for (const art of DEFAULT_KB_ARTICLES) {
        await addDoc(collection(db, 'kb_articles'), {
          ...art,
          published: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      showToast(`${DEFAULT_KB_ARTICLES.length} articles par défaut ajoutés !`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'kb_articles');
    }
  };

  const submitSupportQuestion = async (questionText: string, imageDataUrl?: string) => {
    if (!firebaseUser || !user) {
      throw new Error('Connexion requise.');
    }
    const validImage = isValidSupportImageDataUrl(imageDataUrl) ? imageDataUrl : undefined;
    const rawText = questionText.trim() || (validImage ? '📷 Photo jointe' : '');
    const cleanQuestion = sanitizeSupportReply(rawText, 'client');
    if (cleanQuestion.length < 3) return;
    const firstMessage: SupportMessage = validImage
      ? {
          sender: 'client',
          text: cleanQuestion,
          createdAtMs: Date.now(),
          imageDataUrl: validImage,
        }
      : {
          sender: 'client',
          text: cleanQuestion,
          createdAtMs: Date.now(),
        };
    try {
      await addDoc(collection(db, 'support_questions'), {
        userId: firebaseUser.uid,
        customerName: user.name.slice(0, 100),
        customerEmail: user.email.slice(0, 180),
        question: cleanQuestion,
        answer: '',
        messages: [firstMessage],
        status: 'ouvert',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('Votre message a été transmis à notre équipe d’assistance.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'support_questions');
    }
  };

  const replySupportQuestion = async (
    item: SupportQuestion,
    answerText: string,
    publishToKb = false
  ) => {
    const cleanAnswer = sanitizeSupportReply(answerText, 'admin');
    if (!cleanAnswer) return;
    const currentThread = getSupportThreadMessages(item);
    if (currentThread.length >= 100) {
      showToast('Limite de 100 messages atteinte pour cette discussion.');
      return;
    }
    const nextMessages: SupportMessage[] = [
      ...currentThread,
      {
        sender: 'admin',
        text: cleanAnswer,
        createdAtMs: Date.now(),
      },
    ];
    try {
      await updateDoc(doc(db, 'support_questions', item.id), {
        answer: cleanAnswer,
        messages: nextMessages,
        status: 'repondu',
        updatedAt: serverTimestamp(),
      });
      await pushNotification({
        userId: item.userId,
        orderId: '',
        title: 'Réponse à votre question support',
        message: cleanAnswer.slice(0, 160),
        type: 'support',
      });
      if (publishToKb) {
        await saveKbArticle({
          category: 'general',
          title: item.question.slice(0, 200),
          keywords: item.question
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, ' ')
            .split(/\s+/)
            .filter((w) => w.length >= 4)
            .slice(0, 8)
            .join(' '),
          answer: cleanAnswer,
          published: true,
        });
      } else {
        showToast('Réponse envoyée au client !');
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `support_questions/${item.id}`);
    }
  };

  const clientReplySupportQuestion = async (
    item: SupportQuestion,
    replyText: string,
    imageDataUrl?: string
  ) => {
    if (!firebaseUser || !user) {
      throw new Error('Connexion requise.');
    }
    const validImage = isValidSupportImageDataUrl(imageDataUrl) ? imageDataUrl : undefined;
    const rawText = replyText.trim() || (validImage ? '📷 Photo jointe' : '');
    const cleanReply = sanitizeSupportReply(rawText, 'client');
    if (!cleanReply) return;
    const currentThread = getSupportThreadMessages(item);
    if (currentThread.length >= 100) {
      showToast('Limite de 100 messages atteinte. Veuillez ouvrir une nouvelle question depuis le chat.');
      return;
    }
    const nextMsg: SupportMessage = validImage
      ? {
          sender: 'client',
          text: cleanReply,
          createdAtMs: Date.now(),
          imageDataUrl: validImage,
        }
      : {
          sender: 'client',
          text: cleanReply,
          createdAtMs: Date.now(),
        };
    const nextMessages: SupportMessage[] = [...currentThread, nextMsg];
    try {
      await updateDoc(doc(db, 'support_questions', item.id), {
        messages: nextMessages,
        status: 'ouvert',
        updatedAt: serverTimestamp(),
      });
      showToast('Votre message a été envoyé à l’équipe.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `support_questions/${item.id}`);
    }
  };

  const addMarketplaceOffer = (
    offer: Omit<MarketplaceOffer, 'id' | 'hostRating' | 'verified' | 'isNew'>
  ) => {
    const created: MarketplaceOffer = {
      ...offer,
      id: `mp-${Date.now()}`,
      hostRating: 5.0,
      verified: true,
      isNew: true,
    };
    setMarketplaceOffers((prev) => [created, ...prev]);
    showToast('Votre offre de partage a été publiée sur la Marketplace !');
  };

  const joinMarketplaceOffer = (offerId: string) => {
    const target = marketplaceOffers.find((o) => o.id === offerId);
    if (!target || target.seatsAvailable <= 0) return;

    setMarketplaceOffers((prev) =>
      prev.map((o) =>
        o.id === offerId ? { ...o, seatsAvailable: Math.max(0, o.seatsAvailable - 1) } : o
      )
    );
    addToCart(
      {
        productId: target.id,
        title: `${target.serviceName} Partagé — ${target.hostName}`,
        brand: target.brand,
        variantLabel: '1 place / 1 Mois',
        unitPriceFcfa: target.pricePerMonthFcfa,
        quantity: 1,
      },
      true
    );
  };

  const addProductReview = (review: Omit<Review, 'id' | 'date' | 'avatarBg' | 'verified'>) => {
    const created: Review = {
      ...review,
      id: `rev-${Date.now()}`,
      date: 'déc. 2026',
      avatarBg: '#D1FAE5',
      verified: true,
    };
    setReviews((prev) => [created, ...prev]);
    showToast('Merci ! Votre avis a été publié.');
  };

  void PRODUCTS;

  return (
    <StoreContext.Provider
      value={{
        route,
        navigate,
        currency,
        setCurrency,
        language,
        setLanguage,
        formatMoney,
        cart,
        isCartOpen,
        setCartOpen,
        isChatOpen,
        setChatOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        wishlist,
        toggleWishlist,
        authReady,
        user,
        signInWithGoogle,
        signOut,
        updateUserProfile,
        orders,
        submitOrder,
        validateOrderPayment,
        markOrderProcessing,
        deliverOrder,
        rejectOrder,
        notifications,
        unreadCount,
        markNotificationRead,
        markAllNotificationsRead,
        storeSettings,
        saveStoreSettings,
        kbArticles,
        saveKbArticle,
        deleteKbArticle,
        seedDefaultKb,
        supportQuestions,
        submitSupportQuestion,
        replySupportQuestion,
        clientReplySupportQuestion,
        marketplaceOffers,
        addMarketplaceOffer,
        joinMarketplaceOffer,
        reviews,
        addProductReview,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
