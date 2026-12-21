import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Flame,
  MessageCircle,
  PiggyBank,
  Search,
  ShieldCheck,
  Star,
  Zap,
} from 'lucide-react';
import { GENERATED_ASSETS } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { BrandLogoMark, DigitalWorldLogo, ProductArtwork } from '../components/BrandArtwork';
import { ProductCard } from '../components/ProductCard';

const HERO_CARDS = [
  {
    id: 'capcut-pro-1m',
    title: 'CapCut Pro – Abonnement 1 Mois',
    brand: 'capcut' as const,
    rotate: '-rotate-12 translate-y-4',
    z: 'z-10',
  },
  {
    id: 'chatgpt-plus-1m',
    title: 'ChatGPT Plus – 1 Mois (Apple Pay Stable)',
    brand: 'openai' as const,
    rotate: '-rotate-6 translate-y-1',
    z: 'z-20',
  },
  {
    id: 'abonnement-iptv-premium',
    title: 'Abonnement TV & VOD Premium (IPTV)',
    brand: 'iptv' as const,
    imageUrl: GENERATED_ASSETS.iptvBanner,
    rotate: 'rotate-0 -translate-y-2 scale-105',
    z: 'z-30',
  },
  {
    id: 'netflix-1m-4k-global',
    title: 'Netflix 1 Mois – 4K UHD (1 écran · Global)',
    brand: 'netflix' as const,
    rotate: 'rotate-6 translate-y-1',
    z: 'z-20',
  },
  {
    id: 'canva-pro-team-edu-1y',
    title: 'Canva Pro Team Edu Invite – 1 An (Garantie complète)',
    brand: 'canva' as const,
    rotate: 'rotate-12 translate-y-4',
    z: 'z-10',
  },
];

const HOW_IT_WORKS_JOIN = [
  {
    num: '01',
    title: 'Compte & Choix',
    desc: 'Créez votre compte et choisissez le produit digital, l’abonnement ou le service en ligne qui vous convient sur Digital World BF.',
    bg: 'bg-[#F3EFFE]',
    badge: 'bg-[#A855F7]',
  },
  {
    num: '02',
    title: 'Paiement Mobile Money',
    desc: 'Sélectionnez votre pays et payez via Orange Money Burkina, Moov Money Burkina ou Wave Burkina.',
    bg: 'bg-[#FEF6E0]',
    badge: 'bg-[#F5B700]',
  },
  {
    num: '03',
    title: 'Validation & Notification',
    desc: 'Nous vérifions votre paiement puis vous recevez une notification en temps réel sur votre compte.',
    bg: 'bg-[#FEECEB]',
    badge: 'bg-[#E31B23]',
  },
  {
    num: '04',
    title: 'Livraison',
    desc: 'Votre produit est soumis par notre équipe et livré simultanément sur le site et dans votre boîte e-mail.',
    bg: 'bg-[#E6F8F5]',
    badge: 'bg-[#009E49]',
  },
];

