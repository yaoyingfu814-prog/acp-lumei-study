import { useState, useMemo } from 'react';
import {
  Flame,
  RotateCcw,
  Award,
  Target,
  Sparkles,
  Lock,
  Check,
  FileCheck2,
  Heart,
  Archive,
} from 'lucide-react';
import { GAMIFICATION, STAGES } from '../hooks/useStudyStore';
import { BadgeArtwork } from './BadgeArtwork';
import { BadgeDetailModal } from './BadgeDetailModal';
import { LumeiAvatarWithAccessory, AccessoryIcon } from './LumeiCompanion';
import type {
  BadgeProgress,
  LevelConfig,
  LumeiAccessoryId,
  LumeiBondLevel,
  StudyProgress,
} from '../types';

type BadgeFilter = 'all' | 'unlocked' | 'in_progress';

interface GrowthHouseProps {
  progress: StudyProgress;
  currentLevel: LevelConfig;
  nextLevel: LevelConfig | null;
  currentBondLevel: LumeiBondLevel;
  badgeProgressList: BadgeProgress[];
  totalCardsCount: number;
  totalQuizzesCount: number;
  onEquipAccessory: (accessoryId: LumeiAccessoryId | null) => void;
  onOpenArchive: () => void;
  onReset: () => void;
}

const RARITY_LABELS: Record<string, { text: string; cls: string }> = {
  bronze: { text: '青铜', cls: 'bg-[#FBF0E4] text-[#A65E2E]' },
  silver: { text: '白银', cls: 'bg-[#F2F5F8] text-[#5B6B7C]' },
  gold: { text: '黄金', cls: 'bg-[#FFF4D6] text-[#B87400]' },
  legendary: { text: '传奇', cls: 'bg-[#FFEAF1] text-[#D64572]' },
};

