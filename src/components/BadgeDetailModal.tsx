import { createPortal } from 'react-dom';
import { X, Sparkles, CheckCircle2, ShieldCheck, Lock } from 'lucide-react';
import { BadgeArtwork } from './BadgeArtwork';
import { AccessoryIcon } from './LumeiCompanion';
import type {
  BadgeCategory,
  BadgeProgress,
  BadgeRarity,
  LumeiAccessory,
  LumeiAccessoryId,
} from '../types';

export interface BadgeDetailModalProps {
  badgeProgress: BadgeProgress | null;
  accessory?: LumeiAccessory | null;
  equippedAccessory?: LumeiAccessoryId | null;
  onClose: () => void;
  onEquipAccessory?: (accessoryId: LumeiAccessoryId | null) => void;
}

const RARITY_META: Record<
  BadgeRarity,
  { label: string; ribbonClass: string; headerBg: string; barGradient: string }
> = {
  bronze: {
    label: '青铜试炼',
    ribbonClass: 'bg-[#FFF0E2] border-[#E8B185] text-[#9D5224]',
    headerBg: 'from-[#FFF8F0] via-[#FFFDF9] to-[#FDEBD8]',
    barGradient: 'from-[#E59866] to-[#C96B33]',
  },
  silver: {
    label: '白银精锐',
    ribbonClass: 'bg-[#F0F5FC] border-[#BDD0E6] text-[#45638A]',
    headerBg: 'from-[#F7FAFF] via-[#FFFFFF] to-[#EAEFF7]',
    barGradient: 'from-[#8EB2DC] to-[#5B7FA8]',
  },
  gold: {
    label: '黄金大师',
    ribbonClass: 'bg-[#FFF6D6] border-[#F2C95C] text-[#A86600]',
    headerBg: 'from-[#FFFBEF] via-[#FFFFFF] to-[#FFF0C2]',
    barGradient: 'from-[#FFD166] via-[#FFA93A] to-[#E88316]',
  },
  legendary: {
    label: '传说荣耀',
    ribbonClass: 'bg-gradient-to-r from-[#FFE6F0] to-[#FFF2C9] border-[#FF9BBC] text-[#B83264]',
    headerBg: 'from-[#FFF4F8] via-[#FFFDF7] to-[#FFE7F1]',
    barGradient: 'from-[#FF7CA3] via-[#FFB347] to-[#FF6B9A]',
  },
};

const CATEGORY_LABEL: Record<BadgeCategory, string> = {
  stage: '阶段精通',
  accuracy: '精准答题',
  mock: '模考实战',
  mastery: '综合大师',
};

