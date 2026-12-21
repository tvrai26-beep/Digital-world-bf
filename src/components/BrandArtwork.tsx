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
      className={`inline-flex items-center justify-center select-none overflow-hidden w-[112px] min-[390px]:w-[128px] sm:w-[156px] lg:w-[168px] ${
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

export const PAYMENT_LOGO_IMAGES = {
  orange_money_bf: '/assets/aistudio/images_or_d1df75b3.jpg',
  moov_money_bf: '/assets/aistudio/moov_money_bc6b3bbc.jpg',
  wave_bf: '/assets/aistudio/3cb80983f425e03ccf221fadaed7a458_bf6c3823.jpg',
  binance_pay: '/assets/aistudio/a7cb05ecefd50286f1869ce0417d55dd_3b9dccdb.jpg',
  bybit_pay: '/assets/aistudio/14909a999155e1d9bd46248f4a89ff34_b3c03601.jpg',
  usdt_bep20: '/assets/aistudio/85b68030b9a892181c9c9aa69df0dcfc_c26e6405.jpg',
} as const;

const BRAND_LOGO_IMAGES: Partial<
  Record<BrandKey, { src: string; bg: string; alt: string; paddingClass?: string; rounded?: string }>
> = {
  gemini: {
    src: '/assets/aistudio/28fcc0e20e4f1a0b9194cbdeb889139d_ddebffc6.jpg',
    bg: '#FFFFFF',
    alt: 'Google Gemini',
    paddingClass: 'p-1',
  },
  canva: {
    src: '/assets/aistudio/aef16683ee0b5897a0775dd81f70156c_b943dfba.jpg',
    bg: '#FFFFFF',
    alt: 'Canva Pro',
    paddingClass: 'p-1.5',
    rounded: 'rounded-full',
  },
  telegram: {
    src: '/assets/aistudio/5167e17dced4798e09dc799f09ceaf89_cc2a34f7.jpg',
    bg: '#000000',
    alt: 'Telegram Stars',
    paddingClass: 'p-1',
  },
  telegram_premium: {
    src: '/assets/aistudio/24fa9dc9643963ac0d953cc90bb52e5b_499b94fc.jpg',
    bg: '#000000',
    alt: 'Telegram Premium',
    paddingClass: 'p-1',
  },
  binance: {
    src: PAYMENT_LOGO_IMAGES.binance_pay,
    bg: '#181A20',
    alt: 'Binance',
    paddingClass: 'p-1.5',
  },
  bolt: {
    src: '/assets/aistudio/bolt_e8950aaa.png',
    bg: '#000000',
    alt: 'Bolt.new',
    paddingClass: 'p-2',
  },
  iptv: {
    src: '/assets/aistudio/iptv_0fdc379b.jpg',
    bg: '#FFFFFF',
    alt: 'Abonnement TV & VOD (IPTV)',
    paddingClass: 'p-0',
  },
};

type OfficialSvgBrand =
  | 'capcut'
  | 'grok'
  | 'lovable'
  | 'manus'
  | 'nordvpn'
  | 'openai'
  | 'replit'
  | 'surfshark';

const OFFICIAL_SVG_BRANDS: Record<OfficialSvgBrand, { bg: string; label: string }> = {
  capcut: { bg: '#FFFFFF', label: 'CapCut' },
  grok: { bg: '#FFFFFF', label: 'Grok + Cursor' },
  lovable: { bg: '#FFFFFF', label: 'Lovable' },
  manus: { bg: '#FFFFFF', label: 'Manus' },
  nordvpn: { bg: '#FFFFFF', label: 'NordVPN' },
  openai: { bg: '#FFFFFF', label: 'OpenAI' },
  replit: { bg: '#0F172A', label: 'Replit' },
  surfshark: { bg: '#FFFFFF', label: 'Surfshark' },
};

const OfficialBrandSvg: React.FC<{ brand: OfficialSvgBrand; size: number }> = ({ brand, size }) => {
  const uid = React.useId().replace(/:/g, '');
  switch (brand) {
    case 'lovable':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path
            clipRule="evenodd"
            d="M7.082 0c3.91 0 7.081 3.179 7.081 7.1v2.7h2.357c3.91 0 7.082 3.178 7.082 7.1 0 3.923-3.17 7.1-7.082 7.1H0V7.1C0 3.18 3.17 0 7.082 0z"
            fill={`url(#lovable-grad-${uid})`}
            fillRule="evenodd"
          />
          <defs>
            <radialGradient
              cx="0"
              cy="0"
              gradientTransform="matrix(-1 22.49999 -30.45394 -1.3535 14 3)"
              gradientUnits="userSpaceOnUse"
              id={`lovable-grad-${uid}`}
              r="1"
            >
              <stop offset=".25" stopColor="#FE7B02" />
              <stop offset=".433" stopColor="#FE4230" />
              <stop offset=".548" stopColor="#FE529A" />
              <stop offset=".654" stopColor="#DD67EE" />
              <stop offset=".95" stopColor="#4B73FF" />
            </radialGradient>
          </defs>
        </svg>
      );
    case 'manus':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="#151525" fillRule="evenodd" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M8.047 1.163A.936.936 0 119.863.709c.063.256.132.508.2.76l.005.016c.158.58.315 1.16.416 1.771a.936.936 0 11-1.847.305c-.085-.517-.203-.949-.346-1.473v-.002c-.075-.274-.157-.573-.244-.923zM3.67 2.753a.936.936 0 00.428 1.252c.667.327 1.245.65 1.818 1.295a.936.936 0 001.4-1.242C6.5 3.138 5.66 2.687 4.922 2.325a.936.936 0 00-1.252.428z" />
          <path
            clipRule="evenodd"
            d="M15.672 21.284c-.17-.036-.356-.075-.546-.117-.7-.152-1.65-.365-2.097-.513l-.033-.011-.032-.012c-.198-.074-.534-.156-1.09-.283l-.103-.023c-.48-.11-1.07-.244-1.63-.413-.578-.176-1.294-.437-1.903-.862-.638-.446-1.364-1.232-1.404-2.412a5.024 5.024 0 01.009-.51 2.716 2.716 0 01-.65-1.24 2.632 2.632 0 01.03-1.275c.083-.317.21-.594.316-.8.036-.07.073-.14.11-.206-.35-.111-.747-.248-1.133-.412-.503-.215-1.218-.57-1.752-1.141a2.798 2.798 0 01-.71-1.327 2.55 2.55 0 01.226-1.68c.604-1.208 1.757-1.635 2.782-1.672.926-.033 1.912.226 2.795.536.804.282 1.955.807 2.933 1.264.322-.529.747-1.126 1.149-1.608l.08-.095.092-.084a3.43 3.43 0 012.06-.887 3.559 3.559 0 011.059.08l.036.008.023.007h.003l.002.001s.002 0-.477 1.786l.479-1.786.208.058.19.102c.964.516 1.238 1.406 1.31 1.876a2.9 2.9 0 01-.008.903l-.003.018v.005l-1.858-.37 1.857.371-.01.054-.3 1.19c-.058.292-.065.459-.062.547a.286.286 0 00.016.107v.001c.013.03.043.095.154.263.043.066.088.131.144.214l.058.084c.08.118.174.257.274.412.623.97.684 1.902.68 2.499v.026l.238.078.103.032.153.049c.076.024.173.056.267.09.11-.202.407-.636.945-.636.702 0 .99.987.99.987.275 1.838-.98 8.013-2.794 9.164-1.386.88-2.413-.427-3.176-2.437zM8.72 12.868c.118-.119.47-.37 1.136-.445a4.337 4.337 0 012.228.365c.623.276 1.053.908 1.233 1.667.088.371.104.731.066 1.025-.04.31-.128.465-.169.511-.05.058-.228.157-.721.053a3.417 3.417 0 01-.764-.266l-.006-.003a.936.936 0 00-.861 1.662h.001l.003.002.008.004.024.012a4.888 4.888 0 00.34.152c.215.086.52.194.866.267.615.13 1.75.23 2.52-.652.37-.424.548-.98.615-1.501a4.789 4.789 0 00-.1-1.697c-.268-1.128-.976-2.362-2.297-2.948a6.208 6.208 0 00-3.195-.513c-.619.07-1.211.242-1.69.504l-.02-.006h-.004c-1.183-.338-3.536-1.01-2.956-2.17.44-.88 1.643-.807 3.275-.234.663.232 1.584.647 2.453 1.051.27.125.534.25.784.367l.974.454c.693-.832.962-1.29 1.2-1.695.163-.278.312-.53.573-.862l.025-.032a9.902 9.902 0 01.146-.18.895.895 0 01.02-.017c.642-.567 1.389-.36 1.389-.36.427.228.318.806.318.806l-.296 1.178c-.284 1.386.03 1.845.547 2.6.09.133.188.275.29.433.412.643.392 1.26.377 1.765-.01.324-.019.602.09.809.224.425 1.06.69 1.61.862.132.042.247.078.333.11l.059.023c-.078.24-.148.489-.218.737-.313 1.103-.623 2.202-1.55 2.53-.632.225-1.263.214-1.71.156-.786-.17-1.716-.379-2.066-.495-.363-.135-.871-.25-1.424-.377-1.316-.3-2.883-.656-3.331-1.462a.975.975 0 01-.125-.447c-.026-.74.234-1.404.234-1.404s-.403.002-.685-.27a.853.853 0 01-.238-.431c-.03-.13-.042-.28-.025-.44.008 0 .012-.008.012-.028 0-.234.234-.702.702-1.17z"
          />
          <path d="M14.077.604a.936.936 0 01.315 1.285c-.355.584-.561 1.181-.786 2.081a.936.936 0 11-1.816-.454c.243-.971.504-1.778 1.002-2.598a.936.936 0 011.285-.314z" />
        </svg>
      );
    case 'nordvpn':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="#4687FF" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M2.2838 21.5414A11.9866 11.9866 0 010 14.4832C0 7.8418 5.3727 2.4586 12 2.4586c6.6279 0 12 5.3832 12 12.0246a11.9853 11.9853 0 01-2.2838 7.0582l-5.7636-9.3783-.5565.9419.5645 2.6186L12 8.9338l-2.45 4.1447.5707 2.6451-2.0764-3.5555-5.7605 9.3733z" />
        </svg>
      );
    case 'openai':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="#111827" fillRule="evenodd" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z" />
        </svg>
      );
    case 'replit':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="#F26207" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M2 1.5A1.5 1.5 0 0 1 3.5 0h7A1.5 1.5 0 0 1 12 1.5V8H3.5A1.5 1.5 0 0 1 2 6.5ZM12 8h8.5A1.5 1.5 0 0 1 22 9.5v5a1.5 1.5 0 0 1-1.5 1.5H12ZM2 17.5A1.5 1.5 0 0 1 3.5 16H12v6.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 2 22.5Z" />
        </svg>
      );
    case 'capcut':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="#151525" fillRule="evenodd" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M24.189 6.442V2.671l-4.535 2.383V4.91c.002-1.505-1.078-2.411-2.638-2.411H2.64C.993 2.5 0 3.407 0 4.91V8.72L6.354 12 0 15.316v3.8C0 20.595 1 21.5 2.64 21.5h14.373c1.56 0 2.639-.907 2.639-2.382v-.197l4.536 2.409v-3.828L13.64 12 24.19 6.443zM9.982 13.873l7.797 4.083H2.157l7.825-4.083zm7.741-7.828l-7.742 4.057-7.825-4.057h15.567z" />
        </svg>
      );
    case 'grok':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="#000000" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M11.503.131 1.891 5.678a.84.84 0 0 0-.42.726v11.188c0 .3.162.575.42.724l9.609 5.55a1 1 0 0 0 .998 0l9.61-5.55a.84.84 0 0 0 .42-.724V6.404a.84.84 0 0 0-.42-.726L12.497.131a1.01 1.01 0 0 0-.996 0M2.657 6.338h18.55c.263 0 .43.287.297.515L12.23 22.918c-.062.107-.229.064-.229-.06V12.335a.59.59 0 0 0-.295-.51l-9.11-5.257c-.109-.063-.064-.23.061-.23" />
        </svg>
      );
    case 'surfshark':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="#1EBFBF" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M11.47 0C7.815.2 6.3 2.293 5.872 3.43c-1.615 4.866-3.127 14.325-3.33 15.662-.201 1.31-.228 2.119-.228 2.119 0 .328.026.705.102 1.059.454 1.286 1.792 2.37 4.768 1.287a192.353 192.353 0 0 0 9.533-4.44c1.387-.807 3.227-2.32 4.236-4.312.404-.807.682-1.716.733-2.65v-.452c-.026-2.295-.052-4.692-.204-7.013 0 0-.125-1.488-.2-2.017-.076-.53-.177-.733-.177-.733C20.626.906 19.693.38 18.71.126 18.23.026 17.7.024 17.095 0Zm4.692 4.44h.252c.277 0 .48.2.48.452V6.53c0 .252-.203.455-.48.455h-.252c-1.589 0-2.875 1.26-2.875 2.8v2.498c0 2.976-2.472 5.37-5.498 5.37h-.254c-.277 0-.478-.2-.478-.452v-1.64c0-.253.226-.454.478-.454h.254c1.589 0 2.875-1.262 2.875-2.8V9.81c0-2.977 2.472-5.373 5.498-5.373z" />
        </svg>
      );
  }
};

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
  surfshark: { bg: '#FFFFFF', accent: '#1EBFBF', fg: '#14202C', label: 'Surfshark', sub: 'VPN' },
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
  openai: { bg: '#FFFFFF', accent: '#111827', fg: '#111827', label: 'ChatGPT', sub: 'OPENAI' },
  grok: { bg: '#FFFFFF', accent: '#111827', fg: '#14202C', label: 'Grok + Cursor', sub: 'PREMIUM' },
  adobe: {
    bg: 'linear-gradient(135deg, #FA0F00 0%, #9333EA 100%)',
    accent: '#FFFFFF',
    fg: '#FFFFFF',
    label: 'Adobe Express',
    sub: 'PREMIUM',
  },
  elevenlabs: { bg: '#FFFFFF', accent: '#111827', fg: '#111827', label: 'ElevenLabs', sub: 'CRÉATEUR 12M' },
  manus: { bg: '#FFFFFF', accent: '#151525', fg: '#151525', label: 'Manus', sub: 'PRO 12M' },
  nordvpn: { bg: '#FFFFFF', accent: '#4687FF', fg: '#14202C', label: 'NordVPN', sub: '3 MOIS' },
  lovable: { bg: '#FFFFFF', accent: '#FE529A', fg: '#14202C', label: 'Lovable', sub: 'PRO 12M' },
  bolt: { bg: '#0F172A', accent: '#38BDF8', fg: '#FFFFFF', label: 'Bolt.new', sub: 'PRO 12M' },
  replit: { bg: '#0F172A', accent: '#F26207', fg: '#FFFFFF', label: 'Replit', sub: 'CORE 12M' },
};