export const HomePage: React.FC = () => {
  const { navigate, formatMoney, reviews, products } = useStore();
  const [heroSearch, setHeroSearch] = useState('');

  const platformScrollRef = useRef<HTMLDivElement>(null);
  const recommendedScrollRef = useRef<HTMLDivElement>(null);
  const discoverScrollRef = useRef<HTMLDivElement>(null);
  const reviewScrollRef = useRef<HTMLDivElement>(null);

  const recommendedProducts = products.filter((p) => p.isRecommended);
  const dealProducts = products.filter((p) => p.isDeal).slice(0, 4);
  const discoverProducts = products.filter((p) => p.isPopular).slice(0, 12);

  const dynamicPlatforms = React.useMemo(() => {
    const map = new Map<string, { id: string; name: string; brand: (typeof products)[number]['brand']; offerCount: number }>();
    for (const p of products) {
      const existing = map.get(p.platformName);
      if (existing) {
        existing.offerCount += 1;
      } else {
        map.set(p.platformName, {
          id: p.platformName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          name: p.platformName,
          brand: p.brand,
          offerCount: 1,
        });
      }
    }
    return Array.from(map.values());
  }, [products]);

  const scrollRow = (ref: React.RefObject<HTMLDivElement | null>, dir: 1 | -1) => {
    ref.current?.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/produits${heroSearch.trim() ? `?q=${encodeURIComponent(heroSearch.trim())}` : ''}`);
  };

  const activeSteps = HOW_IT_WORKS_JOIN;

  return (
    <main className="overflow-x-hidden">
      {/* 1. HERO SECTION */}
      <section className="relative pt-10 pb-14 px-4 sm:px-6 lg:px-8 bg-[radial-gradient(ellipse_at_top_left,_rgba(245,183,0,0.14),_transparent_50%),radial-gradient(ellipse_at_top_right,_rgba(0,158,73,0.13),_transparent_55%)]">
        <div className="max-w-[1100px] mx-auto text-center space-y-6">
          <h1 className="font-display font-black text-3xl sm:text-5xl lg:text-[54px] text-[#14202C] tracking-tight leading-[1.08] text-balance">
            Produits digitaux, abonnements
            <span className="block text-[#009E49] mt-1">&amp; services divers en ligne.</span>
          </h1>
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-600 leading-relaxed">
            Service de vente de produits digitaux, abonnements (TV &amp; VOD, Netflix, Prime Video, Canva Pro, CapCut, IA, VPN…) et services divers en ligne. Payez par Orange Money, Moov Money ou Wave Burkina, suivez la validation sur votre compte et recevez votre commande sur le site et par e-mail.
          </p>

          {/* 5 Fanned Featured Cards */}
          <ul
            aria-label="Produits à la une"
            className="pt-4 pb-2 flex items-center justify-center -space-x-2 min-[420px]:-space-x-2.5 sm:-space-x-4 max-w-3xl mx-auto px-1 sm:px-2"
          >
            {HERO_CARDS.map((card) => (
              <li key={card.id} className={`transition-transform duration-200 hover:-translate-y-3 hover:z-40 ${card.z}`}>
                <button
                  type="button"
                  onClick={() => navigate(`/subscription/${card.id}`)}
                  aria-label={`${card.title} — voir le produit`}
                  className={`w-[62px] min-[400px]:w-[76px] sm:w-[116px] md:w-[136px] lg:w-44 aspect-[16/10] rounded-xl sm:rounded-2xl shadow-xl overflow-hidden border-2 border-white transform ${card.rotate} cursor-pointer bg-white`}
                >
                  <ProductArtwork brand={card.brand} title={card.title} imageUrl={card.imageUrl} compactMobile />
                </button>
              </li>
            ))}
          </ul>

          {/* Hero Search Bar */}
          <form
            onSubmit={handleHeroSearch}
            role="search"
            className="max-w-xl mx-auto bg-white rounded-full shadow-[0_10px_35px_rgba(20,32,44,0.09)] border border-slate-100 p-1.5 flex items-center"
          >
            <Search className="w-5 h-5 text-slate-400 ml-3 sm:ml-4 mr-2 shrink-0" />
            <input
              type="search"
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
              placeholder="Rechercher un produit..."
              aria-label="Rechercher un produit"
              className="flex-1 min-w-0 bg-transparent text-sm text-[#14202C] placeholder:text-slate-400 focus:outline-none py-2.5 pr-2 sm:pr-3"
            />
            <button
              type="submit"
              aria-label="Lancer la recherche"
              className="w-11 h-11 rounded-full bg-[#009E49] hover:bg-[#007D3A] text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* 3 Trust Badges */}
          <ul aria-label="Nos engagements" className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {[
              { icon: Zap, color: 'text-[#E31B23]', label: 'Validation rapide' },
              { icon: CreditCard, color: 'text-[#009E49]', label: 'Orange · Moov · Wave BF' },
              { icon: MessageCircle, color: 'text-emerald-700', label: 'Chat d’assistance 7j/7' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.label}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-slate-200/80 shadow-xs text-xs font-bold text-[#14202C]"
                >
                  <Icon className={`w-3.5 h-3.5 ${item.color}`} />
                  <span>{item.label}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* 2. PROMO BANNERS (TV & VOD IPTV + SERVICES DIGITAUX) */}
      <section aria-label="Offres et nouveautés" className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1160px] mx-auto space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* IPTV Highlight Banner */}
            <a
              href="/subscription/abonnement-iptv-premium"
              onClick={(e) => {
                e.preventDefault();
                navigate('/subscription/abonnement-iptv-premium');
              }}
              aria-label="Abonnement TV & VOD Premium dès 2 500 FCFA"
              className="group relative rounded-3xl overflow-hidden bg-[#0A1E32] min-h-[240px] flex items-center shadow-lg"
            >
              <img
                src={GENERATED_ASSETS.iptvBanner}
                alt="Abonnement TV & VOD Premium sur Smart TV"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-right opacity-85 group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0A1E32]/95 via-[#0A1E32]/85 to-[#0A1E32]/40 sm:to-transparent" />
              <div className="relative z-10 p-5 sm:p-8 max-w-full sm:max-w-[78%] lg:max-w-[72%] space-y-2.5 text-white">
                <span className="text-[11px] font-bold tracking-widest uppercase text-[#F5B700]">
                  TV &amp; VOD (IPTV)
                </span>
                <div className="font-display font-extrabold text-xl sm:text-2xl leading-tight">
                  35 000+ chaînes &amp; 250 000+ films à la demande
                </div>
                <p className="text-xs text-slate-200 leading-snug">
                  Serveur stable compatible Smart TV, Android, iOS et PC. Formules de 1 à 12 mois.
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-2.5">
                  <span className="px-3 py-1 rounded-lg bg-white text-[#14202C] text-xs font-extrabold tabular-nums">
                    Dès 2 500 FCFA
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#009E49] text-white text-xs font-extrabold">
                    Voir l’offre
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </a>

            {/* Digital Subscriptions & Services Banner */}
            <a
              href="/products/products-category/logiciels"
              onClick={(e) => {
                e.preventDefault();
                navigate('/products/products-category/logiciels');
              }}
              aria-label="Découvrir les abonnements logiciels, IA et services en ligne"
              className="group relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#007D3A] via-[#009E49] to-[#0A5C36] min-h-[240px] flex items-center shadow-lg"
            >
              <div className="relative z-10 p-5 sm:p-8 max-w-full sm:max-w-[82%] space-y-3 text-white">
                <span className="text-[11px] font-bold tracking-widest uppercase text-[#F5B700]">
                  SERVICES DIGITAUX EN LIGNE
                </span>
                <div className="font-display font-black text-2xl sm:text-3xl leading-tight">
                  Streaming, création, IA &amp; sécurité réunis.
                </div>
                <p className="text-xs sm:text-sm text-emerald-50/95 leading-snug">
                  Canva Pro, CapCut Pro, Google Gemini AI, Surfshark VPN, Netflix, Prime Video et plus encore.
                </p>
                <span className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#14202C] text-xs font-extrabold group-hover:bg-amber-50 transition-colors">
                  Explorer les services
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </a>
          </div>

          <div className="text-center pt-1">
            <a
              href="/produits"
              onClick={(e) => {
                e.preventDefault();
                navigate('/produits');
              }}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#F7941D] hover:bg-[#E07B0A] text-white font-display font-bold text-sm shadow-md transition-colors"
            >
              <span>Voir tous les produits</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 3. EXPLORER PAR PLATES-FORMES */}
      <section className="py-10 px-4 sm:px-6 lg:px-8 bg-[#FFF6EE]">
        <div className="max-w-[1220px] mx-auto space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#14202C]">
                Explorer par plates-formes
              </h2>
              <div className="w-10 h-1 rounded-full bg-[#F7941D] mt-1.5" />
            </div>
            <a
              href="/produits"
              onClick={(e) => {
                e.preventDefault();
                navigate('/produits');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#14202C] hover:border-[#00A8E8] transition-colors whitespace-nowrap"
            >
              <span>Voir tous</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="relative">
            <div ref={platformScrollRef} className="flex gap-4 overflow-x-auto no-scrollbar pb-2 scroll-smooth">
              {dynamicPlatforms.map((plat) => (
                <button
                  key={plat.id}
                  type="button"
                  onClick={() => navigate(`/produits?platform=${encodeURIComponent(plat.name)}`)}
                  className="shrink-0 w-36 bg-white rounded-2xl p-4 border border-slate-100 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col items-center text-center gap-2 cursor-pointer"
                >
                  <BrandLogoMark brand={plat.brand} size={42} />
                  <div>
                    <p className="font-display font-bold text-sm text-[#14202C]">{plat.name}</p>
                    <p className="text-xs text-slate-500">
                      {plat.offerCount} offre{plat.offerCount > 1 ? 's' : ''}
                    </p>
                  </div>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => scrollRow(platformScrollRef, 1)}
              aria-label="Plates-formes suivantes"
              className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 translate-x-3 w-10 h-10 rounded-full bg-white shadow-lg border border-slate-100 items-center justify-center text-[#14202C] hover:text-[#00A8E8] cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </section>

      {/* 4. RECOMMANDÉ POUR VOUS */}
      <section aria-label="Recommandé pour vous" className="py-12 px-4 sm:px-6 lg:px-8 bg-[#F8FBFF]">
        <div className="max-w-[1220px] mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#14202C]">
              Recommandé pour vous
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollRow(recommendedScrollRef, -1)}
                aria-label="Produits précédents"
                className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[#14202C] hover:border-[#00A8E8] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollRow(recommendedScrollRef, 1)}
                aria-label="Produits suivants"
                className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[#14202C] hover:border-[#00A8E8] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div ref={recommendedScrollRef} className="flex gap-4 overflow-x-auto no-scrollbar pb-2 scroll-smooth">
            {recommendedProducts.map((product) => (
              <div key={product.id} className="shrink-0 w-[168px] min-[400px]:w-[190px] sm:w-[225px]">
                <ProductCard product={product} variant="carousel" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. BONS PLANS DU MOMENT */}
      <section aria-label="Bons plans du moment" className="py-12 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-[1220px] mx-auto space-y-6">
          <div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#14202C] flex items-center gap-2">
              <Flame className="w-6 h-6 text-[#F7941D]" />
              <span>Bons plans du moment</span>
            </h2>
            <p className="text-sm text-slate-500 mt-1">Profitez de nos offres sur une sélection de produits.</p>
          </div>

          <div className="grid grid-cols-1 min-[520px]:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {dealProducts.map((deal) => {
              const savings = (deal.oldPriceFcfa ?? deal.priceFcfa) - deal.priceFcfa;
              return (
                <div
                  key={deal.id}
                  className="relative bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 flex flex-col items-center text-center justify-between gap-4 hover:shadow-md transition-shadow"
                >
                  {deal.discountPercent && (
                    <span className="absolute top-3.5 left-3.5 px-2.5 py-0.5 rounded-full bg-orange-50 text-[#F7941D] text-xs font-extrabold tabular-nums">
                      -{deal.discountPercent} %
                    </span>
                  )}

                  <div className="w-24 h-16 mt-2">
                    <ProductArtwork brand={deal.brand} title={deal.title} imageUrl={deal.imageUrl} />
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display font-bold text-sm text-[#14202C] line-clamp-2 min-h-[2.5rem]">
                      {deal.title}
                    </h3>
                    {deal.region && (
                      <p className="text-xs text-slate-500">
                        {deal.region} · {deal.denomination}
                      </p>
                    )}
                    <div className="flex items-baseline justify-center gap-2">
                      {deal.oldPriceFcfa && (
                        <span className="text-xs text-slate-400 line-through tabular-nums">
                          {formatMoney(deal.oldPriceFcfa)}
                        </span>
                      )}
                      <span className="font-display font-black text-lg text-[#14202C] tabular-nums">
                        {formatMoney(deal.priceFcfa)}
                      </span>
                    </div>
                    {savings > 0 && (
                      <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold tabular-nums">
                        Économisez {formatMoney(savings)}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/subscription/${deal.id}`)}
                    className="w-full py-2.5 rounded-xl bg-[#F7941D] hover:bg-[#E07B0A] text-white font-bold text-xs transition-colors cursor-pointer"
                  >
                    Profiter de l'offre
                  </button>
                </div>
              );
            })}
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => navigate('/promotions')}
              className="text-sm font-bold text-[#00439C] hover:text-[#00A8E8] transition-colors cursor-pointer"
            >
              Voir toutes les offres
            </button>
          </div>
        </div>
      </section>



      {/* 8. DÉCOUVREZ NOS PRODUITS */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 bg-[#F8FBFF]">
        <div className="max-w-[1220px] mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#14202C] flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-sky-100 text-[#00A8E8] flex items-center justify-center text-sm shrink-0">
                🧭
              </span>
              <span>Découvrez nos produits</span>
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollRow(discoverScrollRef, -1)}
                aria-label="Précédent"
                className="hidden sm:flex w-9 h-9 rounded-full bg-white border border-slate-200 items-center justify-center text-[#14202C] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollRow(discoverScrollRef, 1)}
                aria-label="Suivant"
                className="hidden sm:flex w-9 h-9 rounded-full bg-white border border-slate-200 items-center justify-center text-[#14202C] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/produits')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#14202C] hover:border-[#00A8E8] cursor-pointer whitespace-nowrap"
              >
                <span>Voir tout</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div ref={discoverScrollRef} className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-2 scroll-smooth">
            {discoverProducts.map((product) => (
              <div key={product.id} className="shrink-0 w-[168px] min-[400px]:w-[190px] sm:w-[220px]">
                <ProductCard product={product} variant="carousel" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. ILS NOUS FONT CONFIANCE */}
      <section aria-label="Avis clients" className="py-12 px-4 sm:px-6 lg:px-8 bg-[#F8FBFF]">
        <div className="max-w-[1220px] mx-auto space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#14202C] flex items-center gap-2">
                <span>Ils nous font confiance</span>
                <Star className="w-5 h-5 fill-[#F5B700] text-[#F5B700]" aria-hidden="true" />
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Découvrez les expériences de nos clients après leurs achats sur Digital World BF.
              </p>
            </div>
            <button
              type="button"
              onClick={() => scrollRow(reviewScrollRef, 1)}
              aria-label="Avis suivants"
              className="w-10 h-10 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-[#14202C] hover:text-[#00A8E8] cursor-pointer shrink-0"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div ref={reviewScrollRef} className="flex gap-5 overflow-x-auto no-scrollbar pb-2 scroll-smooth">
            {reviews.map((rev) => (
              <article
                key={rev.id}
                className="shrink-0 w-[min(86vw,320px)] sm:w-[360px] bg-white rounded-2xl border border-slate-100 shadow-xs p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center font-display font-extrabold text-sm text-[#14202C] shrink-0"
                      style={{ backgroundColor: rev.avatarBg }}
                    >
                      {rev.author.charAt(0)}
                    </div>
                    <div>
                      <p className="font-display font-bold text-sm text-[#14202C]">{rev.author}</p>
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <time>{rev.date}</time>
                        <div className="flex items-center text-amber-400" aria-label={`${rev.rating} sur 5`}>
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${i < rev.rating ? 'fill-amber-400' : 'text-slate-200'}`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-[#14202C] leading-relaxed">{rev.comment}</p>
                </div>

                <a
                  href={`/subscription/${rev.productId}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/subscription/${rev.productId}`);
                  }}
                  className="pt-3 border-t border-slate-100 flex items-center gap-3 group"
                >
                  <BrandLogoMark brand={rev.brand} size={32} />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#14202C] group-hover:text-[#00A8E8] truncate">
                      {rev.productTitle}
                    </p>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
                      <span>{rev.productReviewCount} avis</span>
                      <span className="text-emerald-600 inline-flex items-center gap-0.5 font-semibold">
                        <CheckCircle2 className="w-3 h-3" />
                        Achat vérifié
                      </span>
                    </p>
                  </div>
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 10. COMMENT ÇA MARCHE ? */}
      <section className="py-14 px-4 sm:px-6 lg:px-8 bg-[#F8FBFF]">
        <div className="max-w-[1100px] mx-auto space-y-8">
          <div className="text-center space-y-1.5">
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#14202C]">
              Comment ça marche ?
            </h2>
            <p className="text-sm text-slate-500">En seulement 4 étapes simples</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {activeSteps.map((st) => (
              <div key={st.num} className={`${st.bg} rounded-2xl p-6 space-y-3`}>
                <span
                  className={`${st.badge} text-white w-9 h-9 rounded-full inline-flex items-center justify-center font-display font-extrabold text-sm`}
                >
                  {st.num}
                </span>
                <h3 className="font-display font-extrabold text-lg text-[#14202C]">{st.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{st.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. À PROPOS DE NOUS */}
      <section className="py-14 px-4 sm:px-6 lg:px-8 bg-[#FFF2EA]">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Hub-and-spoke ecosystem SVG diagram */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-[min(100%,280px)] sm:w-80 aspect-square flex items-center justify-center">
              <svg viewBox="0 0 320 320" className="w-full h-full" aria-hidden="true">
                {[
                  [160, 160, 75, 70],
                  [160, 160, 250, 95],
                  [160, 160, 65, 200],
                  [160, 160, 130, 260],
                  [160, 160, 235, 235],
                  [160, 160, 185, 55],
                  [160, 160, 40, 130],
                  [160, 160, 275, 165],
                ].map(([x1, y1, x2, y2], idx) => (
                  <line key={idx} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#CBD5E1" strokeWidth="1.5" />
                ))}
                <circle cx="75" cy="70" r="30" fill="#E50914" />
                <text x="75" y="74" textAnchor="middle" fill="#FFF" fontSize="11" fontWeight="800">
                  Netflix
                </text>
                <circle cx="250" cy="95" r="32" fill="#4285F4" />
                <text x="250" y="99" textAnchor="middle" fill="#FFF" fontSize="11" fontWeight="800">
                  Gemini
                </text>
                <circle cx="65" cy="200" r="30" fill="#00C4CC" />
                <text x="65" y="204" textAnchor="middle" fill="#FFF" fontSize="10" fontWeight="800">
                  Canva
                </text>
                <circle cx="130" cy="260" r="24" fill="#0A1E32" />
                <text x="130" y="264" textAnchor="middle" fill="#FFF" fontSize="10" fontWeight="800">
                  IPTV
                </text>
                <circle cx="235" cy="235" r="28" fill="#0F172A" />
                <text x="235" y="239" textAnchor="middle" fill="#FFF" fontSize="9.5" fontWeight="800">
                  ChatGPT
                </text>
                <circle cx="185" cy="55" r="22" fill="#00A8E8" />
                <text x="185" y="59" textAnchor="middle" fill="#FFF" fontSize="9" fontWeight="800">
                  Prime
                </text>
                <circle cx="40" cy="130" r="20" fill="#18181B" />
                <text x="40" y="134" textAnchor="middle" fill="#FFF" fontSize="8" fontWeight="800">
                  CapCut
                </text>
                <circle cx="275" cy="165" r="19" fill="#0D9488" />
                <text x="275" y="169" textAnchor="middle" fill="#FFF" fontSize="8" fontWeight="800">
                  VPN
                </text>
              </svg>
              <div className="absolute w-24 h-24 rounded-full bg-white shadow-lg flex items-center justify-center p-2">
                <DigitalWorldLogo variant="stacked" className="h-16" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display font-black text-3xl sm:text-4xl text-[#009E49] inline-block relative">
              À propos de Nous
              <span className="block h-1.5 w-full bg-gradient-to-r from-[#E31B23] via-[#F5B700] to-[#009E49] rounded-full mt-1" />
            </h2>
            <p className="text-sm sm:text-base text-[#14202C] leading-relaxed">
              Digital World BF est un service de vente de produits digitaux, d’abonnements (TV &amp; VOD, Netflix, Prime
              Video, ChatGPT, Canva Pro, CapCut Pro, Google Gemini AI, VPN…) et de services divers en ligne au
              Burkina Faso, Côte d’Ivoire, Sénégal, Bénin, Mali, Guinée Conakry et Togo. Paiement sécurisé par Orange Money,
              Moov Money, Wave Burkina, Binance Pay, Bybit Pay et USDT (BEP20).
            </p>
          </div>
        </div>
      </section>

      {/* 13. 3 VALUE PROPOSITIONS */}
      <section className="py-14 px-4 sm:px-6 lg:px-8 bg-[#F4FBF6]">
        <div className="max-w-[1100px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl bg-[#E6F6EC] p-7 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#009E49] text-white mx-auto flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-display font-extrabold text-base text-[#14202C]">Garantie de service</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Chaque commande effectuée sur notre site bénéficie d'une garantie pour la durée payée. En cas de problème,
              notre équipe effectuera une analyse détaillée et, si nécessaire, un remboursement sera effectué.
            </p>
          </div>

          <div className="rounded-2xl bg-[#009E49] text-white p-7 text-center space-y-3 shadow-lg">
            <div className="w-12 h-12 rounded-full bg-white text-[#009E49] mx-auto flex items-center justify-center">
              <CreditCard className="w-6 h-6" />
            </div>
            <h3 className="font-display font-extrabold text-base">Paiement sécurisé</h3>
            <p className="text-xs sm:text-sm text-white/95 leading-relaxed">
              Chaque paiement Orange Money, Moov Money ou Wave Burkina est vérifié avant livraison. Vous suivez chaque
              étape en direct depuis votre compte et recevez une notification à chaque mise à jour.
            </p>
          </div>

          <div className="rounded-2xl bg-[#E6F6EC] p-7 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#009E49] text-white mx-auto flex items-center justify-center">
              <PiggyBank className="w-6 h-6" />
            </div>
            <h3 className="font-display font-extrabold text-base text-[#14202C]">Économie garantie</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Avec Digital World BF, dépensez moins et profitez davantage. Réalisez des économies allant jusqu'à 60% sur vos
              abonnements.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};
