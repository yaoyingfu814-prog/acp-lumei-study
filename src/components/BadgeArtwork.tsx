import { useId } from 'react';
import type { BadgeRarity } from '../types';

export interface BadgeArtworkProps {
  artworkKey: string;
  rarity: BadgeRarity;
  unlocked: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-12 h-12',
  md: 'w-[74px] h-[74px]',
  lg: 'w-32 h-32',
} as const;

interface Palette {
  rimLight: string;
  rimMid: string;
  rimDark: string;
  innerRing: string;
  enamelTop: string;
  enamelBottom: string;
  accentPrimary: string;
  accentSecondary: string;
  accentDark: string;
  sparkle: string;
}

const RARITY_PALETTES: Record<BadgeRarity, Palette> = {
  bronze: {
    rimLight: '#F6C296',
    rimMid: '#CE7E49',
    rimDark: '#8D4921',
    innerRing: '#E39A67',
    enamelTop: '#FFF8F0',
    enamelBottom: '#FDE8D3',
    accentPrimary: '#DF7A3B',
    accentSecondary: '#F8B978',
    accentDark: '#8B451D',
    sparkle: '#FFD19A',
  },
  silver: {
    rimLight: '#F7FAFF',
    rimMid: '#B5C4D6',
    rimDark: '#6C7D93',
    innerRing: '#CFDCEB',
    enamelTop: '#FFFFFF',
    enamelBottom: '#EDF3FA',
    accentPrimary: '#5D7EA8',
    accentSecondary: '#9CC0E8',
    accentDark: '#3A5373',
    sparkle: '#FFFFFF',
  },
  gold: {
    rimLight: '#FFF0A8',
    rimMid: '#F4B429',
    rimDark: '#B3700B',
    innerRing: '#FFD86B',
    enamelTop: '#FFFDF4',
    enamelBottom: '#FFF0C7',
    accentPrimary: '#E88B14',
    accentSecondary: '#FFD04B',
    accentDark: '#9A5404',
    sparkle: '#FFF6C4',
  },
  legendary: {
    rimLight: '#FFE5B4',
    rimMid: '#FF7EA8',
    rimDark: '#C94473',
    innerRing: '#FFD166',
    enamelTop: '#FFF9FC',
    enamelBottom: '#FFE6F0',
    accentPrimary: '#EC4E83',
    accentSecondary: '#FFBF47',
    accentDark: '#9E2955',
    sparkle: '#FFF3B0',
  },
};

const LOCKED_PALETTE: Palette = {
  rimLight: '#EAE0D4',
  rimMid: '#D4C5B4',
  rimDark: '#B4A28E',
  innerRing: '#DFD2C3',
  enamelTop: '#F7F1E9',
  enamelBottom: '#ECE3D7',
  accentPrimary: '#B8A795',
  accentSecondary: '#CFC1B1',
  accentDark: '#8E7D6C',
  sparkle: '#E2D6C8',
};