export const BrandLogoMark: React.FC<{ brand: BrandKey; size?: number }> = ({
  brand,
  size = 44,
}) => {
  const logoImg = BRAND_LOGO_IMAGES[brand];
  if (logoImg) {
    return (
      <span
        className={`inline-flex items-center justify-center overflow-hidden shrink-0 border border-black/5 ${
          logoImg.rounded ?? 'rounded-xl'
        }`}
        style={{ width: size, height: size, backgroundColor: logoImg.bg }}
      >
        <img
          src={logoImg.src}
          alt={logoImg.alt}
          className="w-full h-full object-contain"
        />
      </span>
    );
  }

  if (brand in OFFICIAL_SVG_BRANDS) {
    const svgBrand = brand as OfficialSvgBrand;
    const cfg = OFFICIAL_SVG_BRANDS[svgBrand];
    return (
      <span
        className="inline-flex items-center justify-center overflow-hidden shrink-0 rounded-xl border border-black/5 p-1.5"
        style={{ width: size, height: size, backgroundColor: cfg.bg }}
        title={cfg.label}
      >
        <OfficialBrandSvg brand={svgBrand} size={Math.max(16, Math.round(size * 0.68))} />
      </span>
    );
  }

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
    const isContain = brand === 'iptv' || imageUrl === '/assets/aistudio/iptv_0fdc379b.jpg';
    return (
      <div className={`relative w-full h-full overflow-hidden rounded-xl ${isContain ? 'bg-white border border-black/5' : 'bg-slate-100'}`}>
        <img
          src={imageUrl}
          alt={title ?? theme.label}
          referrerPolicy="no-referrer"
          className={`w-full h-full ${isContain ? 'object-contain' : 'object-cover'}`}
        />
      </div>
    );
  }

  const brandLogo = BRAND_LOGO_IMAGES[brand];
  if (brandLogo) {
    return (
      <div
        className={`relative w-full h-full overflow-hidden rounded-xl flex items-center justify-center border border-black/5 ${
          compactMobile ? 'p-1' : brandLogo.paddingClass ?? 'p-2'
        }`}
        style={{ backgroundColor: brandLogo.bg }}
      >
        <img
          src={brandLogo.src}
          alt={title ?? brandLogo.alt}
          className="w-full h-full object-contain"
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
          <div className="flex items-center gap-2">
            <OfficialBrandSvg brand="openai" size={compactMobile ? 20 : 28} />
            <span className={`font-display font-extrabold text-[#111827] ${compactMobile ? 'text-[10px] sm:text-base' : 'text-base'}`}>
              ChatGPT
            </span>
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
          <div className="flex items-center gap-2">
            <OfficialBrandSvg brand="nordvpn" size={compactMobile ? 20 : 28} />
            <span className={`font-display font-extrabold text-[#14202C] ${compactMobile ? 'text-[10px] sm:text-base' : 'text-base'}`}>
              NordVPN
            </span>
          </div>
        )}
        {brand === 'lovable' && (
          <div className="flex items-center gap-2">
            <OfficialBrandSvg brand="lovable" size={compactMobile ? 20 : 28} />
            <span className={`font-display font-extrabold text-[#14202C] ${compactMobile ? 'text-[10px] sm:text-base' : 'text-base'}`}>
              Lovable
            </span>
          </div>
        )}
        {brand === 'manus' && (
          <div className="flex items-center gap-2">
            <OfficialBrandSvg brand="manus" size={compactMobile ? 22 : 30} />
            <span className={`font-display font-extrabold text-[#151525] ${compactMobile ? 'text-[10px] sm:text-base' : 'text-base'}`}>
              Manus
            </span>
          </div>
        )}
        {brand === 'surfshark' && (
          <div className="flex items-center gap-2">
            <OfficialBrandSvg brand="surfshark" size={compactMobile ? 20 : 28} />
            <span className={`font-display font-extrabold text-[#14202C] ${compactMobile ? 'text-[10px] sm:text-base' : 'text-base'}`}>
              Surfshark
            </span>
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
          <div className="flex items-center gap-2">
            <OfficialBrandSvg brand="replit" size={compactMobile ? 20 : 26} />
            <span className={`font-display font-extrabold text-white ${compactMobile ? 'text-[10px] sm:text-base' : 'text-base'}`}>
              Replit
            </span>
          </div>
        )}
        {brand === 'capcut' && (
          <div className="flex items-center gap-2">
            <OfficialBrandSvg brand="capcut" size={compactMobile ? 22 : 28} />
            <span className={`font-display font-extrabold text-[#151525] ${compactMobile ? 'text-[10px] sm:text-base' : 'text-base'}`}>
              CapCut
            </span>
          </div>
        )}
        {brand === 'grok' && (
          <div className="flex items-center gap-2">
            <OfficialBrandSvg brand="grok" size={compactMobile ? 20 : 26} />
            <span className={`font-display font-extrabold text-[#14202C] leading-tight ${compactMobile ? 'text-[9px] sm:text-sm' : 'text-sm sm:text-base'}`}>
              Grok + Cursor
            </span>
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
          brand !== 'manus' &&
          brand !== 'surfshark' &&
          brand !== 'bolt' &&
          brand !== 'replit' &&
          brand !== 'capcut' &&
          brand !== 'grok' &&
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
            className={`font-bold tracking-wider rounded leading-tight max-w-full truncate ${
              compactMobile
                ? 'text-[6.5px] sm:text-[10px] px-1 sm:px-2 py-0.5'
                : 'text-[10px] px-2 py-0.5'
            } ${
              brand === 'itunes' ||
              brand === 'capcut' ||
              brand === 'grok' ||
              brand === 'binance' ||
              brand === 'elevenlabs' ||
              brand === 'openai' ||
              brand === 'manus' ||
              brand === 'nordvpn' ||
              brand === 'lovable' ||
              brand === 'surfshark'
                ? 'bg-slate-900/10 text-[#14202C]'
                : 'bg-black/15 text-white'
            }`}
          >
            {theme.sub}
          </span>
        )}
      </div>
    </div>
  );
};
