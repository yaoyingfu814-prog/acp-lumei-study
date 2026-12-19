import { useState } from 'react';
import { Flame, RotateCcw, Award, Target, CheckCircle2 } from 'lucide-react';
import { GAMIFICATION, STAGES } from '../hooks/useStudyStore';
import type { LevelConfig, StudyProgress } from '../types';

interface GrowthHouseProps {
  progress: StudyProgress;
  currentLevel: LevelConfig;
  nextLevel: LevelConfig | null;
  totalCardsCount: number;
  totalQuizzesCount: number;
  onReset: () => void;
}

export function GrowthHouse({
  progress,
  currentLevel,
  nextLevel,
  totalCardsCount,
  totalQuizzesCount,
  onReset,
}: GrowthHouseProps) {
  const [confirmReset, setConfirmReset] = useState(false);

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

  return (
    <div className="space-y-4 pb-8 animate-pop-in">
      {/* Level & Carrot Hero Card */}
      <div className="card-cozy rounded-3xl p-5 bg-gradient-to-br from-[#FFF9E8] via-[#FFFDF8] to-[#FFF0F6]">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-3xl bg-[#FFF2D6] border-2 border-[#FFD68A] flex items-center justify-center shrink-0 shadow-xs">
            <img
              src="./images/lumei.png"
              alt="噜妹成长小屋"
              className="w-18 h-19 object-contain animate-lumei-bob"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFEAF1] text-[#D64572] text-[11px] font-extrabold">
              {currentLevel.icon} Lv.{currentLevel.level}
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
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2EC270]" /> 考点掌握
            </div>
            <div className="text-lg font-extrabold text-[#3D2C20] mt-0.5">
              {progress.readCards.length}/{totalCardsCount}
            </div>
          </div>
        </div>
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
            return (
              <div
                key={stage.id}
                className={`rounded-2xl p-2.5 text-center border transition-all ${
                  cleared
                    ? 'bg-[#FFF7E6] border-[#FFD384]'
                    : 'bg-[#FAF5EE] border-[#EFE3D4] opacity-60 grayscale'
                }`}
              >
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

      {/* Badge Wall */}
      <div className="card-cozy rounded-3xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[15.5px] font-extrabold text-[#3D2C20] flex items-center gap-1.5">
            <Award className="w-4 h-4 text-[#FF8C42]" /> 噜妹成就徽章墙
          </h2>
          <span className="text-xs font-bold text-[#D64572]">
            {progress.unlockedBadges.length}/{GAMIFICATION.badges.length}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {GAMIFICATION.badges.map((badge) => {
            const unlocked = progress.unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-2xl p-3 border-2 transition-all ${
                  unlocked
                    ? 'bg-gradient-to-br from-[#FFFDF7] to-[#FFF4F8] border-[#FFD394]'
                    : 'bg-[#FAF5EF] border-[#EFE3D5] opacity-70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-2xl ${unlocked ? '' : 'grayscale opacity-60'}`}
                  >
                    {badge.icon}
                  </span>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                      unlocked
                        ? 'bg-[#EEFAF3] text-[#24A159]'
                        : 'bg-[#EFE3D5] text-[#9A8473]'
                    }`}
                  >
                    {unlocked ? '已解锁' : `+${badge.rewardCarrots} 🥕`}
                  </span>
                </div>
                <div className="text-sm font-extrabold text-[#3D2C20] mt-1.5">
                  {badge.name}
                </div>
                <div className="text-[11px] text-[#877160] mt-0.5 leading-snug">
                  {unlocked ? badge.desc : badge.conditionText}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Learning Summary & Reset Progress */}
      <div className="card-cozy rounded-3xl p-4 flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-extrabold text-[#3D2C20]">学习数据管理</div>
          <div className="text-xs text-[#877160] mt-0.5">
            已答对 {progress.solvedQuizzes.length}/{totalQuizzesCount} 题 · 自动保存在本机浏览器
          </div>
        </div>
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="px-3.5 py-2 rounded-xl bg-[#FFF0F3] border border-[#FFC4D4] text-[#C93B62] text-xs font-extrabold flex items-center gap-1 shrink-0 active:scale-95"
        >
          <RotateCcw className="w-3.5 h-3.5" /> 重置进度
        </button>
      </div>

      {/* Reset Confirmation Modal */}
      {confirmReset && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[360px] bg-white rounded-3xl p-5 border-2 border-[#FFD5B5] shadow-xl animate-pop-in text-center space-y-3">
            <div className="text-3xl">🥕</div>
            <h3 className="text-[17px] font-extrabold text-[#3D2C20]">
              确定要重置所有学习进度吗？
            </h3>
            <p className="text-xs text-[#7C6554] leading-relaxed">
              重置后会清空胡萝卜能量、通关记录、错题本和已获得的徽章，回到第 1 关重新开始哦！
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