function renderGlyph(artworkKey: string, p: Palette, unlocked: boolean) {
  const opacity = unlocked ? 1 : 0.42;

  switch (artworkKey) {
    case 'prompt-quill':
      // Sculpted fountain-feather quill with prompt sparkle lines
      return (
        <g opacity={opacity}>
          {/* Paper scroll curve */}
          <path
            d="M36 69 C45 66, 56 66, 65 69"
            fill="none"
            stroke={p.accentDark}
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.55"
          />
          {/* Feather body */}
          <path
            d="M66 30 C56 32, 44 41, 39 56 L45 62 C58 56, 67 44, 66 30 Z"
            fill={p.accentPrimary}
            stroke={p.accentDark}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Feather highlight */}
          <path
            d="M63 33 C56 36, 48 43, 44 53 L47 56 C55 51, 62 43, 63 33 Z"
            fill={p.accentSecondary}
            opacity="0.7"
          />
          {/* Quill shaft */}
          <path
            d="M64 32 L36 66"
            stroke={p.accentDark}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Nib tip */}
          <path d="M36 66 L33 70 L39 67 Z" fill={p.accentDark} />
          {/* Prompt sparkle */}
          <path
            d="M37 36 L39 41 L44 43 L39 45 L37 50 L35 45 L30 43 L35 41 Z"
            fill={p.accentSecondary}
            stroke={p.accentDark}
            strokeWidth="1"
          />
        </g>
      );

    case 'rag-compass':
      // Precision knowledge compass rose with glowing north needle
      return (
        <g opacity={opacity}>
          <circle
            cx="50"
            cy="50"
            r="19"
            fill="none"
            stroke={p.accentDark}
            strokeWidth="2"
            strokeDasharray="3 2.5"
            opacity="0.55"
          />
          <circle
            cx="50"
            cy="50"
            r="14.5"
            fill={p.enamelTop}
            stroke={p.accentPrimary}
            strokeWidth="2"
          />
          {/* Cardinal ticks */}
          <path
            d="M50 30 V34 M50 66 V70 M30 50 H34 M66 50 H70"
            stroke={p.accentDark}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Compass needle - North (highlighted) */}
          <path
            d="M50 34 L55 50 L50 47 L45 50 Z"
            fill={p.accentPrimary}
            stroke={p.accentDark}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Compass needle - South */}
          <path
            d="M50 66 L55 50 L50 53 L45 50 Z"
            fill={p.accentSecondary}
            stroke={p.accentDark}
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Center pivot */}
          <circle
            cx="50"
            cy="50"
            r="3.2"
            fill={p.enamelTop}
            stroke={p.accentDark}
            strokeWidth="1.6"
          />
        </g>
      );

    case 'multi-shield':
      // Layered enamel shield with triple precision checkmarks
      return (
        <g opacity={opacity}>
          <path
            d="M50 29 L67 36 V50 C67 61 59 68 50 72 C41 68 33 61 33 50 V36 Z"
            fill={p.accentPrimary}
            stroke={p.accentDark}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M50 33 L63 38.5 V49.5 C63 58 57 64 50 67.5 C43 64 37 58 37 49.5 V38.5 Z"
            fill={p.accentSecondary}
            opacity="0.45"
          />
          {/* Bold checkmark */}
          <path
            d="M41.5 50.5 L47.5 56.5 L59.5 43.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Three mini mastery dots */}
          <circle cx="43" cy="39.5" r="1.8" fill="#FFFFFF" opacity="0.9" />
          <circle cx="50" cy="37.5" r="1.8" fill="#FFFFFF" opacity="0.9" />
          <circle cx="57" cy="39.5" r="1.8" fill="#FFFFFF" opacity="0.9" />
        </g>
      );

    case 'perfect-star':
      // Faceted 5-point gem star with precision ring
      return (
        <g opacity={opacity}>
          <circle
            cx="50"
            cy="51"
            r="20"
            fill="none"
            stroke={p.accentSecondary}
            strokeWidth="1.8"
            strokeDasharray="4 3"
          />
          <polygon
            points="50,29 56.2,42.2 70.5,44 60,54 62.6,68.2 50,61.2 37.4,68.2 40,54 29.5,44 43.8,42.2"
            fill={p.accentPrimary}
            stroke={p.accentDark}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Inner facet sheen */}
          <polygon
            points="50,34 54.2,43.5 64.5,44.8 57,52 58.8,62.2 50,57.2 41.2,62.2 43,52 35.5,44.8 45.8,43.5"
            fill={p.accentSecondary}
            opacity="0.72"
          />
          <circle cx="50" cy="50" r="3.6" fill="#FFFFFF" opacity="0.9" />
        </g>
      );

    case 'combo-flame':
      // Layered twin-tongue golden-peach enamel flame
      return (
        <g opacity={opacity}>
          <path
            d="M51 28 C58 37 66 43 65 55 C64 64 57.5 70 50 70 C41.5 70 35 63.5 35 54.5 C35 46.5 40.5 41 43 36 C43.5 40.5 46 42.5 47 42.5 C46 36.5 48 31.5 51 28 Z"
            fill={p.accentPrimary}
            stroke={p.accentDark}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M50.5 42 C55 47.5 58.5 52 57.5 58.5 C57 63.5 53.5 67 49.8 67 C45.5 67 42.5 63.5 42.5 58.5 C42.5 53.5 46 49 50.5 42 Z"
            fill={p.accentSecondary}
          />
          <path
            d="M50 53 C52.5 56.2 53.5 58.5 53 61.2 C52.5 63.5 51.2 64.8 49.8 64.8 C48 64.8 47 63 47 60.8 C47 58.5 48.2 56 50 53 Z"
            fill="#FFFFFF"
            opacity="0.88"
          />
          {/* Rising sparks */}
          <circle cx="38" cy="36" r="2" fill={p.accentSecondary} />
          <circle cx="64" cy="38" r="1.8" fill={p.accentPrimary} />
        </g>
      );

    case 'wrong-broom':
      // Stylized study broom sweeping errors into golden sparkles
      return (
        <g opacity={opacity}>
          {/* Handle */}
          <path
            d="M64 31 L47 51"
            stroke={p.accentDark}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Ferrule band */}
          <path
            d="M44 48 L51 54"
            stroke={p.accentSecondary}
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* Broom bristles */}
          <path
            d="M44 50 L31 61 C36 66 43 68 49 67 L51 55 Z"
            fill={p.accentPrimary}
            stroke={p.accentDark}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M43 54 L36 63 M47 56 L42 66"
            stroke={p.accentSecondary}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Swept sparkles */}
          <path
            d="M62 56 L63.5 60 L67.5 61.5 L63.5 63 L62 67 L60.5 63 L56.5 61.5 L60.5 60 Z"
            fill={p.accentSecondary}
            stroke={p.accentDark}
            strokeWidth="0.9"
          />
          <circle cx="56" cy="48" r="2" fill={p.accentPrimary} />
          <circle cx="36" cy="40" r="2.2" fill={p.accentSecondary} />
        </g>
      );

    case 'mock-pass':
      // Wax-sealed exam certificate scroll with checkmark seal
      return (
        <g opacity={opacity}>
          {/* Certificate body */}
          <rect
            x="33"
            y="32"
            width="34"
            height="34"
            rx="5"
            fill={p.enamelTop}
            stroke={p.accentDark}
            strokeWidth="2"
          />
          {/* Text lines */}
          <path
            d="M40 40 H60 M40 46 H56 M40 52 H50"
            stroke={p.accentPrimary}
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Ribbon tails */}
          <path
            d="M54 61 L51 72 L56 69 L60 72 L59 61 Z"
            fill={p.accentDark}
          />
          {/* Wax seal */}
          <circle
            cx="57"
            cy="57"
            r="8.5"
            fill={p.accentPrimary}
            stroke={p.accentDark}
            strokeWidth="1.6"
          />
          <path
            d="M53.5 57 L56 59.8 L61 54.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      );

    case 'mock-ace':
      // Winged precision stopwatch / diamond ace crest
      return (
        <g opacity={opacity}>
          {/* Left & Right Wings */}
          <path
            d="M36 47 C29 44 26 49 29 53 C31 55 34 55 36 53 Z"
            fill={p.accentSecondary}
            stroke={p.accentDark}
            strokeWidth="1.4"
          />
          <path
            d="M64 47 C71 44 74 49 71 53 C69 55 66 55 64 53 Z"
            fill={p.accentSecondary}
            stroke={p.accentDark}
            strokeWidth="1.4"
          />
          {/* Stopwatch top button */}
          <path
            d="M46 30 H54 M50 30 V35"
            stroke={p.accentDark}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Watch body */}
          <circle
            cx="50"
            cy="52"
            r="16"
            fill={p.accentPrimary}
            stroke={p.accentDark}
            strokeWidth="2"
          />
          <circle cx="50" cy="52" r="11.5" fill={p.enamelTop} />
          {/* Ace diamond / lightning hand */}
          <polygon
            points="50,43 56,52 50,61 44,52"
            fill={p.accentSecondary}
            stroke={p.accentDark}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="52" r="2.2" fill={p.accentDark} />
        </g>
      );

    case 'all-stages':
      // 6-node constellation summit with golden flag
      return (
        <g opacity={opacity}>
          {/* Mountain summit */}
          <path
            d="M29 66 L45 43 L54 54 L61 46 L71 66 Z"
            fill={p.accentPrimary}
            stroke={p.accentDark}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Snow cap */}
          <path
            d="M45 43 L40 50 L45 48.5 L49.5 50.5 Z"
            fill="#FFFFFF"
            opacity="0.9"
          />
          {/* Summit flag */}
          <path
            d="M45 43 V31"
            stroke={p.accentDark}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M45 31 L58 35 L45 39 Z"
            fill={p.accentSecondary}
            stroke={p.accentDark}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* 6 stage stars arc */}
          <circle cx="33" cy="39" r="2" fill={p.accentSecondary} />
          <circle cx="38" cy="33" r="1.8" fill={p.accentSecondary} />
          <circle cx="62" cy="33" r="2" fill={p.accentSecondary} />
          <circle cx="67" cy="39" r="1.8" fill={p.accentSecondary} />
          <circle cx="33" cy="47" r="1.6" fill={p.accentPrimary} />
          <circle cx="67" cy="47" r="1.6" fill={p.accentPrimary} />
        </g>
      );

    case 'acp-crown':
    default:
      // Imperial 3-peak jeweled ACP Master Crown with sakura-ruby center gem
      return (
        <g opacity={opacity}>
          {/* Subtle halo rays */}
          <path
            d="M50 26 V30 M35 31 L38 34 M65 31 L62 34"
            stroke={p.accentSecondary}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Crown body */}
          <path
            d="M31 61 L29 40 L41 49 L50 34 L59 49 L71 40 L69 61 Z"
            fill={p.accentSecondary}
            stroke={p.accentDark}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Crown base band */}
          <rect
            x="31"
            y="60"
            width="38"
            height="6.5"
            rx="3"
            fill={p.accentPrimary}
            stroke={p.accentDark}
            strokeWidth="1.8"
          />
          {/* Crown tip pearls */}
          <circle
            cx="29"
            cy="39"
            r="2.6"
            fill="#FFFFFF"
            stroke={p.accentDark}
            strokeWidth="1.3"
          />
          <circle
            cx="50"
            cy="33"
            r="3.2"
            fill={p.accentPrimary}
            stroke={p.accentDark}
            strokeWidth="1.4"
          />
          <circle
            cx="71"
            cy="39"
            r="2.6"
            fill="#FFFFFF"
            stroke={p.accentDark}
            strokeWidth="1.3"
          />
          {/* Center sakura-ruby gem */}
          <polygon
            points="50,45 55.5,52 50,58.5 44.5,52"
            fill={p.accentPrimary}
            stroke={p.accentDark}
            strokeWidth="1.4"
          />
          <polygon points="50,47.5 52.8,52 50,55.2 47.2,52" fill="#FFFFFF" opacity="0.6" />
        </g>
      );
  }
}

