import React, { useMemo, useState } from 'react';
import { Check, Plus, Search, Star, Users, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { BrandKey } from '../types/senpremium';
import { filterMarketplaceOffers } from '../utils/storeLogic';
import { BrandLogoMark } from '../components/BrandArtwork';

const SERVICES: Array<{ label: string; dotColor?: string; brand?: BrandKey }> = [
  { label: 'Tout' },
  { label: 'Netflix', dotColor: '#E50914', brand: 'netflix' },
  { label: 'Spotify', dotColor: '#1DB954', brand: 'spotify' },
  { label: 'Disney+', dotColor: '#0B2252', brand: 'disney' },
  { label: 'Prime', dotColor: '#00A8E1', brand: 'prime' },
  { label: 'Canva', dotColor: '#7D2AE8', brand: 'canva' },
  { label: 'YouTube', dotColor: '#FF0000', brand: 'youtube' },
];

export const MarketplacePage: React.FC = () => {
  const { marketplaceOffers, joinMarketplaceOffer, addMarketplaceOffer, formatMoney, user } = useStore();

  const [query, setQuery] = useState('');
  const [selectedService, setSelectedService] = useState('Tout');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [seatsOnly, setSeatsOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'popular' | 'new' | 'price-asc'>('popular');

  const [modalOpen, setModalOpen] = useState(false);
  const [newService, setNewService] = useState<string>('Netflix');
  const [newTitle, setNewTitle] = useState('');
  const [newSeats, setNewSeats] = useState('2');
  const [newPrice, setNewPrice] = useState('2200');
  const [newDesc, setNewDesc] = useState('');

  const filteredOffers = useMemo(
    () =>
      filterMarketplaceOffers(marketplaceOffers, {
        service: selectedService,
        query,
        verifiedOnly,
        seatsOnly,
        sortBy,
      }),
    [marketplaceOffers, selectedService, query, verifiedOnly, seatsOnly, sortBy]
  );

  const handlePublishOffer = (e: React.FormEvent) => {
    e.preventDefault();
    const svcMatch = SERVICES.find((s) => s.label === newService);
    const seats = Math.max(1, Math.min(6, Number(newSeats) || 2));
    const price = Math.max(500, Number(newPrice) || 2000);
    addMarketplaceOffer({
      serviceName: newService,
      brand: svcMatch?.brand ?? 'netflix',
      title: newTitle.trim() || `${newService} Premium · Partage vérifié`,
      hostName: user?.name ?? 'Membre Digital World BF',
      seatsTotal: seats + 1,
      seatsAvailable: seats,
      pricePerMonthFcfa: price,
      isPopular: true,
      description: newDesc.trim() || 'Places disponibles immédiatement, accès garanti toute la durée.',
    });
    setModalOpen(false);
    setNewTitle('');
    setNewDesc('');
  };

  return (
    <main className="bg-[#F8FBFF] min-h-screen pb-16">
      {/* Blue Header Search Container */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="rounded-3xl bg-gradient-to-r from-[#0082C8] to-[#00A8E8] px-6 py-8 sm:p-10 shadow-lg text-center space-y-4">
          <h1 className="font-display font-black text-2xl sm:text-3xl text-white">
            Marketplace des abonnements partagés
          </h1>
          <div className="max-w-xl mx-auto bg-white rounded-full px-4 py-1.5 shadow-md flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher Netflix, Spotify, Disney+..."
              aria-label="Rechercher une offre sur la marketplace"
              className="flex-1 py-2 text-sm text-[#14202C] placeholder:text-slate-400 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {SERVICES.map((svc) => {
            const active = selectedService === svc.label;
            return (
              <button
                key={svc.label}
                type="button"
                onClick={() => setSelectedService(svc.label)}
                className={`px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-2 border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#006CB5] text-white border-[#006CB5]'
                    : 'bg-white text-[#14202C] border-slate-200 hover:border-[#00A8E8]'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: active ? '#FFFFFF' : svc.dotColor ?? '#00A8E8' }}
                />
                <span>{svc.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setVerifiedOnly((v) => !v)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                verifiedOnly
                  ? 'bg-[#00A8E8] text-white border-[#00A8E8]'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              ✓ Vérifié
            </button>
            <button
              type="button"
              onClick={() => setSeatsOnly((v) => !v)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                seatsOnly
                  ? 'bg-[#00A8E8] text-white border-[#00A8E8]'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              Places dispo
            </button>
            <button
              type="button"
              onClick={() => setSortBy('popular')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                sortBy === 'popular'
                  ? 'bg-[#14202C] text-white border-[#14202C]'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              Populaire
            </button>
            <button
              type="button"
              onClick={() => setSortBy('new')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                sortBy === 'new'
                  ? 'bg-[#14202C] text-white border-[#14202C]'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              Nouveau
            </button>
            <button
              type="button"
              onClick={() => setSortBy('price-asc')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                sortBy === 'price-asc'
                  ? 'bg-[#14202C] text-white border-[#14202C]'
                  : 'bg-white text-slate-600 border-slate-200'
              }`}
            >
              Prix ↑
            </button>
          </div>

          <span className="text-xs font-semibold text-slate-500">
            {filteredOffers.length} offre{filteredOffers.length > 1 ? 's' : ''} disponible{filteredOffers.length > 1 ? 's' : ''}
          </span>
        </div>
      </section>

      {/* Offers Grid */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {filteredOffers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-10 text-center space-y-2">
            <p className="text-sm text-slate-500">Aucune offre disponible pour ce filtre.</p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="text-sm font-bold text-[#00A8E8] hover:underline cursor-pointer"
            >
              Vous avez un abonnement à partager ? Proposez-le ici →
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredOffers.map((offer) => (
              <article
                key={offer.id}
                className="bg-white rounded-2xl border border-slate-100 shadow-xs p-5 flex flex-col justify-between gap-4 hover:shadow-md transition-shadow"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <BrandLogoMark brand={offer.brand} size={38} />
                      <div>
                        <h2 className="font-display font-bold text-sm text-[#14202C] leading-snug">{offer.title}</h2>
                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                          <span>Par {offer.hostName}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-0.5 text-amber-500 font-bold">
                            <Star className="w-3 h-3 fill-amber-400" />
                            {offer.hostRating.toFixed(1)}
                          </span>
                        </div>
                      </div>
                    </div>
                    {offer.verified && (
                      <span className="text-[11px] font-bold text-emerald-600 inline-flex items-center gap-1 shrink-0">
                        <Check className="w-3.5 h-3.5" />
                        Vérifié
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{offer.description}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-display font-black text-lg text-[#14202C] tabular-nums">
                      {formatMoney(offer.pricePerMonthFcfa)}
                      <span className="text-xs font-medium text-slate-500"> / mois</span>
                    </p>
                    <p className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                      <Users className="w-3 h-3 text-[#00A8E8]" />
                      {offer.seatsAvailable} place{offer.seatsAvailable > 1 ? 's' : ''} dispo sur {offer.seatsTotal}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={offer.seatsAvailable <= 0}
                    onClick={() => joinMarketplaceOffer(offer.id)}
                    className="px-4 py-2.5 rounded-xl bg-[#00A8E8] hover:bg-[#0082B8] disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    {offer.seatsAvailable > 0 ? 'Rejoindre' : 'Complet'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Orange CTA Banner */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div className="rounded-2xl bg-gradient-to-r from-[#EA7808] to-[#F7941D] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md text-white">
          <div>
            <h2 className="font-display font-extrabold text-xl">Vous avez un abonnement ?</h2>
            <p className="text-sm text-white/90 mt-1">
              Proposez-le sur la marketplace et faites des économies chaque mois.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="px-6 py-3 rounded-full bg-white text-[#EA7808] hover:bg-orange-50 font-display font-bold text-sm inline-flex items-center gap-2 transition-colors shadow-sm cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Proposer une offre</span>
          </button>
        </div>
      </section>

      {/* Modal: Proposer une offre */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="propose-offer-title"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 id="propose-offer-title" className="font-display font-bold text-lg text-[#14202C]">
                Proposer un abonnement à partager
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Fermer"
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePublishOffer} className="space-y-3.5">
              <div>
                <label htmlFor="mp-service" className="block text-xs font-bold text-[#14202C] mb-1">
                  Plateforme
                </label>
                <select
                  id="mp-service"
                  value={newService}
                  onChange={(e) => setNewService(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {SERVICES.filter((s) => s.label !== 'Tout').map((s) => (
                    <option key={s.label} value={s.label}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="mp-title" className="block text-xs font-bold text-[#14202C] mb-1">
                  Titre de l'offre
                </label>
                <input
                  id="mp-title"
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ex: Netflix 4K Famille · 1 profil dédié"
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="mp-seats" className="block text-xs font-bold text-[#14202C] mb-1">
                    Places disponibles
                  </label>
                  <input
                    id="mp-seats"
                    type="number"
                    min={1}
                    max={6}
                    value={newSeats}
                    onChange={(e) => setNewSeats(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="mp-price" className="block text-xs font-bold text-[#14202C] mb-1">
                    Prix / mois (FCFA)
                  </label>
                  <input
                    id="mp-price"
                    type="number"
                    min={500}
                    step={100}
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="mp-desc" className="block text-xs font-bold text-[#14202C] mb-1">
                  Description
                </label>
                <textarea
                  id="mp-desc"
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Précisez la qualité (4K, HiFi...) et les règles de partage."
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#F7941D] hover:bg-[#E07B0A] text-white font-bold text-sm cursor-pointer"
              >
                Publier mon offre
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};
