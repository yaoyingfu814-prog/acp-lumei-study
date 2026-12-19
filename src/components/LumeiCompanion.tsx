import { useState, useCallback } from 'react';
import { Sparkles, Heart, Check } from 'lucide-react';
import lumeiRaw from '../data/lumei.json';
import type {
  LumeiAccessory,
  LumeiAccessoryId,
  LumeiBondLevel,
  LumeiMood,
  LumeiQuotesConfig,
} from '../types';

const LUMEI_DATA = lumeiRaw as LumeiQuotesConfig;

interface FloatingParticle {
  id: number;
  kind: 'heart' | 'carrot' | 'star';
  x: number;
  txMid: number;
  txEnd: number;
}

const MOOD_META: Record<
  LumeiMood,
  { label: string; auraBg: string; ringBorder: string; badgeClass: string }
> = {
  idle: {
    label: '元气待命',
    auraBg: 'radial-gradient(circle, rgba(255,214,130,0.48) 0%, rgba(255,244,224,0) 70%)',
    ringBorder: 'border-[#FFE2B5]',
    badgeClass: 'bg-[#FFF3DF] text-[#C8661A]',
  },
  cheering: {
    label: '加油打气',
    auraBg: 'radial-gradient(circle, rgba(255,158,92,0.5) 0%, rgba(255,240,225,0) 70%)',
    ringBorder: 'border-[#FFC896]',
    badgeClass: 'bg-[#FFF0DF] text-[#D96518]',
  },
  proud: {
    label: '超级骄傲',
    auraBg: 'radial-gradient(circle, rgba(255,209,102,0.58) 0%, rgba(255,246,214,0) 70%)',
    ringBorder: 'border-[#FFD470]',
    badgeClass: 'bg-[#FFF6D6] text-[#B86F00]',
  },
  encouraging: {
    label: '温柔抱抱',
    auraBg: 'radial-gradient(circle, rgba(255,148,184,0.46) 0%, rgba(255,240,245,0) 70%)',
    ringBorder: 'border-[#FFC4D8]',
    badgeClass: 'bg-[#FFEAF1] text-[#D64572]',
  },
  examFocus: {
    label: '考场专注',
    auraBg: 'radial-gradient(circle, rgba(132,184,255,0.42) 0%, rgba(238,246,255,0) 70%)',
    ringBorder: 'border-[#C4DCFF]',
    badgeClass: 'bg-[#EEF5FF] text-[#356AC3]',
  },
  celebrating: {
    label: '高光庆祝',
    auraBg: 'radial-gradient(circle, rgba(255,124,163,0.54) 0%, rgba(255,209,102,0.28) 45%, rgba(255,245,248,0) 72%)',
    ringBorder: 'border-[#FFB5CE]',
    badgeClass: 'bg-gradient-to-r from-[#FFE7F0] to-[#FFF3D1] text-[#C93B6B]',
  },
};

/**
 * Crisp standalone SVG icon preview for each Lumei wearable accessory.
 * Used in quick switcher pills, wardrobe cards, and BadgeDetailModal.
 */