export function BadgeArtwork({
  artworkKey,
  rarity,
  unlocked,
  size = 'md',
  className = '',
}: BadgeArtworkProps) {
  const uid = useId().replace(/:/g, '');
  const p = unlocked ? RARITY_PALETTES[rarity] : LOCKED_PALETTE;

  const rimGradId = `rim-${uid}`;
  const enamelGradId = `enamel-${uid}`;
  const clipId = `clip-${uid}`;
  const shineGradId = `shine-${uid}`;

  const showShimmer = unlocked && (rarity === 'gold' || rarity === 'legendary');
  const showSparkles = unlocked && rarity === 'legendary';

  // Frame path per rarity
  const renderFrame = () => {
    if (rarity === 'bronze') {
      // Warm copper circular shield medallion with subtle top crest & rivets
      return (
        <>
          <circle
            cx="50"
            cy="50"
            r="44"
            fill={`url(#${rimGradId})`}
            stroke={p.rimDark}
            strokeWidth="2.2"
          />
          <circle
            cx="50"
            cy="50"
            r="38"
            fill="none"
            stroke={p.rimLight}
            strokeWidth="1.4"
            strokeDasharray="2 5.5"
            strokeLinecap="round"
            opacity="0.85"
          />
          <circle
            cx="50"
            cy="50"
            r="34"
            fill={`url(#${enamelGradId})`}
            stroke={p.innerRing}
            strokeWidth="2"
          />
        </>
      );
    }

    if (rarity === 'silver') {
      // Frosted platinum beveled hexagon crest
      return (
        <>
          <polygon
            points="50,5 89,27.5 89,72.5 50,95 11,72.5 11,27.5"
            fill={`url(#${rimGradId})`}
            stroke={p.rimDark}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <polygon
            points="50,11 83.5,30.5 83.5,69.5 50,89 16.5,69.5 16.5,30.5"
            fill="none"
            stroke={p.rimLight}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <polygon
            points="50,16 79,33 79,67 50,84 21,67 21,33"
            fill={`url(#${enamelGradId})`}
            stroke={p.innerRing}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </>
      );
    }

    if (rarity === 'gold') {
      // Sunlit 24k laurel medallion
      return (
        <>
          {/* Outer scalloped laurel wreath accents */}
          <path
            d="M15 62 C9 48 13 30 24 19 M85 62 C91 48 87 30 76 19"
            fill="none"
            stroke={p.rimMid}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray="4 4"
          />
          <circle
            cx="50"
            cy="50"
            r="41.5"
            fill={`url(#${rimGradId})`}
            stroke={p.rimDark}
            strokeWidth="2.2"
          />
          <circle
            cx="50"
            cy="50"
            r="36.5"
            fill="none"
            stroke="#FFF9D6"
            strokeWidth="1.5"
            opacity="0.9"
          />
          <circle
            cx="50"
            cy="50"
            r="33.5"
            fill={`url(#${enamelGradId})`}
            stroke={p.innerRing}
            strokeWidth="2"
          />
          {/* Top crown jewel dot */}
          <circle
            cx="50"
            cy="8.5"
            r="3.2"
            fill="#FFF7C2"
            stroke={p.rimDark}
            strokeWidth="1.3"
          />
        </>
      );
    }

    // Legendary: Sakura-gold 8-point prism crest
    return (
      <>
        <polygon
          points="50,4 64,14 82,18 86,36 96,50 86,64 82,82 64,86 50,96 36,86 18,82 14,64 4,50 14,36 18,18 36,14"
          fill={`url(#${rimGradId})`}
          stroke={p.rimDark}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle
          cx="50"
          cy="50"
          r="37"
          fill="none"
          stroke="#FFF2B8"
          strokeWidth="2"
        />
        <circle
          cx="50"
          cy="50"
          r="33.5"
          fill={`url(#${enamelGradId})`}
          stroke={p.innerRing}
          strokeWidth="2"
        />
      </>
    );
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${
        SIZE_MAP[size]
      } ${unlocked && rarity === 'legendary' ? 'animate-holo-glow' : ''} ${className}`}
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full overflow-visible drop-shadow-[0_4px_8px_rgba(120,76,40,0.18)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={rimGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={p.rimLight} />
            <stop offset="50%" stopColor={p.rimMid} />
            <stop offset="100%" stopColor={p.rimDark} />
          </linearGradient>

          <linearGradient id={enamelGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={p.enamelTop} />
            <stop offset="100%" stopColor={p.enamelBottom} />
          </linearGradient>

          <linearGradient id={shineGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <clipPath id={clipId}>
            <circle cx="50" cy="50" r="39" />
          </clipPath>
        </defs>

        {/* Rarity Frame */}
        {renderFrame()}

        {/* Subtle enamel upper specular reflection */}
        {unlocked && (
          <ellipse
            cx="50"
            cy="30"
            rx="22"
            ry="10"
            fill="#FFFFFF"
            opacity="0.45"
          />
        )}

        {/* Bespoke Center Illustration */}
        {renderGlyph(artworkKey, p, unlocked)}

        {/* Animated Metallic Shimmer Sweep (Gold & Legendary) */}
        {showShimmer && (
          <g clipPath={`url(#${clipId})`}>
            <rect
              x="0"
              y="0"
              width="42"
              height="100"
              fill={`url(#${shineGradId})`}
              className="animate-badge-shimmer"
            />
          </g>
        )}

        {/* Starlight Sparkles (Legendary) */}
        {showSparkles && (
          <g>
            <path
              d="M15 17 L17 21 L21 23 L17 25 L15 29 L13 25 L9 23 L13 21 Z"
              fill="#FFF3B0"
              className="animate-star-twinkle"
            />
            <path
              d="M86 15 L87.5 18.5 L91 20 L87.5 21.5 L86 25 L84.5 21.5 L81 20 L84.5 18.5 Z"
              fill="#FFD1E3"
              className="animate-star-twinkle"
              style={{ animationDelay: '0.8s' }}
            />
            <path
              d="M84 78 L85.5 81 L88.5 82.5 L85.5 84 L84 87 L82.5 84 L79.5 82.5 L82.5 81 Z"
              fill="#FFF3B0"
              className="animate-star-twinkle"
              style={{ animationDelay: '1.4s' }}
            />
          </g>
        )}

        {/* Tactile Lock Emblem for Locked Badges */}
        {!unlocked && (
          <g transform="translate(38, 66)">
            <circle
              cx="12"
              cy="12"
              r="11.5"
              fill="#F8F1E7"
              stroke="#C9B7A3"
              strokeWidth="1.8"
            />
            <path
              d="M8.5 11 V8.8 C8.5 6.8 10.1 5.3 12 5.3 C13.9 5.3 15.5 6.8 15.5 8.8 V11"
              fill="none"
              stroke="#9D8975"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <rect
              x="7.2"
              y="10.6"
              width="9.6"
              height="7.4"
              rx="2"
              fill="#A89480"
            />
            <circle cx="12" cy="14.2" r="1.2" fill="#F8F1E7" />
          </g>
        )}
      </svg>
    </div>
  );
}
