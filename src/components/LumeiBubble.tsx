import type { LumeiToast } from '../hooks/useStudyStore';

interface LumeiBubbleProps {
  toast: LumeiToast | null;
}

const MOOD_STYLES: Record<
  LumeiToast['mood'],
  { bg: string; border: string; badge: string }
> = {
  happy: {
    bg: 'bg-[#FFFDF7]',
    border: 'border-[#FFD166]',
    badge: '✨',
  },
  cheer: {
    bg: 'bg-[#FFF7EE]',
    border: 'border-[#FF9F43]',
    badge: '🎉',
  },
  encourage: {
    bg: 'bg-[#FFF5F8]',
    border: 'border-[#FF9EBB]',
    badge: '💛',
  },
  celebrate: {
    bg: 'bg-gradient-to-r from-[#FFF6D6] via-[#FFFDF7] to-[#FFEAF1]',
    border: 'border-[#FF8C42]',
    badge: '🏆',
  },
};

export function LumeiBubble({ toast }: LumeiBubbleProps) {
  if (!toast) return null;
  const style = MOOD_STYLES[toast.mood];

  return (
    <div
      key={toast.id}
      className={`fixed top-3 left-1/2 z-50 w-[calc(100%-24px)] max-w-[452px] rounded-2xl border-2 ${style.bg} ${style.border} px-3.5 py-2.5 shadow-[0_12px_30px_-6px_rgba(232,126,48,0.28)] flex items-center gap-3 animate-toast-slide pointer-events-none`}
    >
      <div className="relative shrink-0">
        <div className="w-11 h-11 rounded-full bg-[#FFF2D6] border-2 border-[#FFD166] overflow-hidden flex items-center justify-center shadow-inner">
          <img
            src="./images/lumei-avatar.png"
            alt="噜妹"
            className="w-10 h-10 object-contain"
          />
        </div>
        <span className="absolute -bottom-1 -right-1 text-xs bg-white rounded-full w-5 h-5 flex items-center justify-center shadow-sm">
          {style.badge}
        </span>
      </div>

      <div className="flex-1 min-w-0">
        <div className="text-[13px] font-semibold text-[#3D2C20] leading-snug">
          {toast.message}
        </div>
      </div>

      {toast.reward && (
        <div className="shrink-0 px-2.5 py-1 rounded-full bg-[#FF8C42] text-white text-xs font-extrabold shadow-sm">
          {toast.reward}
        </div>
      )}
    </div>
  );
}