export function AccessoryIcon({
  accessoryId,
  className = 'w-6 h-6',
}: {
  accessoryId: LumeiAccessoryId;
  className?: string;
}) {
  switch (accessoryId) {
    case 'carrot-ribbon':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          {/* Left bow loop */}
          <path
            d="M22 24 C14 14 5 16 7 25 C9 32 16 31 22 25 Z"
            fill="#FF7CA3"
            stroke="#C93E6A"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Right bow loop */}
          <path
            d="M26 24 C34 14 43 16 41 25 C39 32 32 31 26 25 Z"
            fill="#FF94B5"
            stroke="#C93E6A"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Tails */}
          <path
            d="M21 27 L15 39 L21 36 L23 28 Z M27 27 L33 39 L27 36 L25 28 Z"
            fill="#FF7CA3"
            stroke="#C93E6A"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Mini carrot knot charm */}
          <ellipse
            cx="24"
            cy="24.5"
            rx="4.2"
            ry="5"
            fill="#FF8C42"
            stroke="#B85214"
            strokeWidth="1.8"
          />
          <path
            d="M24 19.5 C22 15 19 15 21 18.5 M24 19.5 C26 15 29 15 27 18.5"
            fill="none"
            stroke="#59B849"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'scholar-glasses':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <circle
            cx="15"
            cy="25"
            r="8.5"
            fill="rgba(255,248,230,0.65)"
            stroke="#D9911A"
            strokeWidth="2.8"
          />
          <circle
            cx="33"
            cy="25"
            r="8.5"
            fill="rgba(255,248,230,0.65)"
            stroke="#D9911A"
            strokeWidth="2.8"
          />
          <path
            d="M23.5 24 C24 22 24.5 22 24.5 24"
            fill="none"
            stroke="#B3700B"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M11 22 L14 19 M29 22 L32 19"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'rag-cape':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path
            d="M14 12 L34 12 L42 38 C34 42 14 42 6 38 Z"
            fill="#FF8C42"
            stroke="#B85214"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M16 14 L32 14 L38 35 C31 38 17 38 10 35 Z"
            fill="#FFA766"
          />
          {/* Gold collar trim & clasp */}
          <path
            d="M14 12 Q24 18 34 12"
            fill="none"
            stroke="#FFD166"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle
            cx="24"
            cy="16"
            r="3.2"
            fill="#FFD166"
            stroke="#B3700B"
            strokeWidth="1.5"
          />
        </svg>
      );

    case 'golden-laurel':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path
            d="M19 38 C10 33 7 22 13 12"
            fill="none"
            stroke="#D9911A"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M29 38 C38 33 41 22 35 12"
            fill="none"
            stroke="#D9911A"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Left leaves */}
          <ellipse cx="11" cy="25" rx="4.5" ry="2.2" transform="rotate(-35 11 25)" fill="#FFD166" stroke="#B3700B" strokeWidth="1.2" />
          <ellipse cx="13" cy="17" rx="4.5" ry="2.2" transform="rotate(-15 13 17)" fill="#FFE082" stroke="#B3700B" strokeWidth="1.2" />
          <ellipse cx="14" cy="33" rx="4.5" ry="2.2" transform="rotate(-55 14 33)" fill="#F4B429" stroke="#B3700B" strokeWidth="1.2" />
          {/* Right leaves */}
          <ellipse cx="37" cy="25" rx="4.5" ry="2.2" transform="rotate(35 37 25)" fill="#FFD166" stroke="#B3700B" strokeWidth="1.2" />
          <ellipse cx="35" cy="17" rx="4.5" ry="2.2" transform="rotate(15 35 17)" fill="#FFE082" stroke="#B3700B" strokeWidth="1.2" />
          <ellipse cx="34" cy="33" rx="4.5" ry="2.2" transform="rotate(55 34 33)" fill="#F4B429" stroke="#B3700B" strokeWidth="1.2" />
          {/* Top star */}
          <polygon
            points="24,8 25.8,12 30,12.5 26.8,15.3 27.6,19.5 24,17.3 20.4,19.5 21.2,15.3 18,12.5 22.2,12"
            fill="#FFD166"
            stroke="#B3700B"
            strokeWidth="1.2"
          />
        </svg>
      );

    case 'acp-crown':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
          <path
            d="M9 34 L7 16 L17 24 L24 11 L31 24 L41 16 L39 34 Z"
            fill="#FFD166"
            stroke="#B3700B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect
            x="9"
            y="33"
            width="30"
            height="5.5"
            rx="2.5"
            fill="#FF7CA3"
            stroke="#B83B66"
            strokeWidth="1.6"
          />
          <circle cx="24" cy="25" r="3.2" fill="#FF6B9A" stroke="#B83B66" strokeWidth="1.3" />
          <circle cx="24" cy="10.5" r="2.6" fill="#FF7CA3" stroke="#B83B66" strokeWidth="1.2" />
          <circle cx="7.5" cy="15.5" r="2.2" fill="#FFF7CC" stroke="#B3700B" strokeWidth="1.2" />
          <circle cx="40.5" cy="15.5" r="2.2" fill="#FFF7CC" stroke="#B3700B" strokeWidth="1.2" />
        </svg>
      );
  }
}

/**
 * Reusable Lumei transparent PNG layered with her equipped SVG accessory.
 * Preserves ./images/lumei.png untouched and aligns accessories to her exact silhouette.
 */
