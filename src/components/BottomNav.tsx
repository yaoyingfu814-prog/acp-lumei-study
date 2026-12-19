import { Map, Zap, BookHeart, Sparkles } from 'lucide-react';
import type { MainTab } from '../types';

interface BottomNavProps {
  activeTab: MainTab;
  onChange: (tab: MainTab) => void;
  wrongCount: number;
}

const NAV_ITEMS: {
  id: MainTab;
  label: string;
  Icon: typeof Map;
}[] = [
  { id: 'map', label: '阶段地图', Icon: Map },
  { id: 'combo', label: '每日刷题', Icon: Zap },
  { id: 'wrong', label: '错题本', Icon: BookHeart },
  { id: 'growth', label: '成长小屋', Icon: Sparkles },
];

export function BottomNav({ activeTab, onChange, wrongCount }: BottomNavProps) {
  return (
    <nav
      className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-40 px-3 pt-2 bg-white/95 backdrop-blur-md border-t border-[#F6E5D0] shadow-[0_-6px_24px_-8px_rgba(232,152,76,0.18)]"
      style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}
    >
      <div className="grid grid-cols-4 gap-1">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`relative flex flex-col items-center justify-center py-1.5 rounded-2xl transition-all duration-150 ${
                isActive
                  ? 'bg-[#FFF3E0] text-[#E86F20] font-bold scale-[1.02]'
                  : 'text-[#9A8473] hover:text-[#6E5645]'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`w-5 h-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`}
                />
                {id === 'wrong' && wrongCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF6B93] text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                    {wrongCount > 99 ? '99+' : wrongCount}
                  </span>
                )}
              </div>
              <span className="text-[11px] mt-1 leading-none">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
