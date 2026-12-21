import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Film,
  Flame,
  Monitor,
  Music,
  Percent,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { GENERATED_ASSETS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import type { CategorySlug } from '../types/senpremium';
import { filterProducts } from '../utils/storeLogic';
import { ProductArtwork } from '../components/BrandArtwork';
import { ProductCard } from '../components/ProductCard';

const CATEGORY_TILES: Array<{
  id: CategorySlug;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  highlight?: 'orange' | 'blue';
}> = [
  { id: 'streaming-video', label: 'Streaming', icon: Film },
  { id: 'musique', label: 'Musique', icon: Music },
  { id: 'logiciels', label: 'Logiciels', icon: Monitor },
  { id: 'securite', label: 'Sécurité', icon: ShieldCheck },
  { id: 'bons-plans', label: 'Bons plans', icon: Percent, highlight: 'orange' },
];

export const CatalogPage: React.FC<{
  initialCategory?: CategorySlug;
  initialPromoOnly?: boolean;
}> = ({ initialCategory = 'tous', initialPromoOnly = false }) => {
  const { navigate, route, products } = useStore();
  const params = new URLSearchParams(route.split('?')[1] ?? '');
  const urlQuery = params.get('q') ?? '';
  const urlPlatform = params.get('platform') ?? '';

  const [query, setQuery] = useState(urlQuery);
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug>(
    initialPromoOnly ? 'bons-plans' : initialCategory
  );
  const [selectedPlatform, setSelectedPlatform] = useState<string>(urlPlatform);
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'discount'>('popular');

  const popularScrollRef = useRef<HTMLDivElement>(null);

  const popularProducts = useMemo(() => products.filter((p) => p.isPopular), [products]);

  const filtered = useMemo(() => {
    return filterProducts(products, {
      query,
      category: selectedCategory,
      platform: selectedPlatform,
      promoOnly: initialPromoOnly,
      sortBy,
    });
  }, [products, query, selectedCategory, selectedPlatform, initialPromoOnly, sortBy]);

  return (
    <main className="bg-[#F8FBFF] min-h-screen pb-16">
      {/* Hero */}
      <section className="pt-10 pb-10 px-4 sm:px-6 lg:px-8 bg-[radial-gradient(ellipse_at_top_left,_rgba(247,148,29,0.12),_transparent_50%),radial-gradient(ellipse_at_top_right,_rgba(0,168,232,0.14),_transparent_55%)]">
        <div className="max-w-[1000px] mx-auto text-center space-y-5">
          <h1 className="font-display font-black text-3xl sm:text-5xl text-[#14202C] leading-[1.08]">
            Produits digitaux, abonnements{' '}
            <span className="block text-[#009E49]">&amp; services divers en ligne.</span>
          </h1>
          <p className="max-w-xl mx-auto text-sm sm:text-base text-slate-600">
            Streaming, TV &amp; VOD, musique, logiciels, IA et sécurité — choisissez une catégorie ou recherchez directement votre service.
          </p>

          {/* 4 Fanned Cards */}
          <div className="flex items-center justify-center -space-x-2.5 sm:-space-x-4 pt-2 px-1">
            {[
              { brand: 'iptv' as const, img: GENERATED_ASSETS.iptvBanner, rot: '-rotate-6' },
              { brand: 'netflix' as const, rot: '-rotate-2 z-10' },
              { brand: 'capcut' as const, rot: 'rotate-3 z-10' },
              { brand: 'canva' as const, rot: 'rotate-6' },
            ].map((item, idx) => (
              <div
                key={idx}
                className={`w-[78px] min-[400px]:w-24 sm:w-32 md:w-36 aspect-[16/10] rounded-xl sm:rounded-2xl overflow-hidden shadow-lg border-2 border-white bg-white transform ${item.rot}`}
              >
                <ProductArtwork brand={item.brand} imageUrl={item.img} compactMobile />
              </div>
            ))}
          </div>

          {/* Search Pill */}
          <div className="max-w-xl mx-auto bg-white rounded-full shadow-md border border-slate-100 p-1.5 flex items-center">
            <Search className="w-5 h-5 text-slate-400 ml-3 sm:ml-4 mr-2 shrink-0" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un produit..."
              aria-label="Filtrer les produits"
              className="flex-1 min-w-0 bg-transparent text-sm text-[#14202C] placeholder:text-slate-400 focus:outline-none py-2.5 pr-2 sm:pr-3"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="px-3 text-xs font-bold text-slate-400 hover:text-[#14202C] cursor-pointer"
              >
                Effacer
              </button>
            )}
            <span className="w-10 h-10 rounded-full bg-[#F7941D] text-white flex items-center justify-center shrink-0">
              <Search className="w-4 h-4" />
            </span>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {[
              { icon: Zap, color: 'text-[#F7941D]', label: 'Livraison instantanée' },
              { icon: ShieldCheck, color: 'text-[#00A8E8]', label: 'Paiement sécurisé' },
              { icon: Users, color: 'text-emerald-600', label: 'Chat d’assistance 7j/7' },
            ].map((b) => {
              const Icon = b.icon;
              return (
                <span
                  key={b.label}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-slate-200/80 text-xs font-bold text-[#14202C]"
                >
                  <Icon className={`w-3.5 h-3.5 ${b.color}`} />
                  {b.label}
                </span>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dual Promo Banners */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 grid grid-cols-1 lg:grid-cols-2 gap-5">
        <button
          type="button"
          onClick={() => navigate('/subscription/abonnement-iptv-premium')}
          className="relative rounded-3xl overflow-hidden bg-[#0F2417] min-h-[180px] flex items-center text-left p-5 sm:p-7 shadow-md cursor-pointer group"
        >
          <img
            src={GENERATED_ASSETS.iptvBanner}
            alt="TV & VOD (IPTV)"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-right opacity-85 group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F2417]/95 via-[#0F2417]/85 to-[#0F2417]/40 sm:to-transparent" />
          <div className="relative z-10 space-y-2 max-w-full sm:max-w-[78%]">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#F5B700]">TV &amp; VOD PREMIUM</p>
            <p className="font-display font-black text-xl sm:text-3xl text-white leading-tight">
              35 000+ chaînes <span className="block text-[#F5B700]">&amp; 250 000+ VOD.</span>
            </p>
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#009E49] text-white text-xs font-bold">
              Découvrir dès 2 500 FCFA <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setSelectedPlatform('');
            setSelectedCategory('logiciels');
          }}
          className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#0A1E32] via-[#103025] to-[#009E49] min-h-[180px] flex items-center text-left p-5 sm:p-7 shadow-md cursor-pointer group"
        >
          <Sparkles className="absolute right-8 top-1/2 -translate-y-1/2 w-28 h-28 text-white/10 group-hover:scale-110 transition-transform duration-300" />
          <div className="relative z-10 space-y-2 max-w-full sm:max-w-[82%] text-white">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#F5B700]">SERVICES DIGITAUX &amp; IA</p>
            <p className="font-display font-extrabold text-lg sm:text-xl leading-tight">
              Canva Pro, CapCut Pro, Google Gemini AI &amp; <span className="text-[#F5B700]">outils en ligne</span>
            </p>
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F5B700] text-[#14202C] text-xs font-extrabold">
              Voir les logiciels &amp; services <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </button>
      </section>

      {/* 6 Category Icon Tiles */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5">
          {CATEGORY_TILES.map((cat) => {
            const Icon = cat.icon;
            const active = selectedCategory === cat.id;
            const boxStyle =
              cat.highlight === 'orange'
                ? 'bg-orange-50 text-[#F7941D] border-orange-200'
                : cat.highlight === 'blue'
                ? 'bg-sky-50 text-[#00A8E8] border-sky-200'
                : active
                ? 'bg-[#00A8E8] text-white border-[#00A8E8]'
                : 'bg-white text-[#14202C] border-slate-100 hover:border-[#00A8E8]';

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedPlatform('');
                  setSelectedCategory((prev) => (prev === cat.id ? 'tous' : cat.id));
                }}
                className="flex flex-col items-center gap-2 group cursor-pointer"
              >
                <div
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border shadow-xs flex items-center justify-center transition-all ${boxStyle}`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <span
                  className={`text-xs font-semibold ${
                    active ? 'text-[#00A8E8] font-bold' : 'text-slate-600 group-hover:text-[#14202C]'
                  }`}
                >
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Plus Populaires Strip */}
      <section className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 pb-10 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-extrabold text-xl text-[#14202C] flex items-center gap-2">
            <span className="w-7 h-7 rounded-full bg-orange-100 text-[#F7941D] flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </span>
            <span>Plus Populaires</span>
          </h2>
          <button
            type="button"
            onClick={() => popularScrollRef.current?.scrollBy({ left: 320, behavior: 'smooth' })}
            className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#14202C] cursor-pointer"
          >
            <span>Voir tous</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div ref={popularScrollRef} className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-2 scroll-smooth">
          {popularProducts.slice(0, 8).map((p) => (
            <div key={p.id} className="shrink-0 w-[168px] min-[400px]:w-[190px] sm:w-[210px]">
              <ProductCard product={p} variant="grid" />
            </div>
          ))}
        </div>
      </section>

      {/* Full Filterable Catalog Grid */}
      <section className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 mr-1">
              {filtered.length} produit{filtered.length > 1 ? 's' : ''}
            </span>
            {selectedCategory !== 'tous' && (
              <button
                type="button"
                onClick={() => setSelectedCategory('tous')}
                className="px-3 py-1 rounded-full bg-sky-50 text-[#00A8E8] text-xs font-bold cursor-pointer"
              >
                Catégorie : {selectedCategory} ×
              </button>
            )}
            {selectedPlatform && (
              <button
                type="button"
                onClick={() => setSelectedPlatform('')}
                className="px-3 py-1 rounded-full bg-orange-50 text-[#F7941D] text-xs font-bold cursor-pointer"
              >
                Plateforme : {selectedPlatform} ×
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="catalog-sort" className="text-xs font-semibold text-slate-500">
              Trier par :
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="h-9 px-3 rounded-xl border border-slate-200 text-xs font-bold text-[#14202C] bg-white focus:outline-none focus:border-[#00A8E8]"
            >
              <option value="popular">Popularité</option>
              <option value="price-asc">Prix croissant</option>
              <option value="price-desc">Prix décroissant</option>
              <option value="discount">Meilleures remises</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center space-y-3">
            <p className="font-display font-bold text-lg text-[#14202C]">Aucun produit ne correspond à votre recherche.</p>
            <p className="text-sm text-slate-500">Essayez un autre mot-clé ou réinitialisez les filtres.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('tous');
                setSelectedPlatform('');
              }}
              className="px-5 py-2.5 rounded-xl bg-[#00A8E8] text-white text-xs font-bold cursor-pointer"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} variant="grid" />
            ))}
          </div>
        )}
      </section>
    </main>
  );
};