export function LumeiAvatarWithAccessory({
  equippedAccessory,
  bouncing = false,
  size = 'md',
}: {
  equippedAccessory: LumeiAccessoryId | null;
  bouncing?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const boxSize =
    size === 'sm'
      ? 'w-16 h-20'
      : size === 'lg'
        ? 'w-28 h-34'
        : 'w-24 h-28';

  return (
    <div
      className={`relative ${boxSize} flex items-center justify-center select-none ${
        bouncing ? 'animate-lumei-bounce' : 'animate-lumei-bob'
      }`}
    >
      {/* Back-layer accessory: RAG Scholar Cape drapes behind Lumei's shoulders */}
      {equippedAccessory === 'rag-cape' && (
        <svg
          viewBox="0 0 100 120"
          className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-visible"
          aria-hidden="true"
        >
          <path
            d="M24 63 C14 75 7 92 10 104 C26 111 74 111 90 104 C93 92 86 75 76 63 Z"
            fill="url(#capeGrad)"
            stroke="#C75C1E"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M15 99 C32 105 68 105 85 99"
            fill="none"
            stroke="#FFD166"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <defs>
            <linearGradient id="capeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FF9A4D" />
              <stop offset="100%" stopColor="#E8662E" />
            </linearGradient>
          </defs>
        </svg>
      )}

      {/* Untouched transparent Lumei PNG */}
      <img
        src="./images/lumei.png"
        alt="伴学小萌物噜妹"
        className="relative z-10 w-[86%] h-[92%] object-contain drop-shadow-[0_6px_10px_rgba(180,110,55,0.18)]"
        draggable={false}
      />

      {/* Front-layer accessories */}
      {equippedAccessory === 'carrot-ribbon' && (
        <svg
          viewBox="0 0 100 120"
          className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible"
          aria-hidden="true"
        >
          <g transform="translate(65, 19) rotate(20) scale(0.58)">
            <path
              d="M22 24 C13 13 4 16 6 25 C8 33 16 32 22 25 Z"
              fill="#FF7CA3"
              stroke="#C93E6A"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M26 24 C35 13 44 16 42 25 C40 33 32 32 26 25 Z"
              fill="#FF98B8"
              stroke="#C93E6A"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M21 27 L14 40 L21 36 L23 28 Z M27 27 L34 40 L27 36 L25 28 Z"
              fill="#FF7CA3"
              stroke="#C93E6A"
              strokeWidth="1.8"
            />
            <ellipse
              cx="24"
              cy="24.5"
              rx="4.6"
              ry="5.5"
              fill="#FF8C42"
              stroke="#B85214"
              strokeWidth="2"
            />
            <path
              d="M24 19 C22 14 19 14 21 18 M24 19 C26 14 29 14 27 18"
              fill="none"
              stroke="#59B849"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        </svg>
      )}

      {equippedAccessory === 'scholar-glasses' && (
        <svg
          viewBox="0 0 100 120"
          className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible"
          aria-hidden="true"
        >
          {/* Aligned directly over Lumei's two eyes (x≈37 & x≈63, y≈35) */}
          <circle
            cx="37.5"
            cy="35.5"
            r="9.8"
            fill="rgba(255, 250, 236, 0.28)"
            stroke="#D9911A"
            strokeWidth="2.6"
          />
          <circle
            cx="62.5"
            cy="35.5"
            r="9.8"
            fill="rgba(255, 250, 236, 0.28)"
            stroke="#D9911A"
            strokeWidth="2.6"
          />
          {/* Bridge */}
          <path
            d="M47.3 34.5 Q50 32.5 52.7 34.5"
            fill="none"
            stroke="#B8730B"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Delicate lens sheen */}
          <path
            d="M33 31.5 L36 29 M58 31.5 L61 29"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.85"
          />
        </svg>
      )}

      {equippedAccessory === 'rag-cape' && (
        <svg
          viewBox="0 0 100 120"
          className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible"
          aria-hidden="true"
        >
          {/* Golden collar clasp gem right at Lumei's pink romper bow */}
          <path
            d="M38 64 Q50 70 62 64"
            fill="none"
            stroke="#FFD166"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle
            cx="50"
            cy="67"
            r="4.2"
            fill="#FFD166"
            stroke="#B3700B"
            strokeWidth="1.6"
          />
          <circle cx="50" cy="67" r="1.8" fill="#FF7CA3" />
        </svg>
      )}

      {equippedAccessory === 'golden-laurel' && (
        <svg
          viewBox="0 0 100 120"
          className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible"
          aria-hidden="true"
        >
          {/* Golden laurel framing Lumei's bonnet curve */}
          <path
            d="M17 48 C12 34 17 18 32 13"
            fill="none"
            stroke="#D9911A"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M83 48 C88 34 83 18 68 13"
            fill="none"
            stroke="#D9911A"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Left leaves */}
          <ellipse cx="14.5" cy="39" rx="5" ry="2.4" transform="rotate(-40 14.5 39)" fill="#FFD166" stroke="#B3700B" strokeWidth="1.1" />
          <ellipse cx="16.5" cy="28" rx="5" ry="2.4" transform="rotate(-22 16.5 28)" fill="#FFE28A" stroke="#B3700B" strokeWidth="1.1" />
          <ellipse cx="23.5" cy="18.5" rx="4.8" ry="2.2" transform="rotate(8 23.5 18.5)" fill="#F4B429" stroke="#B3700B" strokeWidth="1.1" />
          {/* Right leaves */}
          <ellipse cx="85.5" cy="39" rx="5" ry="2.4" transform="rotate(40 85.5 39)" fill="#FFD166" stroke="#B3700B" strokeWidth="1.1" />
          <ellipse cx="83.5" cy="28" rx="5" ry="2.4" transform="rotate(22 83.5 28)" fill="#FFE28A" stroke="#B3700B" strokeWidth="1.1" />
          <ellipse cx="76.5" cy="18.5" rx="4.8" ry="2.2" transform="rotate(-8 76.5 18.5)" fill="#F4B429" stroke="#B3700B" strokeWidth="1.1" />
          {/* Twin sparkles */}
          <path
            d="M12 18 L13.5 21 L16.5 22.5 L13.5 24 L12 27 L10.5 24 L7.5 22.5 L10.5 21 Z"
            fill="#FFF3B0"
            className="animate-star-twinkle"
          />
          <path
            d="M88 18 L89.5 21 L92.5 22.5 L89.5 24 L88 27 L86.5 24 L83.5 22.5 L86.5 21 Z"
            fill="#FFF3B0"
            className="animate-star-twinkle"
            style={{ animationDelay: '0.7s' }}
          />
        </svg>
      )}

      {equippedAccessory === 'acp-crown' && (
        <svg
          viewBox="0 0 100 120"
          className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible"
          aria-hidden="true"
        >
          {/* Perched regally atop Lumei's cream hat ring */}
          <g transform="translate(27, -7) scale(0.95)">
            <path
              d="M9 28 L6 12 L16 19 L24 7 L32 19 L42 12 L39 28 Z"
              fill="#FFD166"
              stroke="#B3700B"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <rect
              x="9"
              y="27"
              width="30"
              height="5"
              rx="2.5"
              fill="#FF7CA3"
              stroke="#B83B66"
              strokeWidth="1.5"
            />
            <polygon
              points="24,15 27.5,20 24,24.5 20.5,20"
              fill="#FF5C93"
              stroke="#B83B66"
              strokeWidth="1.2"
            />
            <circle cx="24" cy="6.5" r="2.5" fill="#FF7CA3" stroke="#B83B66" strokeWidth="1.2" />
            <circle cx="6" cy="11.5" r="2.1" fill="#FFF7CC" stroke="#B3700B" strokeWidth="1.2" />
            <circle cx="42" cy="11.5" r="2.1" fill="#FFF7CC" stroke="#B3700B" strokeWidth="1.2" />
          </g>
          {/* Starlight sparkles */}
          <path
            d="M20 8 L21.5 11.5 L25 13 L21.5 14.5 L20 18 L18.5 14.5 L15 13 L18.5 11.5 Z"
            fill="#FFF3B0"
            className="animate-star-twinkle"
          />
          <path
            d="M81 9 L82.5 12 L85.5 13.5 L82.5 15 L81 18 L79.5 15 L76.5 13.5 L79.5 12 Z"
            fill="#FFD1E3"
            className="animate-star-twinkle"
            style={{ animationDelay: '0.9s' }}
          />
        </svg>
      )}
    </div>
  );
}

