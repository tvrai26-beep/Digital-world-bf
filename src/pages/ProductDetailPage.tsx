import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  CreditCard,
  Edit3,
  Heart,
  Info,
  Mail,
  MessageSquare,
  Minus,
  Plus,
  Send,
  Share2,
  ShoppingCart,
  Star,
  Tag,
  X,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { ProductVariant } from '../types/senpremium';
import { ProductArtwork } from '../components/BrandArtwork';
import { ProductCard } from '../components/ProductCard';
import {
  applyPageSeo,
  buildProductKeywords,
  clearDynamicJsonLd,
  getOrigin,
  SITE_URL,
  WEST_AFRICA_COUNTRIES,
} from '../utils/seo';

export const ProductDetailPage: React.FC<{ productId: string }> = ({ productId }) => {
  const { products, navigate, addToCart, formatMoney, wishlist, toggleWishlist, reviews, addProductReview, user, setChatOpen, saveProduct } = useStore();

  const product = useMemo(() => products.find((p) => p.id === productId) ?? products[0], [products, productId]);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(product?.variants?.[0]?.id ?? '');
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'description' | 'activation' | 'reviews'>('description');
  const [reviewAuthor, setReviewAuthor] = useState(user?.name ?? '');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [variantDrafts, setVariantDrafts] = useState<
    Array<{ id: string; label: string; sublabel: string; priceFcfa: string; oldPriceFcfa: string }>
  >([]);

  useEffect(() => {
    setSelectedVariantId(product?.variants?.[0]?.id ?? '');
    setQuantity(1);
    setEditModalOpen(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const origin = getOrigin();
    const productPath = `/subscription/${product.id}`;
    const productUrl = `${origin}${productPath}`;
    const suffix = ' — Orange Money, Moov, Wave.';
    const rawDesc =
      product.description?.replace(/\s+/g, ' ').trim() ||
      `${product.title} disponible sur Digital World BF en Afrique de l'Ouest.`;
    const maxBody = 160 - suffix.length;
    const trimmedBody =
      rawDesc.length > maxBody
        ? rawDesc.slice(0, maxBody).replace(/\s+\S*$/, '').trimEnd() + '…'
        : rawDesc;
    const seoDesc = `${trimmedBody}${suffix}`;

    const positiveVariantPrices = (product.variants ?? [])
      .map((v) => v.priceFcfa)
      .filter((p) => p > 0);
    const hasOfferPrice = positiveVariantPrices.length > 0 || product.priceFcfa > 0;
    const minOfferPrice =
      positiveVariantPrices.length > 0 ? Math.min(...positiveVariantPrices) : product.priceFcfa;
    const priceValidUntil = `${new Date().getFullYear() + 1}-12-31`;
    const eligibleRegion = WEST_AFRICA_COUNTRIES.map((name) => ({
      '@type': 'Country',
      name,
    }));
    const availability =
      product.inStock === false
        ? 'https://schema.org/OutOfStock'
        : 'https://schema.org/InStock';

    const productNode: Record<string, unknown> = {
      '@type': 'Product',
      name: product.title,
      description: seoDesc,
      sku: product.id,
      category: product.categoryLabel,
      brand: {
        '@type': 'Brand',
        name: product.brand.toUpperCase(),
      },
      image: product.imageUrl
        ? [product.imageUrl.startsWith('http') ? product.imageUrl : `${origin}${product.imageUrl}`]
        : [`${origin}/assets/aistudio/Couverture_fb_Logo_fd5f7c3e.jpeg`],
      url: productUrl,
    };

    if (hasOfferPrice) {
      if (positiveVariantPrices.length > 1) {
        productNode.offers = {
          '@type': 'AggregateOffer',
          url: productUrl,
          priceCurrency: 'XOF',
          lowPrice: Math.min(...positiveVariantPrices),
          highPrice: Math.max(...positiveVariantPrices),
          offerCount: positiveVariantPrices.length,
          priceValidUntil,
          availability,
          eligibleRegion,
        };
      } else {
        productNode.offers = {
          '@type': 'Offer',
          url: productUrl,
          priceCurrency: 'XOF',
          price: minOfferPrice,
          priceValidUntil,
          availability,
          eligibleRegion,
          seller: { '@type': 'Organization', name: 'Digital World BF', url: origin },
        };
      }
    }

    if (product.reviewCount > 0) {
      productNode.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: Number(product.rating.toFixed(1)),
        reviewCount: product.reviewCount,
      };
    }

    const breadcrumbNode: Record<string, unknown> = {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${origin}/` },
        { '@type': 'ListItem', position: 2, name: 'Produits', item: `${origin}/produits` },
        { '@type': 'ListItem', position: 3, name: product.title, item: productUrl },
      ],
    };

    const priceLabel =
      minOfferPrice > 0
        ? ` — ${Math.round(minOfferPrice).toLocaleString('fr-FR')} FCFA`
        : '';

    applyPageSeo({
      title: `${product.title}${priceLabel} | Digital World BF`,
      description: seoDesc,
      keywords: buildProductKeywords(product.title, product.brand, product.categoryLabel),
      path: productPath,
      type: 'product',
      image: product.imageUrl,
      priceFcfa: minOfferPrice > 0 ? minOfferPrice : undefined,
      jsonLd: [productNode, breadcrumbNode],
    });

    return () => {
      clearDynamicJsonLd();
    };
  }, [product]);

  if (!product) {
    return (
      <main className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center space-y-4">
        <p className="font-display font-bold text-lg text-[#14202C]">Ce produit n’est plus disponible.</p>
        <button
          type="button"
          onClick={() => navigate('/produits')}
          className="px-6 py-2.5 rounded-xl bg-[#009E49] text-white text-xs font-bold cursor-pointer"
        >
          Retour au catalogue
        </button>
      </main>
    );
  }

  const isOutOfStock = product.inStock === false;
  const activeVariant = product.variants?.find((v) => v.id === selectedVariantId) ?? product.variants?.[0];
  const displayPriceFcfa = activeVariant?.priceFcfa ?? product.priceFcfa;
  const displayOldPriceFcfa = activeVariant?.oldPriceFcfa ?? product.oldPriceFcfa;
  const effectivePriceOnRequest = activeVariant
    ? activeVariant.priceFcfa <= 0
    : Boolean(product.priceOnRequest) || product.priceFcfa <= 0;
  const [linkCopied, setLinkCopied] = useState(false);
  const shareUrl = `${SITE_URL}/subscription/${product.id}`;
  const sharePriceText = effectivePriceOnRequest
    ? 'Prix sur demande'
    : formatMoney(displayPriceFcfa);
  const shareText = `${product.title} (${sharePriceText}) — Paiement Orange Money, Moov Money, Wave & Crypto sur Digital World BF !`;
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`;
  const facebookShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
  const telegramShareUrl = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2200);
    } catch {
      setLinkCopied(false);
    }
  };

  const isWishlisted = wishlist.includes(product.id);

  const openVariantEditor = () => {
    const base = product.variants ?? [];
    setVariantDrafts(
      base.map((v) => ({
        id: v.id,
        label: v.label,
        sublabel: v.sublabel ?? '',
        priceFcfa: String(v.priceFcfa ?? 0),
        oldPriceFcfa: v.oldPriceFcfa ? String(v.oldPriceFcfa) : '',
      }))
    );
    setEditModalOpen(true);
  };

  const handleSaveVariantPrices = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedVariants: ProductVariant[] = variantDrafts
      .filter((v) => v.label.trim().length > 0)
      .map((v) => ({
        id: v.id || `var-${Date.now().toString(36)}`,
        label: v.label.trim(),
        sublabel: v.sublabel.trim() || undefined,
        priceFcfa: Math.max(0, Number(v.priceFcfa) || 0),
        oldPriceFcfa: v.oldPriceFcfa.trim()
          ? Math.max(0, Number(v.oldPriceFcfa) || 0)
          : undefined,
      }));
    const positivePrices = cleanedVariants.map((v) => v.priceFcfa).filter((n) => n > 0);
    const minPrice = positivePrices.length > 0 ? Math.min(...positivePrices) : 0;
    saveProduct({
      ...product,
      variants: cleanedVariants.length > 0 ? cleanedVariants : undefined,
      priceFcfa: cleanedVariants.length > 0 ? minPrice : product.priceFcfa,
      priceOnRequest: cleanedVariants.length > 0 ? positivePrices.length === 0 : product.priceOnRequest,
    });
    setEditModalOpen(false);
  };

  const productReviews = reviews.filter(
    (r) => r.productId === product.id || r.brand === product.brand
  );

  const relatedProducts = products.filter(
    (p) => p.id !== product.id && (p.category === product.category || p.brand === product.brand)
  ).slice(0, 4);

  const handleAdd = (openDrawer: boolean) => {
    addToCart(
      {
        productId: product.id,
        title: product.title,
        brand: product.brand,
        variantLabel: activeVariant?.label ?? product.typeLabel,
        region: product.region,
        unitPriceFcfa: displayPriceFcfa,
        quantity,
      },
      openDrawer
    );
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    addProductReview({
      author: reviewAuthor.trim() || 'Client Digital World BF',
      rating: reviewRating,
      comment: reviewText.trim(),
      productId: product.id,
      productTitle: product.title,
      productReviewCount: product.reviewCount + 1,
      brand: product.brand,
    });
    setReviewText('');
  };

  return (
    <main className="bg-[#F8FBFF] min-h-screen pb-16">
      {/* Top 3 Trust Boxes */}
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-[#00A8E8]/50 px-5 py-3 flex items-center justify-between">
            <div className="text-xs">
              <p className="font-bold text-[#14202C]">Livraison sur site &amp; e-mail</p>
              <p className="text-slate-500">après validation du paiement</p>
            </div>
            <Mail className="w-5 h-5 text-[#00A8E8]" />
          </div>
          <div className="bg-white rounded-xl border border-[#00A8E8]/50 px-5 py-3 flex items-center justify-between">
            <p className="text-xs text-[#14202C]">
              Paiement <strong>sécurisé</strong> et <strong>fiable</strong>
            </p>
            <CreditCard className="w-5 h-5 text-[#00A8E8]" />
          </div>
          <div className="bg-white rounded-xl border border-[#00A8E8]/50 px-5 py-3 flex items-center justify-between">
            <p className="text-xs text-[#14202C]">
              Profitez <strong>immédiatement</strong>
            </p>
            <Zap className="w-5 h-5 text-[#00A8E8]" />
          </div>
        </div>
      </div>

      {/* Breadcrumb + Favorite */}
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex items-center justify-between gap-3">
        <nav aria-label="Fil d'Ariane" className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="hover:text-[#00A8E8]"
          >
            Accueil
          </a>
          <span>›</span>
          <a
            href="/produits"
            onClick={(e) => {
              e.preventDefault();
              navigate('/produits');
            }}
            className="hover:text-[#00A8E8]"
          >
            Produits
          </a>
          <span>›</span>
          <span className="font-bold text-[#00A8E8]">{product.categoryLabel}</span>
        </nav>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWishlisted ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          className={`w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-xs cursor-pointer transition-colors ${
            isWishlisted ? 'text-rose-500 border-rose-200' : 'text-slate-600 hover:text-rose-500'
          }`}
        >
          <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-rose-500' : ''}`} />
        </button>
      </div>

      {/* Main 2-Column Purchase Module */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Sticky Product Showcase */}
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <div className="bg-white rounded-3xl p-4 sm:p-8 border border-slate-100 shadow-[0_14px_40px_rgba(20,32,44,0.07)] aspect-[4/3] sm:aspect-[16/10] lg:aspect-square flex items-center justify-center">
              <div className="w-full aspect-[16/10]">
                <ProductArtwork brand={product.brand} title={product.title} imageUrl={product.imageUrl} />
              </div>
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-2">
              <h1 className="font-display font-black text-2xl sm:text-3xl text-[#14202C] leading-tight">
                {product.title}
              </h1>
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <div className="flex items-center text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <span className="font-bold text-[#14202C]">{product.rating.toFixed(1).replace('.', ',')}</span>
                <span>· {product.reviewCount} avis</span>
              </div>
            </div>

            {/* Category & Type Metadata Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-slate-100/80 rounded-xl p-3 flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center text-[#00A8E8]">
                  <Tag className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">CATÉGORIE</p>
                  <p className="text-xs font-bold text-[#14202C]">{product.categoryLabel}</p>
                </div>
              </div>
              <div className="bg-slate-100/80 rounded-xl p-3 flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center text-[#F7941D]">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">TYPE</p>
                  <p className="text-xs font-bold text-[#14202C]">{product.typeLabel}</p>
                </div>
              </div>
            </div>

            {/* Variant / Option Selector */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    {product.optionGroupLabel ?? 'CHOISISSEZ VOTRE OPTION'}
                  </p>
                  {user?.isAdmin && (
                    <button
                      type="button"
                      onClick={openVariantEditor}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-50 text-[#14202C] hover:text-[#009E49] text-[11px] font-bold border border-slate-200 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      Modifier les prix
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {product.variants.map((variant) => {
                    const active = variant.id === activeVariant?.id;
                    const variantUnpriced = variant.priceFcfa <= 0;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`relative p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'border-[#F7941D] bg-orange-50/40 ring-1 ring-[#F7941D]'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        {active && (
                          <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#F7941D] text-white flex items-center justify-center">
                            <Check className="w-3 h-3" />
                          </span>
                        )}
                        <p className="font-display font-bold text-xs text-[#14202C]">{variant.label}</p>
                        {variant.sublabel && <p className="text-[11px] text-slate-500 mt-0.5">{variant.sublabel}</p>}
                        {variantUnpriced ? (
                          <p className="font-display font-extrabold text-[11px] text-[#009E49] mt-1">
                            Prix sur demande
                          </p>
                        ) : (
                          <div className="flex items-baseline gap-2 mt-1">
                            <p className="font-display font-extrabold text-xs text-[#00A8E8] tabular-nums">
                              {formatMoney(variant.priceFcfa)}
                            </p>
                            {variant.oldPriceFcfa && variant.oldPriceFcfa > variant.priceFcfa && (
                              <span className="text-[10px] text-slate-400 line-through tabular-nums">
                                {formatMoney(variant.oldPriceFcfa)}
                              </span>
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Price & Quantity */}
            {isOutOfStock ? (
              <div className="rounded-2xl bg-red-50 border border-red-200 p-4 space-y-2">
                <p className="font-display font-black text-xl text-[#E31B23]">Rupture de stock</p>
                <p className="text-xs text-slate-700">
                  Ce produit est temporairement indisponible. Revenez bientôt ou contactez notre chat d’assistance pour être informé de son retour.
                </p>
                <button
                  type="button"
                  disabled
                  className="w-full py-3.5 px-6 rounded-xl bg-slate-200 text-slate-500 font-display font-bold text-sm cursor-not-allowed mt-1"
                >
                  Indisponible actuellement
                </button>
              </div>
            ) : effectivePriceOnRequest ? (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-3">
                <div className="space-y-1">
                  <p className="font-display font-black text-2xl text-[#009E49]">Prix sur demande</p>
                  <p className="text-xs text-slate-700">
                    Le tarif FCFA de cette offre est en cours d’ajout. Ouvrez le chat d’assistance pour connaître le prix et commander.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setChatOpen(true)}
                  className="w-full py-3.5 px-6 rounded-xl bg-[#009E49] hover:bg-[#007D3A] text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Demander le tarif via le chat</span>
                </button>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <div className="flex items-baseline gap-3">
                    <span className="font-display font-black text-3xl text-[#14202C] tabular-nums">
                      {formatMoney(displayPriceFcfa * quantity)}
                    </span>
                    {displayOldPriceFcfa && (
                      <span className="text-base text-slate-400 line-through tabular-nums">
                        {formatMoney(displayOldPriceFcfa * quantity)}
                      </span>
                    )}
                  </div>

                  <div className="inline-flex items-center border border-slate-200 rounded-xl bg-white">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Diminuer la quantité"
                      className="p-2.5 text-slate-600 hover:text-[#14202C] cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-4 text-sm font-bold tabular-nums">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Augmenter la quantité"
                      className="p-2.5 text-slate-600 hover:text-[#14202C] cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Dual CTA Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => handleAdd(false)}
                    className="py-3.5 px-6 rounded-xl bg-[#F7941D] hover:bg-[#E07B0A] text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Au panier</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAdd(true)}
                    className="py-3.5 px-6 rounded-xl bg-[#00A8E8] hover:bg-[#0082B8] text-white font-display font-bold text-sm transition-colors shadow-sm cursor-pointer"
                  >
                    Acheter maintenant
                  </button>
                </div>
              </>
            )}

            {product.warningNote && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-3 text-xs text-amber-950">
                <Info className="w-4 h-4 text-[#F7941D] shrink-0 mt-0.5" />
                <p className="whitespace-pre-line leading-relaxed">{product.warningNote}</p>
              </div>
            )}

            {/* Viral West Africa Share Bar */}
            <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#14202C]">
                <Share2 className="w-4 h-4 text-[#009E49]" />
                <span>Partager cette offre :</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={whatsappShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1EBE5B] text-white text-[11px] font-bold transition-colors"
                >
                  WhatsApp
                </a>
                <a
                  href={facebookShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-[#1877F2] hover:bg-[#1465CC] text-white text-[11px] font-bold transition-colors"
                >
                  Facebook
                </a>
                <a
                  href={telegramShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-[#0088CC] hover:bg-[#0073AD] text-white text-[11px] font-bold inline-flex items-center gap-1 transition-colors"
                >
                  <Send className="w-3 h-3" />
                  Telegram
                </a>
                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#14202C] text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  {linkCopied ? <Check className="w-3 h-3 text-[#009E49]" /> : <Copy className="w-3 h-3" />}
                  {linkCopied ? 'Lien copié' : 'Copier le lien'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Description / Activation / Reviews Card */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-4 sm:p-8 space-y-6">
          <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4">
            {[
              { id: 'description' as const, label: 'Description' },
              { id: 'activation' as const, label: "Guide d'activation" },
              { id: 'reviews' as const, label: `Avis clients (${productReviews.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#14202C] text-white'
                    : 'bg-slate-100 text-slate-600 hover:text-[#14202C]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'description' && (
            <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
              <h2 className="font-display font-bold text-lg text-[#14202C]">À propos de {product.title}</h2>
              <p className="whitespace-pre-line">{product.description}</p>
            </div>
          )}

          {activeTab === 'activation' && (
            <div className="space-y-4">
              <h2 className="font-display font-bold text-lg text-[#14202C]">Comment activer votre achat ?</h2>
              <ol className="space-y-3">
                {product.activationSteps.map((stepText, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-slate-700">
                    <span className="w-6 h-6 rounded-full bg-[#00A8E8] text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span>{stepText}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                {productReviews.length === 0 ? (
                  <p className="text-sm text-slate-500">Soyez le premier à laisser un avis sur ce produit.</p>
                ) : (
                  productReviews.map((rev) => (
                    <div key={rev.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-[#14202C]">{rev.author}</span>
                        <span className="text-xs text-slate-400">{rev.date}</span>
                      </div>
                      <div className="flex items-center text-amber-400">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                        ))}
                      </div>
                      <p className="text-sm text-slate-600">{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleReviewSubmit} className="lg:col-span-5 bg-slate-50 rounded-2xl p-5 space-y-3">
                <h3 className="font-display font-bold text-sm text-[#14202C]">Laisser un avis vérifié</h3>
                <input
                  type="text"
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  placeholder="Votre prénom (ex: Moussa D.)"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:border-[#00A8E8]"
                />
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      aria-label={`${star} étoiles`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= reviewRating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  required
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Partagez votre expérience avec Digital World BF..."
                  className="w-full p-3 rounded-xl border border-slate-200 bg-white text-xs focus:outline-none focus:border-[#00A8E8]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#00A8E8] hover:bg-[#0082B8] text-white text-xs font-bold cursor-pointer"
                >
                  Publier mon avis
                </button>
              </form>
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-5">
          <h2 className="font-display font-extrabold text-xl text-[#14202C]">Produits similaires</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} variant="grid" />
            ))}
          </div>
        </section>
      )}
      {/* Admin Inline Variant Price Editor Modal */}
      {editModalOpen && user?.isAdmin && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Modifier les prix des options"
        >
          <form
            onSubmit={handleSaveVariantPrices}
            className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl space-y-4 my-auto max-h-[90dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display font-bold text-base sm:text-lg text-[#14202C]">
                  Modifier les prix par module
                </h3>
                <p className="text-xs text-slate-500">{product.title} · Indiquez 0 pour « Prix sur demande »</p>
              </div>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              {variantDrafts.map((v, idx) => (
                <div
                  key={v.id}
                  className="grid grid-cols-2 sm:grid-cols-12 gap-2 items-center bg-slate-50 p-3 rounded-xl border border-slate-100"
                >
                  <div className="col-span-2 sm:col-span-4 space-y-0.5">
                    <label className="text-[10px] font-bold text-slate-500 block">Module / option</label>
                    <input
                      type="text"
                      value={v.label}
                      onChange={(e) =>
                        setVariantDrafts((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item))
                        )
                      }
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white min-w-0"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-3 space-y-0.5">
                    <label className="text-[10px] font-bold text-slate-500 block">Détail</label>
                    <input
                      type="text"
                      value={v.sublabel}
                      onChange={(e) =>
                        setVariantDrafts((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, sublabel: e.target.value } : item))
                        )
                      }
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white min-w-0"
                    />
                  </div>
                  <div className="col-span-1 sm:col-span-2 space-y-0.5">
                    <label className="text-[10px] font-bold text-slate-500 block">Prix FCFA</label>
                    <input
                      type="number"
                      min={0}
                      value={v.priceFcfa}
                      onChange={(e) =>
                        setVariantDrafts((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, priceFcfa: e.target.value } : item))
                        )
                      }
                      placeholder="0 = demande"
                      className="w-full h-9 px-2 rounded-lg border border-slate-200 bg-white min-w-0"
                    />
                  </div>
                  <div className="col-span-1 sm:col-span-2 space-y-0.5">
                    <label className="text-[10px] font-bold text-slate-500 block">Barré</label>
                    <input
                      type="number"
                      min={0}
                      value={v.oldPriceFcfa}
                      onChange={(e) =>
                        setVariantDrafts((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, oldPriceFcfa: e.target.value } : item))
                        )
                      }
                      placeholder="Optionnel"
                      className="w-full h-9 px-2 rounded-lg border border-slate-200 bg-white min-w-0"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setVariantDrafts((prev) => prev.filter((_, i) => i !== idx))}
                    className="col-span-2 sm:col-span-1 sm:mt-4 h-9 flex items-center justify-center gap-1 rounded-lg text-[#E31B23] bg-red-50 sm:bg-transparent hover:bg-red-100 cursor-pointer text-[11px] font-bold"
                    aria-label="Supprimer cette option"
                  >
                    <X className="w-4 h-4" />
                    <span className="sm:hidden">Retirer</span>
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={() =>
                  setVariantDrafts((prev) => [
                    ...prev,
                    {
                      id: `var-${Date.now().toString(36)}-${prev.length}`,
                      label: '',
                      sublabel: '',
                      priceFcfa: '0',
                      oldPriceFcfa: '',
                    },
                  ])
                }
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Ajouter un module / une option
              </button>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#009E49] hover:bg-[#007D3A] text-white text-xs font-bold cursor-pointer"
              >
                Enregistrer les prix
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
};
