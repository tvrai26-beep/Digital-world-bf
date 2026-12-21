import React, { useMemo, useState } from 'react';
import {
  Edit3,
  ImagePlus,
  PackageCheck,
  PackageX,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { BrandKey, CategorySlug, Product, ProductVariant } from '../types/senpremium';
import { compressSupportImage } from '../utils/imageCompress';
import { ProductArtwork } from './BrandArtwork';

const CATEGORY_OPTIONS: Array<{ slug: CategorySlug; label: string }> = [
  { slug: 'streaming-video', label: 'Streaming Video' },
  { slug: 'musique', label: 'Musique' },
  { slug: 'logiciels', label: 'Logiciels' },
  { slug: 'securite', label: 'Sécurité' },
  { slug: 'bons-plans', label: 'Bons plans' },
  { slug: 'gaming', label: 'Gaming' },
  { slug: 'cartes-cadeaux', label: 'Cartes cadeaux' },
];

const BRAND_OPTIONS: Array<{ key: BrandKey; label: string }> = [
  { key: 'iptv', label: 'TV & VOD (IPTV)' },
  { key: 'netflix', label: 'Netflix' },
  { key: 'prime', label: 'Prime Video' },
  { key: 'openai', label: 'ChatGPT' },
  { key: 'gemini', label: 'Google Gemini' },
  { key: 'capcut', label: 'CapCut' },
  { key: 'canva', label: 'Canva' },
  { key: 'picsart', label: 'PicsArt' },
  { key: 'adobe', label: 'Adobe Express' },
  { key: 'surfshark', label: 'Surfshark' },
  { key: 'nordvpn', label: 'NordVPN' },
  { key: 'grok', label: 'Grok & Cursor' },
  { key: 'elevenlabs', label: 'ElevenLabs' },
  { key: 'manus', label: 'Manus' },
  { key: 'lovable', label: 'Lovable' },
  { key: 'bolt', label: 'Bolt.new' },
  { key: 'replit', label: 'Replit' },
  { key: 'scribd', label: 'Scribd' },
  { key: 'telegram', label: 'Telegram Stars' },
  { key: 'telegram_premium', label: 'Telegram Premium' },
  { key: 'disney', label: 'Disney+' },
  { key: 'binance', label: 'Binance' },
  { key: 'playstation', label: 'PlayStation' },
  { key: 'xbox', label: 'Xbox' },
  { key: 'steam', label: 'Steam' },
];

interface ProductFormState {
  id: string;
  title: string;
  subtitleTag: string;
  brand: BrandKey;
  platformName: string;
  category: CategorySlug;
  typeLabel: string;
  priceFcfa: string;
  oldPriceFcfa: string;
  priceOnRequest: boolean;
  inStock: boolean;
  isPopular: boolean;
  isRecommended: boolean;
  isDeal: boolean;
  imageUrl: string;
  warningNote: string;
  description: string;
  activationStepsText: string;
  variants: Array<{
    id: string;
    label: string;
    sublabel: string;
    priceFcfa: string;
    oldPriceFcfa: string;
  }>;
  rating: number;
  reviewCount: number;
}

function createEmptyForm(): ProductFormState {
  return {
    id: '',
    title: '',
    subtitleTag: '',
    brand: 'iptv',
    platformName: '',
    category: 'logiciels',
    typeLabel: '1 Mois',
    priceFcfa: '0',
    oldPriceFcfa: '',
    priceOnRequest: false,
    inStock: true,
    isPopular: false,
    isRecommended: false,
    isDeal: false,
    imageUrl: '',
    warningNote: '',
    description: '',
    activationStepsText: '',
    variants: [],
    rating: 5.0,
    reviewCount: 0,
  };
}

function productToForm(p: Product): ProductFormState {
  return {
    id: p.id,
    title: p.title,
    subtitleTag: p.subtitleTag,
    brand: p.brand,
    platformName: p.platformName,
    category: p.category,
    typeLabel: p.typeLabel,
    priceFcfa: String(p.priceFcfa ?? 0),
    oldPriceFcfa: p.oldPriceFcfa ? String(p.oldPriceFcfa) : '',
    priceOnRequest: Boolean(p.priceOnRequest),
    inStock: p.inStock !== false,
    isPopular: Boolean(p.isPopular),
    isRecommended: Boolean(p.isRecommended),
    isDeal: Boolean(p.isDeal),
    imageUrl: p.imageUrl ?? '',
    warningNote: p.warningNote ?? '',
    description: p.description,
    activationStepsText: (p.activationSteps ?? []).join('\n'),
    variants: (p.variants ?? []).map((v) => ({
      id: v.id,
      label: v.label,
      sublabel: v.sublabel ?? '',
      priceFcfa: String(v.priceFcfa),
      oldPriceFcfa: v.oldPriceFcfa ? String(v.oldPriceFcfa) : '',
    })),
    rating: p.rating ?? 5.0,
    reviewCount: p.reviewCount ?? 0,
  };
}

function slugifyId(text: string): string {
  const base = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `${base || 'produit'}-${Date.now().toString(36)}`;
}

export const AdminProductsTab: React.FC = () => {
  const {
    products,
    saveProduct,
    toggleProductStock,
    deleteProduct,
    resetCatalogToDefault,
    formatMoney,
  } = useStore();

  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'in' | 'out'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingForm, setEditingForm] = useState<ProductFormState>(createEmptyForm);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImageError(null);
    setImageUploading(true);
    try {
      const dataUrl = await compressSupportImage(file);
      setEditingForm((f) => ({ ...f, imageUrl: dataUrl }));
    } catch (err) {
      setImageError(err instanceof Error ? err.message : 'Impossible de charger cette image.');
    } finally {
      setImageUploading(false);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (stockFilter === 'in' && p.inStock === false) return false;
      if (stockFilter === 'out' && p.inStock !== false) return false;
      if (!q) return true;
      return `${p.title} ${p.platformName} ${p.categoryLabel} ${p.subtitleTag}`
        .toLowerCase()
        .includes(q);
    });
  }, [products, search, stockFilter]);

  const outOfStockCount = useMemo(
    () => products.filter((p) => p.inStock === false).length,
    [products]
  );

  const openAdd = () => {
    setImageError(null);
    setEditingForm(createEmptyForm());
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setImageError(null);
    setEditingForm(productToForm(p));
    setModalOpen(true);
  };

  const handleAddVariant = () => {
    setEditingForm((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          id: `var-${Date.now().toString(36)}-${prev.variants.length}`,
          label: '',
          sublabel: '',
          priceFcfa: '0',
          oldPriceFcfa: '',
        },
      ],
    }));
  };

  const handleUpdateVariant = (
    idx: number,
    field: 'label' | 'sublabel' | 'priceFcfa' | 'oldPriceFcfa',
    value: string
  ) => {
    setEditingForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => (i === idx ? { ...v, [field]: value } : v)),
    }));
  };

  const handleRemoveVariant = (idx: number) => {
    setEditingForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = editingForm.title.trim();
    if (!title) return;

    const categoryMeta =
      CATEGORY_OPTIONS.find((c) => c.slug === editingForm.category) ?? CATEGORY_OPTIONS[2];
    const brandMeta =
      BRAND_OPTIONS.find((b) => b.key === editingForm.brand) ?? BRAND_OPTIONS[0];

    const cleanedVariants: ProductVariant[] = editingForm.variants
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

    const positiveVariantPrices = cleanedVariants
      .map((v) => v.priceFcfa)
      .filter((n) => n > 0);
    const hasPricedVariant = positiveVariantPrices.length > 0;
    const minVariantPrice = hasPricedVariant ? Math.min(...positiveVariantPrices) : 0;

    const effectivePriceOnRequest = hasPricedVariant
      ? false
      : editingForm.priceOnRequest;

    const parsedPrice = effectivePriceOnRequest
      ? 0
      : hasPricedVariant
      ? minVariantPrice
      : Math.max(0, Number(editingForm.priceFcfa) || 0);
    const parsedOldPrice = editingForm.oldPriceFcfa.trim()
      ? Math.max(0, Number(editingForm.oldPriceFcfa) || 0)
      : undefined;
    const discountPercent =
      !effectivePriceOnRequest && parsedOldPrice && parsedOldPrice > parsedPrice && parsedPrice > 0
        ? Math.round(((parsedOldPrice - parsedPrice) / parsedOldPrice) * 100)
        : undefined;

    const activationSteps = editingForm.activationStepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: Product = {
      id: editingForm.id || slugifyId(title),
      title,
      subtitleTag: editingForm.subtitleTag.trim() || editingForm.typeLabel.trim().toUpperCase(),
      brand: editingForm.brand,
      platformName: editingForm.platformName.trim() || brandMeta.label,
      category: editingForm.category,
      categoryLabel: categoryMeta.label,
      typeLabel: editingForm.typeLabel.trim() || '1 Mois',
      priceFcfa: parsedPrice,
      oldPriceFcfa: effectivePriceOnRequest ? undefined : parsedOldPrice,
      discountPercent,
      rating: editingForm.rating,
      reviewCount: editingForm.reviewCount,
      priceOnRequest: effectivePriceOnRequest,
      inStock: editingForm.inStock,
      isPopular: editingForm.isPopular,
      isRecommended: editingForm.isRecommended,
      isDeal: editingForm.isDeal,
      imageUrl: editingForm.imageUrl.trim() || undefined,
      warningNote: editingForm.warningNote.trim() || undefined,
      description: editingForm.description.trim() || title,
      activationSteps:
        activationSteps.length > 0
          ? activationSteps
          : ['Validez votre commande et recevez vos accès dans votre espace client et par e-mail.'],
      variants: cleanedVariants.length > 0 ? cleanedVariants : undefined,
    };

    saveProduct(payload);
    setModalOpen(false);
  };

  return (
    <section className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="text-xs text-slate-600 space-y-0.5">
          <p className="font-bold text-[#14202C]">
            Catalogue produits ({products.length} produits · {outOfStockCount} en rupture de stock)
          </p>
          <p>
            Ajoutez, modifiez, supprimez ou mettez un produit en rupture de stock. Les changements sont enregistrés dans ce navigateur.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Réinitialiser
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="px-4 py-2 rounded-xl bg-[#009E49] hover:bg-[#007D3A] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Ajouter un produit
          </button>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un produit..."
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-white border border-slate-200 text-xs focus:outline-none focus:border-[#009E49]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all' as const, label: `Tous (${products.length})` },
            { id: 'in' as const, label: `En stock (${products.length - outOfStockCount})` },
            { id: 'out' as const, label: `Rupture (${outOfStockCount})` },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStockFilter(f.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                stockFilter === f.id
                  ? 'bg-[#009E49] text-white border-[#009E49]'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Product List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Aucun produit ne correspond à votre recherche.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((product) => {
            const isOut = product.inStock === false;
            return (
              <div
                key={product.id}
                className={`bg-white rounded-2xl border p-4 flex flex-col gap-3 shadow-xs ${
                  isOut ? 'border-red-200 bg-red-50/20' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-24 aspect-[16/10] shrink-0 rounded-xl overflow-hidden ${isOut ? 'opacity-60 grayscale-[35%]' : ''}`}>
                    <ProductArtwork brand={product.brand} title={product.title} imageUrl={product.imageUrl} />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isOut
                            ? 'bg-red-100 text-[#E31B23]'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {isOut ? 'Rupture de stock' : 'En stock'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600">
                        {product.categoryLabel}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-sm text-[#14202C] leading-snug line-clamp-2">
                      {product.title}
                    </h3>
                    <p className="text-xs font-extrabold text-[#009E49] tabular-nums">
                      {(() => {
                        const positivePrices = (product.variants ?? [])
                          .map((v) => v.priceFcfa)
                          .filter((n) => n > 0);
                        if (positivePrices.length > 0) {
                          return `Dès ${formatMoney(Math.min(...positivePrices))}`;
                        }
                        return product.priceOnRequest || product.priceFcfa <= 0
                          ? 'Prix sur demande'
                          : formatMoney(product.priceFcfa);
                      })()}
                      {product.variants && product.variants.length > 0 && (
                        <span className="font-normal text-slate-500">
                          {' '}· {product.variants.length} module(s)
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => toggleProductStock(product.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer border ${
                      isOut
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                        : 'bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100'
                    }`}
                  >
                    {isOut ? <PackageCheck className="w-3.5 h-3.5" /> : <PackageX className="w-3.5 h-3.5" />}
                    {isOut ? 'Remettre en stock' : 'Mettre en rupture'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(product)}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-[#14202C] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Modifier
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingProduct(product)}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 bg-red-50 hover:bg-red-100 text-[#E31B23] cursor-pointer sm:ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Supprimer
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl max-w-2xl w-full p-4 sm:p-6 shadow-2xl space-y-4 my-auto max-h-[90dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display font-bold text-lg text-[#14202C]">
                {editingForm.id ? 'Modifier le produit' : 'Ajouter un nouveau produit'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-[#14202C]">Titre du produit *</label>
                <input
                  type="text"
                  required
                  value={editingForm.title}
                  onChange={(e) => setEditingForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Ex: PicsArt PRO 12 Mois"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#14202C]">Sous-titre / badge court</label>
                <input
                  type="text"
                  value={editingForm.subtitleTag}
                  onChange={(e) => setEditingForm((f) => ({ ...f, subtitleTag: e.target.value }))}
                  placeholder="Ex: 12 MOIS GOLD"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#14202C]">Type / durée affichée</label>
                <input
                  type="text"
                  value={editingForm.typeLabel}
                  onChange={(e) => setEditingForm((f) => ({ ...f, typeLabel: e.target.value }))}
                  placeholder="Ex: 12 Mois · Compte privé"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#14202C]">Visuel / Marque</label>
                <select
                  value={editingForm.brand}
                  onChange={(e) => setEditingForm((f) => ({ ...f, brand: e.target.value as BrandKey }))}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white"
                >
                  {BRAND_OPTIONS.map((b) => (
                    <option key={b.key} value={b.key}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#14202C]">Nom de plateforme</label>
                <input
                  type="text"
                  value={editingForm.platformName}
                  onChange={(e) => setEditingForm((f) => ({ ...f, platformName: e.target.value }))}
                  placeholder="Laisser vide pour nom automatique"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#14202C]">Catégorie</label>
                <select
                  value={editingForm.category}
                  onChange={(e) =>
                    setEditingForm((f) => ({ ...f, category: e.target.value as CategorySlug }))
                  }
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white"
                >
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
                <label className="font-bold text-[#14202C] block">Image du produit</label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
                  <div className="w-32 aspect-[16/10] shrink-0 rounded-xl overflow-hidden border border-slate-200 bg-white">
                    <ProductArtwork
                      brand={editingForm.brand}
                      title={editingForm.title || 'Aperçu'}
                      imageUrl={editingForm.imageUrl.trim() || undefined}
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="px-3.5 py-2 rounded-xl bg-[#14202C] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>{imageUploading ? 'Compression...' : 'Importer depuis l’appareil'}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => void handleImageFileChange(e)}
                          className="sr-only"
                          disabled={imageUploading}
                        />
                      </label>
                      {editingForm.imageUrl.trim() && (
                        <button
                          type="button"
                          onClick={() => {
                            setImageError(null);
                            setEditingForm((f) => ({ ...f, imageUrl: '' }));
                          }}
                          className="px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-red-50 text-[#E31B23] text-xs font-bold cursor-pointer"
                        >
                          Retirer l’image
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={editingForm.imageUrl}
                      onChange={(e) => setEditingForm((f) => ({ ...f, imageUrl: e.target.value }))}
                      placeholder="Ou collez un lien d’image (https://... ou /assets/...)"
                      className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white text-xs"
                    />
                    {imageError && (
                      <p className="text-[11px] font-semibold text-[#E31B23]">{imageError}</p>
                    )}
                    <p className="text-[11px] text-slate-500">
                      JPG, PNG ou WebP (compressé automatiquement). Sans image personnalisée, le visuel de la marque est affiché.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#14202C]">Prix (FCFA)</label>
                <input
                  type="number"
                  min={0}
                  disabled={editingForm.priceOnRequest}
                  value={editingForm.priceFcfa}
                  onChange={(e) => setEditingForm((f) => ({ ...f, priceFcfa: e.target.value }))}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 disabled:bg-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#14202C]">Ancien prix barré (FCFA, optionnel)</label>
                <input
                  type="number"
                  min={0}
                  disabled={editingForm.priceOnRequest}
                  value={editingForm.oldPriceFcfa}
                  onChange={(e) => setEditingForm((f) => ({ ...f, oldPriceFcfa: e.target.value }))}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 disabled:bg-slate-100"
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap gap-4 pt-1">
                {[
                  { key: 'inStock' as const, label: 'En stock' },
                  { key: 'priceOnRequest' as const, label: 'Prix sur demande' },
                  { key: 'isPopular' as const, label: 'Populaire' },
                  { key: 'isRecommended' as const, label: 'Recommandé' },
                  { key: 'isDeal' as const, label: 'Bon plan / Promo' },
                ].map((chk) => (
                  <label key={chk.key} className="inline-flex items-center gap-2 font-semibold text-[#14202C] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingForm[chk.key]}
                      onChange={(e) =>
                        setEditingForm((f) => ({ ...f, [chk.key]: e.target.checked }))
                      }
                      className="rounded accent-[#009E49]"
                    />
                    {chk.label}
                  </label>
                ))}
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-[#14202C]">Description</label>
                <textarea
                  rows={3}
                  value={editingForm.description}
                  onChange={(e) => setEditingForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full p-3 rounded-xl border border-slate-200"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-[#14202C]">Note / avertissement (optionnel)</label>
                <textarea
                  rows={2}
                  value={editingForm.warningNote}
                  onChange={(e) => setEditingForm((f) => ({ ...f, warningNote: e.target.value }))}
                  className="w-full p-3 rounded-xl border border-slate-200"
                />
              </div>

              <div className="sm:col-span-2 space-y-1">
                <label className="font-bold text-[#14202C]">Étapes d’activation (1 étape par ligne)</label>
                <textarea
                  rows={3}
                  value={editingForm.activationStepsText}
                  onChange={(e) =>
                    setEditingForm((f) => ({ ...f, activationStepsText: e.target.value }))
                  }
                  placeholder="Étape 1...&#10;Étape 2..."
                  className="w-full p-3 rounded-xl border border-slate-200"
                />
              </div>

              {/* Variants */}
              <div className="sm:col-span-2 space-y-2 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="font-bold text-[#14202C] block">Modules / options &amp; prix (variantes)</label>
                    <span className="text-[11px] text-slate-500">
                      Mettez un prix en FCFA pour chaque module (0 = « Prix sur demande »).
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddVariant}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Ajouter une option
                  </button>
                </div>
                {editingForm.variants.map((v, idx) => (
                  <div key={v.id} className="grid grid-cols-2 sm:grid-cols-12 gap-2 items-center bg-slate-50 p-2.5 sm:p-2 rounded-xl">
                    <input
                      type="text"
                      value={v.label}
                      onChange={(e) => handleUpdateVariant(idx, 'label', e.target.value)}
                      placeholder="Ex: 100 Stars / 3 Mois"
                      className="col-span-2 sm:col-span-4 h-9 px-2.5 rounded-lg border border-slate-200 bg-white min-w-0"
                    />
                    <input
                      type="text"
                      value={v.sublabel}
                      onChange={(e) => handleUpdateVariant(idx, 'sublabel', e.target.value)}
                      placeholder="Détail"
                      className="col-span-2 sm:col-span-3 h-9 px-2.5 rounded-lg border border-slate-200 bg-white min-w-0"
                    />
                    <input
                      type="number"
                      min={0}
                      value={v.priceFcfa}
                      onChange={(e) => handleUpdateVariant(idx, 'priceFcfa', e.target.value)}
                      placeholder="FCFA (0=demande)"
                      title="Prix en FCFA (0 = Prix sur demande)"
                      className="col-span-1 sm:col-span-2 h-9 px-2 rounded-lg border border-slate-200 bg-white min-w-0"
                    />
                    <input
                      type="number"
                      min={0}
                      value={v.oldPriceFcfa}
                      onChange={(e) => handleUpdateVariant(idx, 'oldPriceFcfa', e.target.value)}
                      placeholder="Barré"
                      title="Ancien prix barré (optionnel)"
                      className="col-span-1 sm:col-span-2 h-9 px-2 rounded-lg border border-slate-200 bg-white min-w-0"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveVariant(idx)}
                      className="col-span-2 sm:col-span-1 h-9 flex items-center justify-center gap-1 rounded-lg text-[#E31B23] bg-red-50 sm:bg-transparent hover:bg-red-100 cursor-pointer text-[11px] font-bold"
                      aria-label="Supprimer cette option"
                    >
                      <X className="w-4 h-4" />
                      <span className="sm:hidden">Retirer</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#009E49] hover:bg-[#007D3A] text-white text-xs font-bold cursor-pointer"
              >
                {editingForm.id ? 'Enregistrer les modifications' : 'Créer le produit'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl space-y-4 text-center my-auto">
            <h3 className="font-display font-bold text-lg text-[#14202C]">
              Supprimer ce produit ?
            </h3>
            <p className="text-xs text-slate-600">
              <strong>{deletingProduct.title}</strong> sera retiré de la boutique.
            </p>
            <div className="flex gap-2 justify-center pt-1">
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProduct(deletingProduct.id);
                  setDeletingProduct(null);
                }}
                className="px-4 py-2 rounded-xl bg-[#E31B23] hover:bg-[#B91C1C] text-white text-xs font-bold cursor-pointer"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl space-y-4 text-center my-auto">
            <h3 className="font-display font-bold text-lg text-[#14202C]">
              Réinitialiser le catalogue ?
            </h3>
            <p className="text-xs text-slate-600">
              Toutes vos modifications, ajouts et ruptures de stock locaux seront annulés.
            </p>
            <div className="flex gap-2 justify-center pt-1">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  resetCatalogToDefault();
                  setConfirmReset(false);
                }}
                className="px-4 py-2 rounded-xl bg-[#14202C] text-white text-xs font-bold cursor-pointer"
              >
                Réinitialiser
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