export interface LumeiCompanionProps {
  mood?: LumeiMood;
  bondLevel: LumeiBondLevel;
  bondExp: number;
  nextBondLevel?: LumeiBondLevel | null;
  equippedAccessory: LumeiAccessoryId | null;
  unlockedAccessories: LumeiAccessory[];
  onEquipAccessory: (accessoryId: LumeiAccessoryId | null) => void;
  speechOverride?: string | null;
  onTapLumei?: () => void;
  compact?: boolean;
}

export function LumeiCompanion({
  mood = 'idle',
  bondLevel,
  bondExp,
  nextBondLevel = null,
  equippedAccessory,
  unlockedAccessories,
  onEquipAccessory,
  speechOverride = null,
  onTapLumei,
  compact = false,
}: LumeiCompanionProps) {
  const [bouncing, setBouncing] = useState(false);
  const [tapSpeech, setTapSpeech] = useState<string | null>(null);
  const [tapCount, setTapCount] = useState(0);
  const [particles, setParticles] = useState<FloatingParticle[]>([]);

  const moodMeta = MOOD_META[mood] ?? MOOD_META.idle;
  const moodLines = LUMEI_DATA.moodDialogues?.[mood] ?? [];
  const defaultLine =
    speechOverride ||
    tapSpeech ||
    moodLines[0] ||
    LUMEI_DATA.nestQuotes[0]?.text ||
    '今天也要和噜妹一起稳稳拿下 ACP 呀！';

  const handleTap = useCallback(() => {
    setBouncing(false);
    requestAnimationFrame(() => setBouncing(true));

    // Pick a fresh dialogue from tapReactions + moodDialogues + nestQuotes
    const pool = [
      ...(LUMEI_DATA.tapReactions ?? []),
      ...moodLines,
      ...LUMEI_DATA.nestQuotes.map((q) => q.text),
    ];
    if (pool.length > 0) {
      const nextIdx = (tapCount + 1 + Math.floor(Math.random() * Math.max(1, pool.length - 1))) % pool.length;
      setTapSpeech(pool[nextIdx]);
    }
    setTapCount((c) => c + 1);

    // Spawn 3 floating micro-particles (hearts / carrots / stars)
    const now = Date.now();
    const kinds: Array<'heart' | 'carrot' | 'star'> = ['heart', 'carrot', 'star'];
    const burst: FloatingParticle[] = [0, 1, 2].map((i) => ({
      id: now + i,
      kind: kinds[(tapCount + i) % kinds.length],
      x: 22 + i * 26 + Math.round(Math.random() * 10 - 5),
      txMid: (i - 1) * 12,
      txEnd: (i - 1) * 22 + Math.round(Math.random() * 8 - 4),
    }));
    setParticles((prev) => [...prev.slice(-6), ...burst]);
    setTimeout(() => {
      setParticles((prev) => prev.filter((pt) => !burst.some((b) => b.id === pt.id)));
    }, 980);

    onTapLumei?.();
  }, [moodLines, onTapLumei, tapCount]);

  const bondPct = nextBondLevel
    ? Math.min(
        100,
        Math.max(
          8,
          Math.round(
            ((bondExp - bondLevel.minExp) /
              Math.max(1, nextBondLevel.minExp - bondLevel.minExp)) *
              100
          )
        )
      )
    : 100;

  return (
    <div className="card-cozy rounded-3xl p-4 relative overflow-hidden bg-gradient-to-br from-[#FFFDF8] via-[#FFF9EE] to-[#FFF2F7]">
      {/* Header: Title + Bond Level Pill */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-1.5 min-w-0">
          <Sparkles className="w-4 h-4 text-[#FF8C42] shrink-0" />
          <span className="text-xs font-extrabold text-[#D96B1B] truncate">
            噜妹督学小窝
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${moodMeta.badgeClass}`}
          >
            {moodMeta.label}
          </span>
        </div>

        {/* Bond Level Pill */}
        <div
          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFEAF1] border border-[#FFC4D8] text-[#C93B6B] text-[10.5px] font-extrabold shrink-0"
          title={bondLevel.unlockDesc}
        >
          <Heart className="w-3 h-3 fill-[#FF6B9A] text-[#FF6B9A]" />
          <span>
            Lv.{bondLevel.level} {bondLevel.title}
          </span>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={handleTap}
          aria-label="点击噜妹互动"
          className={`relative shrink-0 ${
            compact ? 'w-22 h-26' : 'w-26 h-30'
          } flex items-center justify-center rounded-2xl bg-[#FFF7E9]/90 border ${
            moodMeta.ringBorder
          } active:scale-95 transition-transform cursor-pointer overflow-visible`}
        >
          {/* Mood Aura Pulse */}
          <span
            className="absolute inset-1 rounded-full animate-aura-pulse pointer-events-none"
            style={{ background: moodMeta.auraBg }}
          />

          {/* Lumei + Layered SVG Accessory */}
          <div onAnimationEnd={() => setBouncing(false)}>
            <LumeiAvatarWithAccessory
              equippedAccessory={equippedAccessory}
              bouncing={bouncing}
              size={compact ? 'md' : 'md'}
            />
          </div>

          {/* Floating Tap Micro-Particles */}
          {particles.map((pt) => (
            <span
              key={pt.id}
              className="absolute top-3 pointer-events-none z-30 animate-float-particle text-sm"
              style={
                {
                  left: `${pt.x}%`,
                  '--tx-mid': `${pt.txMid}px`,
                  '--tx-end': `${pt.txEnd}px`,
                } as React.CSSProperties
              }
            >
              {pt.kind === 'heart' ? (
                <svg viewBox="0 0 20 20" className="w-4 h-4 fill-[#FF6B9A]">
                  <path d="M10 17.5 C10 17.5 2.5 12.6 2.5 7.2 C2.5 4.7 4.4 3 6.7 3 C8.2 3 9.4 3.8 10 5 C10.6 3.8 11.8 3 13.3 3 C15.6 3 17.5 4.7 17.5 7.2 C17.5 12.6 10 17.5 10 17.5 Z" />
                </svg>
              ) : pt.kind === 'carrot' ? (
                <svg viewBox="0 0 20 20" className="w-4 h-4">
                  <path d="M10 18 L5.5 8 C5.5 6 7.5 5 10 5 C12.5 5 14.5 6 14.5 8 Z" fill="#FF8C42" />
                  <path d="M10 5 C8.5 2.5 7 2.5 8 4.5 M10 5 C11.5 2.5 13 2.5 12 4.5" stroke="#59B849" strokeWidth="1.6" strokeLinecap="round" fill="none" />
                </svg>
              ) : (
                <svg viewBox="0 0 20 20" className="w-3.5 h-3.5 fill-[#FFD166]">
                  <path d="M10 2 L12 8 L18 10 L12 12 L10 18 L8 12 L2 10 L8 8 Z" />
                </svg>
              )}
            </span>
          ))}
        </button>

        {/* Speech Bubble + Bond Progress */}
        <div className="flex-1 min-w-0 space-y-2">
          <div
            onClick={handleTap}
            className="bg-white rounded-2xl p-3 border border-[#F5E4CF] shadow-xs cursor-pointer relative active:scale-[0.99] transition-transform"
          >
            {/* Tiny speech pointer */}
            <span className="absolute -left-1.5 top-5 w-3 h-3 bg-white border-l border-b border-[#F5E4CF] rotate-45" />
            <p className="text-[13px] text-[#4A3728] leading-relaxed font-medium relative z-10">
              {defaultLine}
            </p>
            <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#A28876]">
              <span>点一点噜妹互动</span>
              <span>亲密度 {bondExp} EXP</span>
            </div>
          </div>

          {/* Slim Bond Progress Bar */}
          <div className="px-0.5">
            <div className="h-1.5 w-full rounded-full bg-[#F5E6D3] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${bondPct}%`,
                  background: `linear-gradient(90deg, #FFB35C 0%, ${bondLevel.auraColor || '#FF7CA3'} 100%)`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Accessory Switcher Pills */}
      {!compact && (
        <div className="mt-3 pt-2.5 border-t border-[#F4E6D6]">
          {unlockedAccessories.length > 0 ? (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <span className="text-[10.5px] font-bold text-[#9A816E] shrink-0 mr-0.5">
                换装：
              </span>
              <button
                type="button"
                onClick={() => onEquipAccessory(null)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 border transition-all ${
                  equippedAccessory === null
                    ? 'bg-[#FFF0DF] border-[#FFB87A] text-[#C8661A]'
                    : 'bg-white border-[#EFE0CE] text-[#8E7766]'
                }`}
              >
                原版
              </button>
              {unlockedAccessories.map((acc) => {
                const active = equippedAccessory === acc.id;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => onEquipAccessory(active ? null : acc.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 border transition-all ${
                      active
                        ? 'bg-[#FFEAF1] border-[#FF99BA] text-[#C93B6B] shadow-xs'
                        : 'bg-white border-[#EFE0CE] text-[#6E5645]'
                    }`}
                  >
                    <AccessoryIcon accessoryId={acc.id} className="w-3.5 h-3.5" />
                    <span>{acc.name}</span>
                    {active && <Check className="w-3 h-3" />}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center justify-between text-[11px] text-[#9A816E]">
              <span>解锁 ACP 试炼勋章，即可给噜妹穿戴专属装扮</span>
              <span className="font-bold text-[#E86F20] shrink-0 ml-2">5款待解锁</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
