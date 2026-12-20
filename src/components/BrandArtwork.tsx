import React from 'react';
import type { BrandKey } from '../types/senpremium';

export function DigitalWorldLogo({
  className = 'h-11',
  darkBg = false,
  variant = 'horizontal',
}: {
  className?: string;
  darkBg?: boolean;
  variant?: 'horizontal' | 'stacked';
}) {
  if (variant === 'stacked') {
    return (
      <span
        className={`inline-flex items-center justify-center select-none overflow-hidden ${
          darkBg ? 'bg-white rounded-xl p-1.5 shadow-xs' : ''
        } ${className}`}
      >
        <img
          src="/assets/aistudio/Logo_60a72b94.png"
          alt="Digital World BF"
          className="h-full w-auto object-contain scale-[1.18] mix-blend-multiply"
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center select-none overflow-hidden w-[134px] sm:w-[168px] ${
        darkBg ? 'bg-white rounded-xl px-2 py-0.5 shadow-xs' : ''
      } ${className}`}
    >
      <img
        src="/assets/aistudio/Couverture_fb_Logo_fd5f7c3e.jpeg"
        alt="Digital World BF"
        className="w-[148%] max-w-none h-auto object-center mix-blend-multiply"
      />
    </span>
  );
}

export const SenpremiumLogo = DigitalWorldLogo;

interface BrandBadgeProps {
  brand: BrandKey;
  variant?: 'icon' | 'card';
  title?: string;
  imageUrl?: string;
  compactMobile?: boolean;
}

const BRAND_THEMES: Record<
  BrandKey,
  { bg: string; accent: string; fg: string; label: string; sub?: string }
> = {
  netflix: { bg: '#09090B', accent: '#E50914', fg: '#FFFFFF', label: 'NETFLIX' },
  playstation: {
    bg: '#00439C',
    accent: '#0070D1',
    fg: '#FFFFFF',
    label: 'PlayStation',
    sub: 'CODE NUMÉRIQUE',
  },
  itunes: {
    bg: '#F8FAFC',
    accent: '#111827',
    fg: '#111827',
    label: 'Apple iTunes',
    sub: 'For everything Apple',
  },
  roblox: { bg: '#111827', accent: '#E11D48', fg: '#FFFFFF', label: 'ROBLOX', sub: 'ROBUX' },
  binance: { bg: '#FFFBEB', accent: '#F0B90B', fg: '#14202C', label: 'BINANCE', sub: 'GIFT CARD' },
  disney: { bg: '#071B3D', accent: '#1D4ED8', fg: '#FFFFFF', label: 'Disney+' },
  prime: { bg: '#FFFFFF', accent: '#00A8E1', fg: '#00A8E1', label: 'prime video' },
  spotify: { bg: '#1ED760', accent: '#111827', fg: '#09090B', label: 'Spotify', sub: 'Premium' },
  xbox: { bg: '#107C10', accent: '#22C55E', fg: '#FFFFFF', label: 'XBOX', sub: 'GAME PASS' },
  freefire: {
    bg: '#18181B',
    accent: '#F97316',
    fg: '#FFFFFF',
    label: 'FREE FIRE',
    sub: 'DIAMONDS',
  },
  fortnite: { bg: '#0284C7', accent: '#22C55E', fg: '#FFFFFF', label: 'FORTNITE', sub: 'V-BUCKS' },
  steam: { bg: '#171A21', accent: '#66C0F4', fg: '#FFFFFF', label: 'STEAM' },
  nintendo: { bg: '#E60012', accent: '#FFFFFF', fg: '#FFFFFF', label: 'Nintendo', sub: 'eShop' },
  deezer: { bg: '#141218', accent: '#A238FF', fg: '#FFFFFF', label: 'deezer' },
  youtube: { bg: '#FFFFFF', accent: '#FF0000', fg: '#111827', label: 'YouTube', sub: 'Premium' },
  pubg: { bg: '#111827', accent: '#F59E0B', fg: '#FBBF24', label: 'PUBG', sub: 'MOBILE UC' },
  canva: {
    bg: 'linear-gradient(135deg, #00C4CC 0%, #7D2AE8 100%)',
    accent: '#FFFFFF',
    fg: '#FFFFFF',
    label: 'Canva',
    sub: 'PRO',
  },
  capcut: { bg: '#FFFFFF', accent: '#111827', fg: '#111827', label: 'CapCut', sub: 'PRO' },
  gemini: { bg: '#0F172A', accent: '#38BDF8', fg: '#FFFFFF', label: 'Gemini', sub: 'AI PRO' },
  crunchyroll: { bg: '#F47521', accent: '#FFFFFF', fg: '#FFFFFF', label: 'Crunchyroll' },
  surfshark: { bg: '#0E7490', accent: '#22D3EE', fg: '#FFFFFF', label: 'Surfshark', sub: 'VPN' },
  snapchat: { bg: '#FFFC00', accent: '#111827', fg: '#111827', label: 'Snapchat+' },
  picsart: { bg: '#7E22CE', accent: '#EC4899', fg: '#FFFFFF', label: 'PicsArt', sub: 'PRO' },
  scribd: { bg: '#FFFFFF', accent: '#0D9488', fg: '#0F172A', label: 'SCRIBD' },
  discord: { bg: '#5865F2', accent: '#FFFFFF', fg: '#FFFFFF', label: 'Discord', sub: 'Nitro' },
  telegram: { bg: '#0EA5E9', accent: '#FBBF24', fg: '#FFFFFF', label: 'Telegram', sub: 'STARS' },
  telegram_premium: {
    bg: 'linear-gradient(135deg, #6C5CE7 0%, #0EA5E9 100%)',
    accent: '#FFFFFF',
    fg: '#FFFFFF',
    label: 'Telegram',
    sub: 'PREMIUM',
  },
  zepeto: { bg: '#6366F1', accent: '#FFFFFF', fg: '#FFFFFF', label: 'ZEPETO' },
  imvu: { bg: '#1E1B4B', accent: '#F59E0B', fg: '#FFFFFF', label: 'IMVU' },
  nba2k: { bg: '#7C2D12', accent: '#F97316', fg: '#FFFFFF', label: 'NBA 2K26' },
  gtavi: { bg: '#E31B23', accent: '#14202C', fg: '#FFFFFF', label: 'GTA VI' },
  bloodstrike: { bg: '#18181B', accent: '#EF4444', fg: '#FFFFFF', label: 'Blood Strike' },
  deltaforce: { bg: '#0F172A', accent: '#10B981', fg: '#FFFFFF', label: 'Delta Force' },
  iptv: { bg: '#0F172A', accent: '#F5B700', fg: '#FFFFFF', label: 'TV & VOD', sub: '35 000+ CHAÎNES' },
  openai: { bg: '#0F172A', accent: '#10A37F', fg: '#FFFFFF', label: 'ChatGPT', sub: 'OPENAI' },
  grok: { bg: '#09090B', accent: '#38BDF8', fg: '#FFFFFF', label: 'Grok + Cursor', sub: 'PREMIUM' },
  adobe: {
    bg: 'linear-gradient(135deg, #FA0F00 0%, #9333EA 100%)',
    accent: '#FFFFFF',
    fg: '#FFFFFF',
    label: 'Adobe Express',
    sub: 'PREMIUM',
  },
  elevenlabs: { bg: '#FFFFFF', accent: '#111827', fg: '#111827', label: 'ElevenLabs', sub: 'CRÉATEUR 12M' },
  manus: { bg: '#0F172A', accent: '#E2E8F0', fg: '#FFFFFF', label: 'Manus', sub: 'PRO 12M' },
  nordvpn: { bg: '#3E5FFF', accent: '#FFFFFF', fg: '#FFFFFF', label: 'NordVPN', sub: '3 MOIS' },
  lovable: {
    bg: 'linear-gradient(135deg, #FF5E62 0%, #8B5CF6 100%)',
    accent: '#FFFFFF',
    fg: '#FFFFFF',
    label: 'Lovable',
    sub: 'PRO 12M',
  },
  bolt: { bg: '#0F172A', accent: '#38BDF8', fg: '#FFFFFF', label: 'Bolt.new', sub: 'PRO 12M' },
  replit: { bg: '#0F172A', accent: '#F26207', fg: '#FFFFFF', label: 'Replit', sub: 'CORE 12M' },
};

export const BrandLogoMark: React.FC<{ brand: BrandKey; size?: number }> = ({
  brand,
  size = 44,
}) => {
  switch (brand) {
    case 'netflix':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
          <rect width="48" height="48" rx="10" fill="#FFFFFF" />
          <path d="M16 10h5l6 17V10h5v28h-5l-6-17v17h-5V10z" fill="#E50914" />
        </svg>
      );
    case 'playstation':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
          <path
            d="M21 10v27l5 2V16c0-1.5.7-2.2 1.8-1.8 1.2.4 1.6 1.5 1.6 3.1v6.2c3.2 1.6 5.6 0 5.6-4.2 0-4.1-1.6-6.2-5.9-7.7L21 10z"
            fill="#0070D1"
          />
          <path
            d="M19 30.8l-7.8 2.8c-2 .7-2.6 2-.8 2.8 1.8.8 4.8.7 6.8-.1l1.8-.7v-4.8zm10.5 1.8l-7.2 2.6v3.7l11.5-4.1c2-.7 2.4-2 .5-2.7-1.5-.6-3.4-.3-4.8.5z"
            fill="#00439C"
          />
        </svg>
      );
    case 'itunes':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
          <defs>
            <linearGradient id="appleRainbow" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#EC4899" />
              <stop offset="45%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#009E49" />
            </linearGradient>
          </defs>
          <path
            d="M29.4 13.4c1.3-1.6 2.1-3.8 1.9-6-1.8.1-4.1 1.2-5.4 2.8-1.2 1.4-2.2 3.6-1.9 5.8 2 .2 4.1-1 5.4-2.6zm4.7 13.6c-.1-4.2 3.4-6.2 3.6-6.3-2-2.9-5-3.3-6.1-3.4-2.6-.3-5 1.5-6.3 1.5-1.3 0-3.3-1.5-5.5-1.4-2.8 0-5.4 1.6-6.9 4.2-3 5.1-.8 12.7 2.1 16.9 1.4 2 3.1 4.3 5.3 4.2 2.1-.1 2.9-1.4 5.5-1.4 2.5 0 3.3 1.4 5.5 1.3 2.3 0 3.7-2 5.1-4.1 1.6-2.4 2.3-4.7 2.3-4.8-.1 0-4.5-1.7-4.6-6.7z"
            fill="url(#appleRainbow)"
          />
        </svg>
      );
    case 'roblox':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
          <g transform="rotate(14 24 24)">
            <rect x="10" y="10" width="28" height="28" rx="4" fill="#E11D48" />
            <rect x="20.5" y="20.5" width="7" height="7" rx="1" fill="#FFFFFF" />
          </g>
        </svg>
      );
    case 'binance':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
          <g fill="#F0B90B">
            <polygon points="24,8 30,14 24,20 18,14" />
            <polygon points="12,20 16,24 12,28 8,24" />
            <polygon points="36,20 40,24 36,28 32,24" />
            <polygon points="24,20 28,24 24,28 20,24" />
            <polygon points="24,28 30,34 24,40 18,34" />
          </g>
        </svg>
      );
    case 'spotify':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="18" fill="#1DB954" />
          <path
            d="M15 19.5c6-1.8 13.5-1.4 18.5 1.5"
            stroke="#111827"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M16.5 25c4.8-1.4 10.8-1.1 15 1.3"
            stroke="#111827"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M18 30.2c3.8-1 8.4-.7 11.7 1.1"
            stroke="#111827"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      );
    case 'xbox':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="17" fill="#107C10" />
          <path
            d="M14 14c4 2.5 8 6.5 10 10-2.5 3.5-6.5 7.5-10 10M34 14c-4 2.5-8 6.5-10 10 2.5 3.5 6.5 7.5 10 10"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      );
    case 'disney':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
          <rect x="4" y="10" width="40" height="28" rx="8" fill="#0B2252" />
          <path
            d="M12 18c7-6 18-6 24 0"
            stroke="#38BDF8"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <text
            x="24"
            y="30"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Montserrat, sans-serif"
            fontWeight="800"
            fontSize="10"
          >
            Disney+
          </text>
        </svg>
      );
    case 'prime':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
          <text
            x="24"
            y="22"
            textAnchor="middle"
            fill="#00A8E1"
            fontFamily="Montserrat, sans-serif"
            fontWeight="800"
            fontSize="7.2"
          >
            prime video
          </text>
          <path
            d="M13 28c6 4 16 4 22 0"
            stroke="#00A8E1"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      );
    case 'youtube':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
          <rect x="6" y="12" width="36" height="24" rx="7" fill="#FF0000" />
          <polygon points="21,18 31,24 21,30" fill="#FFFFFF" />
        </svg>
      );
    case 'nintendo':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
          <rect x="6" y="10" width="36" height="28" rx="8" fill="#E60012" />
          <circle cx="17" cy="24" r="3" fill="#FFFFFF" />
          <circle cx="31" cy="24" r="3" fill="#FFFFFF" />
        </svg>
      );
    default: {
      const t = BRAND_THEMES[brand];
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
          <rect
            x="4"
            y="4"
            width="40"
            height="40"
            rx="12"
            fill={t.bg.startsWith('linear') ? '#00C4CC' : t.bg}
          />
          <circle cx="24" cy="24" r="10" fill={t.accent} opacity="0.22" />
          <text
            x="24"
            y="27"
            textAnchor="middle"
            fill={t.fg}
            fontFamily="Montserrat, sans-serif"
            fontWeight="800"
            fontSize="12"
          >
            {t.label.slice(0, 3).toUpperCase()}
          </text>
        </svg>
      );
    }
  }
};

export const ProductArtwork: React.FC<BrandBadgeProps> = ({
  brand,
  title,
  imageUrl,
  compactMobile = false,
}) => {
  const theme = BRAND_THEMES[brand] ?? BRAND_THEMES.playstation;

  if (imageUrl) {
    return (
      <div className="relative w-full h-full overflow-hidden rounded-xl bg-slate-100">
        <img
          src={imageUrl}
          alt={title ?? theme.label}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full rounded-xl overflow-hidden flex flex-col items-center justify-center select-none border border-black/5 ${
        compactMobile ? 'p-1.5 sm:p-3' : 'p-3'
      }`}
      style={{ background: theme.bg, color: theme.fg }}
    >
      <div className="relative z-10 flex flex-col items-center text-center gap-1 sm:gap-1.5 w-full">
        {brand === 'itunes' && (
          <div className={compactMobile ? 'scale-75 sm:scale-100 -my-1 sm:my-0' : ''}>
            <BrandLogoMark brand="itunes" size={34} />
          </div>
        )}
        {brand === 'netflix' && (
          <span className="font-display font-black tracking-tight text-xl text-[#E50914]">
            NETFLIX
          </span>
        )}
        {brand === 'spotify' && (
          <div className="flex items-center gap-1.5">
            <BrandLogoMark brand="spotify" size={26} />
            <span className="font-display font-extrabold text-sm text-[#09090B]">Spotify</span>
          </div>
        )}
        {brand === 'prime' && (
          <div className="flex flex-col items-center">
            <span className="font-display font-extrabold text-base text-[#00A8E1]">
              prime video
            </span>
            <svg width="42" height="10" viewBox="0 0 42 10" aria-hidden="true">
              <path
                d="M4 2c10 7 24 7 34 0"
                stroke="#00A8E1"
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </div>
        )}
        {brand === 'openai' && (
          <div className="flex items-center gap-1.5">
            <span className="w-6 h-6 rounded-full bg-[#10A37F] text-white flex items-center justify-center shrink-0">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="12 2 20 7 20 17 12 22 4 17 4 7 12 2" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </span>
            <span className="font-display font-extrabold text-base text-white">ChatGPT</span>
          </div>
        )}
        {brand === 'elevenlabs' && (
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-0.5 shrink-0" aria-hidden="true">
              <span className="w-1.5 h-5 bg-[#111827] rounded-xs" />
              <span className="w-1.5 h-5 bg-[#111827] rounded-xs" />
            </span>
            <span className="font-display font-extrabold text-base text-[#111827]">ElevenLabs</span>
          </div>
        )}
        {brand === 'nordvpn' && (
          <div className="flex items-center gap-1.5">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="11" fill="#FFFFFF" />
              <path d="M6.5 16L9.5 10.5L11.5 13L13.5 9.5L17.5 16H6.5Z" fill="#3E5FFF" />
            </svg>
            <span className="font-display font-extrabold text-base text-white">NordVPN</span>
          </div>
        )}
        {brand === 'lovable' && (
          <div className="flex items-center gap-1.5">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
            <span className="font-display font-extrabold text-base text-white">Lovable</span>
          </div>
        )}
        {brand === 'bolt' && (
          <div className="flex items-center gap-1.5">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#38BDF8" aria-hidden="true">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
            </svg>
            <span className="font-display font-extrabold text-base text-white">Bolt.new</span>
          </div>
        )}
        {brand === 'replit' && (
          <div className="flex items-center gap-1.5">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#F26207" aria-hidden="true">
              <rect x="3" y="3" width="8" height="6" rx="1.5" />
              <rect x="11" y="9" width="10" height="6" rx="1.5" />
              <rect x="3" y="15" width="8" height="6" rx="1.5" />
            </svg>
            <span className="font-display font-extrabold text-base text-white">Replit</span>
          </div>
        )}
        {brand === 'telegram' && (
          <div className="flex items-center gap-1.5">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="#FBBF24" aria-hidden="true">
              <path d="M12 2.2l2.9 6.08 6.7.93-4.88 4.7 1.18 6.66L12 17.4l-5.9 3.17 1.18-6.66-4.88-4.7 6.7-.93L12 2.2z" />
            </svg>
            <span className="font-display font-extrabold text-base text-white">Telegram</span>
          </div>
        )}
        {brand === 'telegram_premium' && (
          <div className="flex items-center gap-1.5">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="11" fill="#FFFFFF" fillOpacity="0.2" />
              <path d="M12 4.5l2.2 4.75 5.2.68-3.8 3.62.94 5.15L12 16.2l-4.54 2.5.94-5.15-3.8-3.62 5.2-.68L12 4.5z" fill="#FFFFFF" />
            </svg>
            <span className="font-display font-extrabold text-base text-white">Telegram</span>
          </div>
        )}
        {brand !== 'netflix' &&
          brand !== 'spotify' &&
          brand !== 'prime' &&
          brand !== 'openai' &&
          brand !== 'elevenlabs' &&
          brand !== 'nordvpn' &&
          brand !== 'lovable' &&
          brand !== 'bolt' &&
          brand !== 'replit' &&
          brand !== 'telegram' &&
          brand !== 'telegram_premium' && (
          <span
            className={`font-display font-extrabold tracking-tight leading-tight ${
              compactMobile ? 'text-[9px] sm:text-base' : 'text-sm sm:text-base'
            }`}
          >
            {theme.label}
          </span>
        )}
        {theme.sub && (
          <span
            className={`font-bold tracking-wider rounded bg-black/15 leading-tight max-w-full truncate ${
              compactMobile
                ? 'text-[6.5px] sm:text-[10px] px-1 sm:px-2 py-0.5'
                : 'text-[10px] px-2 py-0.5'
            }`}
            style={{
              color:
                brand === 'itunes' || brand === 'capcut' || brand === 'binance' || brand === 'elevenlabs'
                  ? '#14202C'
                  : '#FFFFFF',
            }}
          >
            {theme.sub}
          </span>
        )}
      </div>
    </div>
  );
};