export function GrowthHouse({
  progress,
  currentLevel,
  nextLevel,
  currentBondLevel,
  badgeProgressList,
  totalCardsCount,
  totalQuizzesCount,
  onEquipAccessory,
  onOpenArchive,
  onReset,
}: GrowthHouseProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [badgeFilter, setBadgeFilter] = useState<BadgeFilter>('all');
  const [selectedBadgeId, setSelectedBadgeId] = useState<string | null>(null);

  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  const levelPct = nextLevel
    ? Math.min(
        100,
        Math.round(
          ((progress.carrots - currentLevel.minCarrots) /
            (nextLevel.minCarrots - currentLevel.minCarrots)) *
            100
        )
      )
    : 100;

  const unlockedCount = useMemo(
    () => badgeProgressList.filter((b) => b.unlocked).length,
    [badgeProgressList]
  );

  const activeQuests = useMemo(
    () =>
      badgeProgressList
        .filter((b) => !b.unlocked)
        .sort((a, b) => b.percent - a.percent)
        .slice(0, 3),
    [badgeProgressList]
  );

  const filteredBadges = useMemo(() => {
    if (badgeFilter === 'unlocked') {
      return badgeProgressList.filter((b) => b.unlocked);
    }
    if (badgeFilter === 'in_progress') {
      return badgeProgressList.filter((b) => !b.unlocked);
    }
    return badgeProgressList;
  }, [badgeProgressList, badgeFilter]);

  const selectedBadgeProgress = useMemo(
    () =>
      selectedBadgeId
        ? badgeProgressList.find((b) => b.badge.id === selectedBadgeId) ?? null
        : null,
    [badgeProgressList, selectedBadgeId]
  );

  const selectedBadgeAccessory = useMemo(() => {
    if (!selectedBadgeProgress?.badge.unlocksAccessory) return null;
    return (
      GAMIFICATION.accessories.find(
        (a) => a.id === selectedBadgeProgress.badge.unlocksAccessory
      ) ?? null
    );
  }, [selectedBadgeProgress]);

  return (
    <div className="space-y-4 pb-8 animate-pop-in">
      {/* Level, Bond & Carrot Hero Card */}
      <div className="card-cozy rounded-3xl p-5 bg-gradient-to-br from-[#FFF9E8] via-[#FFFDF8] to-[#FFF0F6]">
        <div className="flex items-center gap-4">
          <div className="w-22 h-22 rounded-3xl bg-[#FFF2D6] border-2 border-[#FFD68A] flex items-center justify-center shrink-0 shadow-xs overflow-visible">
            <LumeiAvatarWithAccessory
              equippedAccessory={progress.equippedAccessory}
              size="md"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFEAF1] text-[#D64572] text-[11px] font-extrabold">
                {currentLevel.icon} Lv.{currentLevel.level}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFF3DF] text-[#D96B1B] text-[10.5px] font-extrabold">
                <Heart className="w-3 h-3 fill-[#FF6B93] text-[#FF6B93]" />
                {currentBondLevel.title}
              </span>
            </div>
            <h1 className="text-[20px] font-extrabold text-[#3D2C20] mt-1">
              {currentLevel.title}
            </h1>
            <p className="text-xs text-[#7C6554] mt-0.5 leading-snug">
              {currentLevel.desc}
            </p>
          </div>
        </div>

        {/* Next Level Progress */}
        <div className="mt-4 bg-white/85 rounded-2xl p-3 border border-[#F5E4CF]">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-bold text-[#7C6554]">
              当前胡萝卜能量：
              <span className="text-[#E86F20] font-extrabold text-sm">
                {progress.carrots} 🥕
              </span>
            </span>
            <span className="text-[#9A816E] font-semibold">
              {nextLevel
                ? `距【${nextLevel.title}】还差 ${Math.max(
                    0,
                    nextLevel.minCarrots - progress.carrots
                  )} 🥕`
                : '已达最高段位 👑'}
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-[#F4E6D4] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#FFD166] via-[#FF8C42] to-[#FF7CA3] transition-all duration-500"
              style={{ width: `${Math.max(levelPct, 5)}%` }}
            />
          </div>
        </div>

        {/* Key Stats */}
        <div className="grid grid-cols-3 gap-2 mt-3">
          <div className="rounded-2xl bg-white/90 border border-[#F5E4CF] p-2.5 text-center">
            <div className="text-[11px] text-[#8E7766] font-semibold flex items-center justify-center gap-1">
              <Flame className="w-3.5 h-3.5 text-[#FF6B8B]" /> 连续打卡
            </div>
            <div className="text-lg font-extrabold text-[#3D2C20] mt-0.5">
              {progress.streakDays} 天
            </div>
          </div>

          <div className="rounded-2xl bg-white/90 border border-[#F5E4CF] p-2.5 text-center">
            <div className="text-[11px] text-[#8E7766] font-semibold flex items-center justify-center gap-1">
              <Target className="w-3.5 h-3.5 text-[#FF8C42]" /> 答题正确率
            </div>
            <div className="text-lg font-extrabold text-[#3D2C20] mt-0.5">
              {accuracy}%
            </div>
          </div>

          <div className="rounded-2xl bg-white/90 border border-[#F5E4CF] p-2.5 text-center">
            <div className="text-[11px] text-[#8E7766] font-semibold flex items-center justify-center gap-1">
              <FileCheck2 className="w-3.5 h-3.5 text-[#2EC270]" /> 模考最高
            </div>
            <div className="text-lg font-extrabold text-[#3D2C20] mt-0.5">
              {progress.bestMockScore > 0 ? `${progress.bestMockScore}分` : '--'}
            </div>
          </div>
        </div>
      </div>

      {/* Lumei Accessory Wardrobe */}
      <div className="card-cozy rounded-3xl p-4">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-[15.5px] font-extrabold text-[#3D2C20] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#FF8C42]" /> 噜妹专属衣橱
            </h2>
            <p className="text-[11px] text-[#8E7766]">
              解锁高含金量 ACP 勋章即可为噜妹换装
            </p>
          </div>
          {progress.equippedAccessory && (
            <button
              type="button"
              onClick={() => onEquipAccessory(null)}
              className="text-[11px] font-bold text-[#8E7766] px-2.5 py-1 rounded-full bg-[#FAF2E8] border border-[#EFE0CE]"
            >
              卸下配饰
            </button>
          )}
        </div>

        <div className="grid grid-cols-5 gap-2">
          {GAMIFICATION.accessories.map((acc) => {
            const unlocked = progress.unlockedBadges.includes(
              acc.unlockedByBadgeId
            );
            const equipped = progress.equippedAccessory === acc.id;
            const unlockBadge = GAMIFICATION.badges.find(
              (b) => b.id === acc.unlockedByBadgeId
            );

            return (
              <button
                key={acc.id}
                type="button"
                onClick={() => {
                  if (unlocked) {
                    onEquipAccessory(equipped ? null : acc.id);
                  } else if (unlockBadge) {
                    setSelectedBadgeId(unlockBadge.id);
                  }
                }}
                className={`rounded-2xl p-2 border-2 flex flex-col items-center text-center transition-all active:scale-95 relative ${
                  equipped
                    ? 'bg-[#FFF5E2] border-[#FF8C42] shadow-xs'
                    : unlocked
                      ? 'bg-[#FFFDF9] border-[#FFE0B5]'
                      : 'bg-[#F8F3EC] border-[#ECE0D1] opacity-75'
                }`}
              >
                <div className="w-9 h-9 flex items-center justify-center relative">
                  <div className={unlocked ? '' : 'grayscale opacity-50'}>
                    <AccessoryIcon accessoryId={acc.id} className="w-8 h-8" />
                  </div>
                  {!unlocked && (
                    <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#E8DACB] text-[#7C6554] flex items-center justify-center">
                      <Lock className="w-2.5 h-2.5" />
                    </span>
                  )}
                  {equipped && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FF8C42] text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-extrabold text-[#3D2C20] mt-1 leading-tight line-clamp-1">
                  {acc.name.slice(0, 4)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ACP Challenge Quests Progress */}
      {activeQuests.length > 0 && (
        <div className="card-cozy rounded-3xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[15.5px] font-extrabold text-[#3D2C20] flex items-center gap-1.5">
              <Target className="w-4 h-4 text-[#D64572]" /> ACP 试炼任务进度
            </h2>
            <span className="text-[11px] font-bold text-[#8E7766]">
              点击查看提分价值
            </span>
          </div>

          <div className="space-y-2.5">
            {activeQuests.map((bp) => (
              <button
                key={bp.badge.id}
                type="button"
                onClick={() => setSelectedBadgeId(bp.badge.id)}
                className="w-full text-left rounded-2xl p-3 bg-[#FFFDF9] border border-[#F3E2CE] hover:border-[#FFB87A] transition-colors space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <BadgeArtwork
                      artworkKey={bp.badge.artworkKey}
                      rarity={bp.badge.rarity}
                      unlocked={false}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#3D2C20] truncate">
                        {bp.badge.name}
                      </div>
                      <div className="text-[11px] text-[#877160] line-clamp-1">
                        {bp.badge.conditionText}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-extrabold text-[#E86F20]">
                      {bp.current}/{bp.target}
                    </div>
                    <div className="text-[10px] font-bold text-[#D64572]">
                      +{bp.badge.rewardCarrots} 🥕
                    </div>
                  </div>
                </div>

                <div className="h-2 rounded-full bg-[#F4E6D4] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#FFB35C] to-[#FF7CA3]"
                    style={{ width: `${Math.max(bp.percent, 5)}%` }}
                  />
                </div>

                <p className="text-[11px] text-[#7C6554] bg-[#FFF7EC] rounded-xl px-2.5 py-1.5 leading-snug">
                  <span className="font-extrabold text-[#C96418]">考试价值：</span>
                  {bp.badge.examValue}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Designer Badge Wall */}
      <div className="card-cozy rounded-3xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[15.5px] font-extrabold text-[#3D2C20] flex items-center gap-1.5">
            <Award className="w-4 h-4 text-[#FF8C42]" /> 设计师勋章墙
          </h2>
          <span className="text-xs font-extrabold text-[#D64572]">
            {unlockedCount}/{GAMIFICATION.badges.length}
          </span>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 mb-3">
          {(
            [
              { key: 'all', label: `全部 (${badgeProgressList.length})` },
              { key: 'unlocked', label: `已解锁 (${unlockedCount})` },
              {
                key: 'in_progress',
                label: `冲刺中 (${badgeProgressList.length - unlockedCount})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setBadgeFilter(tab.key)}
              className={`px-3 py-1 rounded-full text-[11px] font-extrabold transition-colors ${
                badgeFilter === tab.key
                  ? 'bg-[#FF8C42] text-white shadow-xs'
                  : 'bg-[#FAF2E8] text-[#877160]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filteredBadges.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#9A8473] font-semibold">
            {badgeFilter === 'unlocked'
              ? '还没有解锁勋章哦，完成上方 ACP 试炼即可点亮第一枚设计师勋章 ✨'
              : '太强啦！全部 10 枚设计师勋章已全数点亮 🏆'}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {filteredBadges.map((bp) => {
              const rarityStyle = RARITY_LABELS[bp.badge.rarity];
              return (
                <button
                  key={bp.badge.id}
                  type="button"
                  onClick={() => setSelectedBadgeId(bp.badge.id)}
                  className={`text-left rounded-2xl p-3 border-2 transition-all active:scale-[0.98] flex flex-col items-center text-center ${
                    bp.unlocked
                      ? 'bg-gradient-to-b from-[#FFFDF7] to-[#FFF4F8] border-[#FFD394] shadow-xs'
                      : 'bg-[#FAF5EF] border-[#EFE3D5]'
                  }`}
                >
                  <div className="w-full flex items-center justify-between mb-1">
                    <span
                      className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${rarityStyle.cls}`}
                    >
                      {rarityStyle.text}
                    </span>
                    <span
                      className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ${
                        bp.unlocked
                          ? 'bg-[#EEFAF3] text-[#24A159]'
                          : 'bg-[#EFE3D5] text-[#8E7766]'
                      }`}
                    >
                      {bp.unlocked ? '已点亮' : `${bp.percent}%`}
                    </span>
                  </div>

                  <div className="my-1">
                    <BadgeArtwork
                      artworkKey={bp.badge.artworkKey}
                      rarity={bp.badge.rarity}
                      unlocked={bp.unlocked}
                      size="md"
                    />
                  </div>

                  <div className="text-[13.5px] font-extrabold text-[#3D2C20] mt-1 leading-tight">
                    {bp.badge.name}
                  </div>
                  <div className="text-[10.5px] text-[#877160] mt-0.5 line-clamp-1">
                    {bp.badge.subtitle}
                  </div>

                  {/* Mini progress bar */}
                  <div className="w-full mt-2 h-1.5 rounded-full bg-[#EFE3D5] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        bp.unlocked
                          ? 'bg-[#3CC67A]'
                          : 'bg-gradient-to-r from-[#FFB35C] to-[#FF7CA3]'
                      }`}
                      style={{ width: `${bp.unlocked ? 100 : Math.max(bp.percent, 6)}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Stage Trophies */}
      <div className="card-cozy rounded-3xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[15.5px] font-extrabold text-[#3D2C20]">
            六阶段通关印记
          </h2>
          <span className="text-xs font-bold text-[#D96B1B]">
            已集齐 {progress.clearedStages.length}/{STAGES.length}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {STAGES.map((stage) => {
            const cleared = progress.clearedStages.includes(stage.id);
            const perfect = progress.perfectStages.includes(stage.id);
            return (
              <div
                key={stage.id}
                className={`rounded-2xl p-2.5 text-center border transition-all relative ${
                  cleared
                    ? 'bg-[#FFF7E6] border-[#FFD384]'
                    : 'bg-[#FAF5EE] border-[#EFE3D4] opacity-60 grayscale'
                }`}
              >
                {perfect && (
                  <span className="absolute top-1.5 right-1.5 text-[10px]" title="100% 满分通关">
                    ⭐
                  </span>
                )}
                <div className="text-xl">{stage.icon}</div>
                <div className="text-[11.5px] font-extrabold text-[#3D2C20] mt-1 truncate">
                  {stage.badgeName}
                </div>
                <div className="text-[10px] text-[#8E7766]">
                  第{stage.order}关
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Learning Summary, Archive Backup & Reset Progress */}
      <div className="card-cozy rounded-3xl p-4 space-y-3">
        <div>
          <div className="text-sm font-extrabold text-[#3D2C20]">学习数据管理</div>
          <div className="text-xs text-[#877160] mt-0.5">
            考点 {progress.readCards.length}/{totalCardsCount} · 题库{' '}
            {progress.solvedQuizzes.length}/{totalQuizzesCount} · 自动保存，可一键备份到微信文件传输助手
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenArchive}
            className="py-2.5 px-3 rounded-xl bg-[#FFF4E2] border border-[#FFD49E] text-[#C96418] text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-95"
          >
            <Archive className="w-3.5 h-3.5" /> 备份/恢复存档
          </button>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="py-2.5 px-3 rounded-xl bg-[#FFF0F3] border border-[#FFC4D4] text-[#C93B62] text-xs font-extrabold flex items-center justify-center gap-1.5 active:scale-95"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 重置进度
          </button>
        </div>
      </div>

      {/* Badge Detail Showcase Modal */}
      <BadgeDetailModal
        badgeProgress={selectedBadgeProgress}
        accessory={selectedBadgeAccessory}
        equippedAccessory={progress.equippedAccessory}
        onClose={() => setSelectedBadgeId(null)}
        onEquipAccessory={onEquipAccessory}
      />

      {/* Reset Confirmation Modal */}
      {confirmReset && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[360px] bg-white rounded-3xl p-5 border-2 border-[#FFD5B5] shadow-xl animate-pop-in text-center space-y-3">
            <div className="text-3xl">🥕</div>
            <h3 className="text-[17px] font-extrabold text-[#3D2C20]">
              确定要重置所有学习进度吗？
            </h3>
            <p className="text-xs text-[#7C6554] leading-relaxed">
              重置后会清空胡萝卜能量、通关记录、模考战绩、错题本、噜妹配饰与已获得的勋章，回到第 1 关重新开始哦！
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="py-2.5 rounded-2xl bg-[#F5ECE2] text-[#6E5645] text-sm font-bold"
              >
                先不重置
              </button>
              <button
                type="button"
                onClick={() => {
                  onReset();
                  setConfirmReset(false);
                }}
                className="py-2.5 rounded-2xl btn-chunky-pink text-sm font-extrabold"
              >
                确认重置
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
