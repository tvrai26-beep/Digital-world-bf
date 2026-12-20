import React, { useMemo, useState } from 'react';
import { Lock, Zap } from 'lucide-react';
import { GAME_RECHARGE_TITLES } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import {
  calculateRechargePriceFcfa,
  RECHARGE_PRESET_PRICES_FR,
  type RechargePlatform,
  type RechargeRegion,
} from '../utils/storeLogic';
import { BrandLogoMark } from './BrandArtwork';

const REGIONS: Array<{ id: RechargeRegion; flag: string; currencySymbol: string }> = [
  { id: 'France', flag: '🇫🇷', currencySymbol: '€' },
  { id: 'USA', flag: '🇺🇸', currencySymbol: '$' },
  { id: 'Canada', flag: '🇨🇦', currencySymbol: '$ CAD' },
  { id: 'Italie', flag: '🇮🇹', currencySymbol: '€' },
  { id: 'Turquie', flag: '🇹🇷', currencySymbol: '€' },
];

const PRESET_AMOUNTS = [10, 20, 25, 30, 50, 60, 80, 100, 150, 200];

export const RechargePlayStationWidget: React.FC = () => {
  const { addToCart, formatMoney } = useStore();
  const [platform, setPlatform] = useState<RechargePlatform>('playstation');
  const [region, setRegion] = useState<RechargeRegion>('France');
  const [selectedAmount, setSelectedAmount] = useState<number>(10);
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [customAmount, setCustomAmount] = useState<string>('40');

  const regionObj = REGIONS.find((r) => r.id === region) ?? REGIONS[0];
  const activeAmount = isCustomMode ? Math.max(10, Math.min(300, Number(customAmount) || 10)) : selectedAmount;
  const totalFcfa = useMemo(
    () => calculateRechargePriceFcfa(platform, region, activeAmount),
    [platform, region, activeAmount]
  );

  const labelTitle =
    platform === 'playstation'
      ? `PlayStation Network (PSN) ${activeAmount}${regionObj.currencySymbol === '€' ? '€' : '$'} (${region})`
      : `Apple iTunes ${activeAmount}${regionObj.currencySymbol === '€' ? '€' : '$'} (${region})`;

  const handleBuyNow = () => {
    addToCart(
      {
        productId: `${platform}-${region.toLowerCase()}-${activeAmount}`,
        title: labelTitle,
        brand: platform === 'playstation' ? 'playstation' : 'itunes',
        region,
        variantLabel: `Code Digital ${activeAmount}${regionObj.currencySymbol === '€' ? '€' : '$'}`,
        unitPriceFcfa: totalFcfa,
        quantity: 1,
      },
      true
    );
  };

  return (
    <section aria-label="Recharge PlayStation et App Store" className="py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[920px] mx-auto bg-white rounded-3xl border border-slate-100 shadow-[0_14px_45px_rgba(20,32,44,0.08)] p-6 sm:p-8 space-y-6">
        <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#14202C]">
          {platform === 'playstation' ? 'Recharge PlayStation' : 'Recharge App Store & iTunes'}
        </h2>

        {/* Platform Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-slate-100">
          <button
            type="button"
            onClick={() => setPlatform('playstation')}
            className={`py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              platform === 'playstation'
                ? 'bg-white text-[#14202C] shadow-xs'
                : 'text-slate-600 hover:text-[#14202C]'
            }`}
          >
            <BrandLogoMark brand="playstation" size={20} />
            <span>PlayStation</span>
          </button>
          <button
            type="button"
            onClick={() => setPlatform('itunes')}
            className={`py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              platform === 'itunes'
                ? 'bg-white text-[#14202C] shadow-xs'
                : 'text-slate-600 hover:text-[#14202C]'
            }`}
          >
            <BrandLogoMark brand="itunes" size={20} />
            <span>App Store &amp; iTunes</span>
          </button>
        </div>

        {/* Region Selector */}
        <div className="space-y-2.5">
          <p className="text-[11px] font-bold tracking-wider uppercase text-slate-500">
            RÉGION DE TON COMPTE
          </p>
          <div className="flex flex-wrap gap-2">
            {REGIONS.map((r) => {
              const active = region === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRegion(r.id)}
                  className={`px-4 py-2 rounded-full border text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#00A8E8] bg-sky-50 text-[#14202C]'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span aria-hidden="true">{r.flag}</span>
                  <span>{r.id}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Amount Grid */}
        <div className="space-y-2.5">
          <p className="text-[11px] font-bold tracking-wider uppercase text-slate-500">MONTANT</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5">
            {PRESET_AMOUNTS.map((amount) => {
              const active = !isCustomMode && selectedAmount === amount;
              const priceFcfa = calculateRechargePriceFcfa(platform, region, amount);
              const isPromo = platform === 'playstation' && region === 'France' && RECHARGE_PRESET_PRICES_FR[amount]?.promo;
              return (
                <button
                  key={amount}
                  type="button"
                  onClick={() => {
                    setIsCustomMode(false);
                    setSelectedAmount(amount);
                  }}
                  className={`relative py-2.5 px-2 rounded-xl border text-center transition-all cursor-pointer ${
                    active
                      ? 'border-[#00A8E8] bg-sky-50/70 ring-1 ring-[#00A8E8]'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  {isPromo && (
                    <span className="absolute -top-2 right-1.5 px-1.5 py-0.2 rounded bg-[#F7941D] text-white text-[9px] font-bold">
                      Promo
                    </span>
                  )}
                  <div className="font-display font-extrabold text-sm text-[#14202C]">
                    {amount}
                    {regionObj.currencySymbol === '€' ? '€' : '$'}
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">{formatMoney(priceFcfa)}</div>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setIsCustomMode(true)}
              className={`py-2.5 px-2 rounded-xl border text-center transition-all cursor-pointer ${
                isCustomMode
                  ? 'border-[#00A8E8] bg-sky-50/70 ring-1 ring-[#00A8E8]'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="font-display font-extrabold text-xs text-[#14202C]">
                10 - 300 {regionObj.currencySymbol === '€' ? '€' : '$'}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">Saisir le montant</div>
            </button>
          </div>

          {isCustomMode && (
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <label htmlFor="custom-recharge-amount" className="text-xs font-semibold text-slate-600">
                Montant personnalisé (entre 10 et 300) :
              </label>
              <input
                id="custom-recharge-amount"
                type="number"
                min={10}
                max={300}
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="w-28 h-10 px-3 rounded-xl border border-[#00A8E8] text-sm font-bold text-[#14202C] tabular-nums focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Summary & CTA */}
        <div className="pt-5 border-t border-dashed border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-[#14202C]">{labelTitle}</p>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">TOTAL</p>
            <p className="font-display font-black text-2xl text-[#14202C] tabular-nums">
              {formatMoney(totalFcfa)}
            </p>
          </div>

          <button
            type="button"
            onClick={handleBuyNow}
            className="px-7 py-3.5 rounded-full bg-[#F7941D] hover:bg-[#E07B0A] text-white font-display font-bold text-sm transition-colors shadow-md cursor-pointer whitespace-nowrap"
          >
            Acheter maintenant
          </button>
        </div>

        <p className="text-center text-xs text-slate-500 flex items-center justify-center gap-2">
          <Lock className="w-3.5 h-3.5 text-slate-400" />
          <span>Paiement sécurisé</span>
          <span aria-hidden="true">·</span>
          <Zap className="w-3.5 h-3.5 text-[#F7941D]" />
          <span>Livré sur votre compte et par e-mail après validation</span>
        </p>
      </div>
    </section>
  );
};

export const RechargeGameIdWidget: React.FC = () => {
  const { addToCart, formatMoney, navigate, showToast } = useStore();
  const [selectedGameId, setSelectedGameId] = useState<string>(GAME_RECHARGE_TITLES[0].id);
  const [selectedPackId, setSelectedPackId] = useState<string>(GAME_RECHARGE_TITLES[0].packs[0].id);
  const [playerId, setPlayerId] = useState<string>('');
  const [showAllPacks, setShowAllPacks] = useState<boolean>(false);

  const activeGame = GAME_RECHARGE_TITLES.find((g) => g.id === selectedGameId) ?? GAME_RECHARGE_TITLES[0];
  const visiblePacks = showAllPacks ? activeGame.packs : activeGame.packs.slice(0, 6);
  const activePack = activeGame.packs.find((p) => p.id === selectedPackId) ?? activeGame.packs[0];

  const handleSelectGame = (gameId: string) => {
    const next = GAME_RECHARGE_TITLES.find((g) => g.id === gameId);
    setSelectedGameId(gameId);
    if (next) {
      setSelectedPackId(next.packs[0].id);
    }
    setShowAllPacks(false);
  };

  const handleRecharge = () => {
    if (!playerId.trim()) {
      showToast('Veuillez saisir votre ID joueur avant de continuer.');
      return;
    }
    addToCart(
      {
        productId: `${activeGame.id}-${activePack.id}`,
        title: `${activeGame.name} — ${activePack.label}${activePack.bonus ? ` ${activePack.bonus}` : ''}`,
        brand: activeGame.brand,
        variantLabel: activeGame.currencyLabel,
        playerId: playerId.trim(),
        unitPriceFcfa: activePack.priceFcfa,
        quantity: 1,
      },
      true
    );
  };

  return (
    <section aria-label="Recharge de jeu par ID joueur" className="py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[920px] mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#14202C]">
            Recharge de jeu, <span className="font-medium text-slate-500">par ID joueur</span>
          </h2>
          <button
            type="button"
            onClick={() => navigate('/recharge')}
            className="text-sm font-semibold text-slate-600 hover:text-[#00A8E8] transition-colors cursor-pointer"
          >
            Tout
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_14px_45px_rgba(20,32,44,0.07)] p-6 sm:p-8 space-y-6">
          {/* Game Selector Circles */}
          <div className="flex items-center justify-center gap-4 sm:gap-6 flex-wrap">
            {GAME_RECHARGE_TITLES.map((game) => {
              const active = game.id === activeGame.id;
              return (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => handleSelectGame(game.id)}
                  aria-label={game.name}
                  className={`group flex flex-col items-center gap-1.5 cursor-pointer transition-transform ${
                    active ? 'scale-105' : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  <div
                    className={`rounded-full p-1 transition-all ${
                      active ? 'w-16 h-16 ring-3 ring-[#14202C] bg-white' : 'w-13 h-13 bg-slate-100'
                    }`}
                  >
                    <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center bg-slate-900 text-white font-display font-bold text-xs">
                      <BrandLogoMark brand={game.brand} size={active ? 44 : 36} />
                    </div>
                  </div>
                  <span className={`text-xs font-bold ${active ? 'text-[#14202C]' : 'text-slate-500'}`}>
                    {game.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2">
            <h3 className="font-display font-bold text-base text-[#14202C]">{activeGame.name}</h3>
            <span className="text-xs text-slate-500">{activeGame.currencyLabel}</span>
          </div>

          {/* Packs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
            {visiblePacks.map((pack) => {
              const active = pack.id === activePack.id;
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => setSelectedPackId(pack.id)}
                  className={`py-3 px-2 rounded-xl border text-center transition-all cursor-pointer ${
                    active
                      ? 'border-[#14202C] bg-slate-50 ring-1 ring-[#14202C]'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="font-display font-bold text-xs text-[#14202C]">
                    {pack.label}
                    {pack.bonus && <span className="text-emerald-600 ml-1">{pack.bonus}</span>}
                  </div>
                  <div className="text-[11px] text-slate-500 tabular-nums mt-1">{formatMoney(pack.priceFcfa)}</div>
                </button>
              );
            })}
          </div>

          {activeGame.packs.length > 6 && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setShowAllPacks((v) => !v)}
                className="text-xs font-semibold text-slate-600 underline hover:text-[#00A8E8] cursor-pointer"
              >
                {showAllPacks ? 'Voir moins de packs' : `Voir les ${activeGame.packs.length} packs`}
              </button>
            </div>
          )}

          {/* Player ID Input + CTA */}
          <div className="max-w-md mx-auto space-y-3 pt-1">
            <input
              type="text"
              value={playerId}
              onChange={(e) => setPlayerId(e.target.value)}
              placeholder={activeGame.playerIdPlaceholder}
              aria-label={`ID Joueur ${activeGame.name}`}
              className="w-full h-11 px-4 rounded-xl border border-slate-200 text-sm text-center text-[#14202C] placeholder:text-slate-400 focus:outline-none focus:border-[#00A8E8]"
            />
            <button
              type="button"
              onClick={handleRecharge}
              className="w-full py-3.5 px-6 rounded-full bg-[#14202C] hover:bg-[#1E2F40] text-white font-display font-bold text-sm transition-colors shadow-md cursor-pointer"
            >
              Recharger maintenant{' '}
              <span className="text-[#F7941D] tabular-nums ml-1">{formatMoney(activePack.priceFcfa)}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