export function BadgeDetailModal({
  badgeProgress,
  accessory = null,
  equippedAccessory = null,
  onClose,
  onEquipAccessory,
}: BadgeDetailModalProps) {
  if (!badgeProgress) return null;

  const { badge, current, target, percent, unlocked } = badgeProgress;
  const rarityMeta = RARITY_META[badge.rarity];
  const isEquipped =
    Boolean(accessory) && equippedAccessory === accessory?.id;

  const modalContent = (
    <div
      className="fixed inset-0 z-[80] bg-[#2C1E14]/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-3 pb-6 sm:p-4 animate-modal-fade"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={badge.name}
    >
      <div
        className="w-full max-w-[440px] max-h-[85vh] overflow-y-auto no-scrollbar bg-white rounded-3xl border-2 border-[#F5E0C8] shadow-2xl animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Showcase Stage */}
        <div
          className={`relative px-5 pt-5 pb-4 bg-gradient-to-b ${rarityMeta.headerBg} border-b border-[#F4E6D6] text-center`}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭勋章详情"
            className="absolute right-3.5 top-3.5 w-8 h-8 rounded-full bg-white/85 border border-[#EFE0CE] flex items-center justify-center text-[#7C6554] active:scale-90 transition-transform"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Rarity + Category Pills */}
          <div className="flex items-center justify-center gap-1.5 mb-3">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${rarityMeta.ribbonClass}`}
            >
              {rarityMeta.label}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/90 border border-[#EFE0CE] text-[#8A7361]">
              {CATEGORY_LABEL[badge.category]}
            </span>
          </div>

          {/* Large Collectible Medallion */}
          <div className="flex justify-center py-1">
            <div className={unlocked ? 'animate-badge-float' : ''}>
              <BadgeArtwork
                artworkKey={badge.artworkKey}
                rarity={badge.rarity}
                unlocked={unlocked}
                size="lg"
              />
            </div>
          </div>

          <h2 className="text-[20px] font-extrabold text-[#3D2C20] mt-2 leading-tight">
            {badge.name}
          </h2>
          <p className="text-xs font-semibold text-[#8A7361] mt-1">
            {badge.subtitle}
          </p>

          {/* Status & Reward Strip */}
          <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 border border-[#F3E1CC] text-xs font-extrabold">
            {unlocked ? (
              <span className="inline-flex items-center gap-1 text-[#24A159]">
                <CheckCircle2 className="w-3.5 h-3.5" /> 已解锁荣耀
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[#9A816E]">
                <Lock className="w-3.5 h-3.5" /> 试炼进行中
              </span>
            )}
            <span className="text-[#E0CEB9]">|</span>
            <span className="text-[#D96618]">
              {unlocked ? '已领奖励' : '解锁奖励'} +{badge.rewardCarrots} 🥕
            </span>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-4 space-y-3.5">
          {/* Live Progress Box */}
          <div className="rounded-2xl bg-[#FFFBF4] border border-[#F4E4CE] p-3.5">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-extrabold text-[#5E4736]">试炼达成条件</span>
              <span className="font-extrabold text-[#E86F20]">
                {current} / {target}（{percent}%）
              </span>
            </div>
            <p className="text-xs text-[#7C6554] leading-relaxed mb-2.5">
              {badge.conditionText}
            </p>
            <div className="h-2.5 w-full rounded-full bg-[#F2E4D2] overflow-hidden">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${rarityMeta.barGradient} transition-all duration-500`}
                style={{ width: `${Math.max(percent, unlocked ? 100 : 4)}%` }}
              />
            </div>
          </div>

          {/* Exam Value Callout */}
          <div className="rounded-2xl bg-gradient-to-br from-[#FFF6EB] to-[#FFF2F6] border border-[#F9D9BD] p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#C85C16] mb-1.5">
              <ShieldCheck className="w-4 h-4 text-[#FF8435] shrink-0" />
              <span>为什么这项试炼帮你过 ACP</span>
            </div>
            <p className="text-[12.5px] text-[#574131] leading-relaxed font-medium">
              {badge.examValue}
            </p>
          </div>

          {/* Unlockable Lumei Accessory Preview */}
          {accessory && (
            <div className="rounded-2xl bg-[#FFF8FB] border border-[#FFD1E2] p-3.5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white border border-[#FFC4D8] flex items-center justify-center shrink-0 shadow-xs">
                  <AccessoryIcon accessoryId={accessory.id} className="w-8 h-8" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1 text-[11px] font-extrabold text-[#D64572]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>噜妹专属装扮奖励</span>
                  </div>
                  <div className="text-sm font-extrabold text-[#3D2C20] mt-0.5">
                    {accessory.name}
                  </div>
                  <p className="text-[11px] text-[#877160] leading-snug mt-0.5">
                    {accessory.desc}
                  </p>
                </div>
              </div>

              {unlocked && onEquipAccessory ? (
                <button
                  type="button"
                  onClick={() =>
                    onEquipAccessory(isEquipped ? null : accessory.id)
                  }
                  className={`mt-3 w-full py-2.5 rounded-2xl text-xs font-extrabold transition-all active:scale-[0.98] ${
                    isEquipped
                      ? 'bg-[#FFEAF1] border border-[#FF9BBC] text-[#C93B6B]'
                      : 'btn-chunky-pink'
                  }`}
                >
                  {isEquipped ? '噜妹正戴着这款装扮（点击摘下）' : '给噜妹戴上'}
                </button>
              ) : (
                <div className="mt-2.5 text-center py-1.5 rounded-xl bg-white/80 border border-[#F5D6E1] text-[11px] font-bold text-[#A57A89]">
                  解锁此勋章后即可为噜妹戴上「{accessory.name}」
                </div>
              )}
            </div>
          )}

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-2xl bg-[#F6ECE1] text-[#6E5645] text-sm font-extrabold active:scale-[0.99] transition-transform"
          >
            我知道了
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
}
