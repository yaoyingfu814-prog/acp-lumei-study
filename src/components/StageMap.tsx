import { useState } from 'react';
import {
  Flame,
  Lock,
  CheckCircle2,
  ChevronRight,
  Unlock,
  FileCheck2,
  Target,
  Sparkles,
  Archive,
} from 'lucide-react';
import { STAGES } from '../hooks/useStudyStore';
import { LumeiCompanion } from './LumeiCompanion';
import { BadgeArtwork } from './BadgeArtwork';
import type {
  BadgeProgress,
  LevelConfig,
  LumeiAccessory,
  LumeiAccessoryId,
  LumeiBondLevel,
  LumeiMood,
  Stage,
  StudyProgress,
} from '../types';

interface StageMapProps {
  progress: StudyProgress;
  currentLevel: LevelConfig;
  currentBondLevel: LumeiBondLevel;
  nextBondLevel: LumeiBondLevel | null;
  currentMood: LumeiMood;
  unlockedAccessories: LumeiAccessory[];
  activeChallenge: BadgeProgress | null;
  overallPercent: number;
  isStageUnlocked: (order: number) => boolean;
  onSelectStage: (stage: Stage) => void;
  onLockedTap: (stage: Stage) => void;
  onEquipAccessory: (accessoryId: LumeiAccessoryId | null) => void;
  onOpenMockExam: () => void;
  onOpenChallengeAction: (challenge: BadgeProgress) => void;
  onOpenArchive: () => void;
}

export function StageMap({
  progress,
  currentLevel,
  currentBondLevel,
  nextBondLevel,
  currentMood,
  unlockedAccessories,
  activeChallenge,
  overallPercent,
  isStageUnlocked,
  onSelectStage,
  onLockedTap,
  onEquipAccessory,
  onOpenMockExam,
  onOpenChallengeAction,
  onOpenArchive,
}: StageMapProps) {
  const [freeExplore, setFreeExplore] = useState(false);

  return (
    <div className="space-y-4 pb-6 animate-pop-in">
      {/* Top Status Banner */}
      <div className="card-cozy rounded-3xl p-4 bg-gradient-to-br from-[#FFFDF8] via-[#FFF8EC] to-[#FFF2F6]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="w-9 h-9 rounded-2xl bg-[#FFF2D6] border border-[#FFE09E] flex items-center justify-center text-lg shadow-xs">
              {currentLevel.icon}
            </span>
            <div>
              <div className="text-[11px] font-semibold text-[#9A7F6B]">
                Lv.{currentLevel.level} 备考称号
              </div>
              <div className="text-[16px] font-extrabold text-[#3D2C20] leading-tight">
                {currentLevel.title}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-2.5 py-1.5 rounded-2xl bg-[#FFF2E2] border border-[#FFD6B0] flex items-center gap-1">
              <span className="text-sm">🥕</span>
              <span className="text-sm font-extrabold text-[#D96618]">
                {progress.carrots}
              </span>
            </div>
            <div className="px-2.5 py-1.5 rounded-2xl bg-[#FFF0F4] border border-[#FFC8D9] flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-[#FF5E8A] fill-[#FF5E8A]" />
              <span className="text-sm font-extrabold text-[#D6406C]">
                {progress.streakDays}天
              </span>
            </div>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-[#7C6554]">
              30 天 ACP 闯关总进度
            </span>
            <span className="font-extrabold text-[#E86F20]">
              {overallPercent}% · 已通关 {progress.clearedStages.length}/
              {STAGES.length} 关
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-[#F5E6D3] overflow-hidden p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#FFD166] via-[#FF9F43] to-[#FF7CA3] transition-all duration-500"
              style={{ width: `${Math.max(overallPercent, 4)}%` }}
            />
          </div>

          <div className="mt-2.5 pt-2 border-t border-[#F4E3CE]/80 flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#9A7F6B] font-medium">
              本机自动保存 · 每日发给微信助手防丢失
            </span>
            <button
              type="button"
              onClick={onOpenArchive}
              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-[#F0D8BE] text-[#C96418] text-[11px] font-extrabold shadow-2xs active:scale-95 transition-transform whitespace-nowrap"
            >
              <Archive className="w-3 h-3" /> 存档备份
            </button>
          </div>
        </div>
      </div>

      {/* Rich Interactive Lumei Companion Stage */}
      <LumeiCompanion
        mood={currentMood}
        bondLevel={currentBondLevel}
        bondExp={progress.lumeiBondExp}
        nextBondLevel={nextBondLevel}
        equippedAccessory={progress.equippedAccessory}
        unlockedAccessories={unlockedAccessories}
        onEquipAccessory={onEquipAccessory}
      />

      {/* Active ACP Challenge Quest + Timed Mock Exam Quick Cards */}
      <div className="space-y-3">
        {activeChallenge && (
          <button
            type="button"
            onClick={() => onOpenChallengeAction(activeChallenge)}
            className="w-full text-left card-cozy rounded-3xl p-3.5 bg-gradient-to-r from-[#FFFDF7] via-[#FFF9EE] to-[#FFF2F6] border-[#FFE1BA] active:scale-[0.985] transition-transform"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#D96B1B]">
                <Target className="w-3.5 h-3.5 text-[#FF8C42]" /> 当前冲刺试炼
              </span>
              <span className="text-[11px] font-extrabold text-[#E04D78] bg-[#FFEAF1] px-2 py-0.5 rounded-full">
                +{activeChallenge.badge.rewardCarrots} 🥕
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="shrink-0">
                <BadgeArtwork
                  artworkKey={activeChallenge.badge.artworkKey}
                  rarity={activeChallenge.badge.rarity}
                  unlocked={false}
                  size="sm"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14.5px] font-extrabold text-[#3D2C20] truncate">
                    {activeChallenge.badge.name}
                  </span>
                  <span className="text-xs font-extrabold text-[#E86F20] shrink-0">
                    {activeChallenge.current}/{activeChallenge.target}
                  </span>
                </div>
                <p className="text-[11.5px] text-[#877160] mt-0.5 line-clamp-1">
                  {activeChallenge.badge.conditionText}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 h-2 rounded-full bg-[#F4E6D4] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#FFB35C] to-[#FF6B93] transition-all duration-500"
                      style={{
                        width: `${Math.max(activeChallenge.percent, 6)}%`,
                      }}
                    />
                  </div>
                  <span className="inline-flex items-center text-[11px] font-extrabold text-[#FF7A2F] shrink-0">
                    去冲刺 <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          </button>
        )}

        {/* Timed Mock Exam Highlight Entry Card */}
        <button
          type="button"
          onClick={onOpenMockExam}
          className="w-full text-left rounded-3xl p-4 bg-gradient-to-r from-[#FF9B4E] via-[#FF8552] to-[#FF6F91] text-white shadow-[0_10px_24px_-8px_rgba(255,111,145,0.45)] active:scale-[0.985] transition-transform relative overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-xs border border-white/30 flex items-center justify-center shrink-0">
                <FileCheck2 className="w-5.5 h-5.5 text-white" />
              </div>
              <div className="min-w-0">
                <div className="text-[15.5px] font-extrabold leading-tight whitespace-nowrap">
                  ACP 全真模拟考
                </div>
                <div className="mt-1 inline-flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-white/25 text-[10.5px] font-extrabold whitespace-nowrap">
                    12 题 · 10 分钟
                  </span>
                  <span className="text-[10.5px] font-bold text-white/90 whitespace-nowrap">
                    80 分及格
                  </span>
                </div>
              </div>
            </div>
            <span className="shrink-0 px-3 py-1.5 rounded-xl bg-white text-[#E85C3A] text-xs font-extrabold shadow-xs whitespace-nowrap">
              立即开考
            </span>
          </div>
          <p className="text-[11.5px] text-white/90 mt-2.5 pt-2 border-t border-white/20 leading-snug">
            {progress.bestMockScore > 0
              ? `历史最高 ${progress.bestMockScore} 分 · 已过线 ${progress.mockExamsPassed} 次，再来冲刺 92+ 卓越勋章！`
              : '跨 6 大考纲限时实战 · 过线解锁「黄金月桂」装扮'}
          </p>
        </button>
      </div>

      {/* Stage List Header */}
      <div className="flex items-center justify-between px-1 pt-1">
        <div>
          <h2 className="text-[17px] font-extrabold text-[#3D2C20]">
            六大核心闯关地图
          </h2>
          <p className="text-xs text-[#8D7665]">
            逐关吃透大白话考点，轻松拿证不焦虑
          </p>
        </div>
        <button
          type="button"
          onClick={() => setFreeExplore((v) => !v)}
          className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 border transition-colors ${
            freeExplore
              ? 'bg-[#FFEAF1] border-[#FFB8CE] text-[#D64572]'
              : 'bg-white border-[#F0DEC7] text-[#8D7665]'
          }`}
        >
          {freeExplore ? (
            <>
              <Unlock className="w-3 h-3" /> 自由选关中
            </>
          ) : (
            <>
              <Lock className="w-3 h-3" /> 逐关闯关模式
            </>
          )}
        </button>
      </div>

      {/* 6 Stage Cards */}
      <div className="space-y-3">
        {STAGES.map((stage) => {
          const cleared = progress.clearedStages.includes(stage.id);
          const isPerfect = progress.perfectStages.includes(stage.id);
          const unlocked = freeExplore || isStageUnlocked(stage.order);
          const readCount = stage.cards.filter((c) =>
            progress.readCards.includes(c.id)
          ).length;
          const solvedCount = stage.quizzes.filter((q) =>
            progress.solvedQuizzes.includes(q.id)
          ).length;
          const stagePct = Math.round(
            ((readCount + solvedCount + (cleared ? 1 : 0)) /
              (stage.cards.length + stage.quizzes.length + 1)) *
              100
          );

          return (
            <button
              key={stage.id}
              type="button"
              onClick={() =>
                unlocked ? onSelectStage(stage) : onLockedTap(stage)
              }
              className={`w-full text-left rounded-3xl p-4 transition-all duration-150 relative overflow-hidden ${
                unlocked
                  ? 'card-cozy active:scale-[0.985] hover:border-[#FFB87A]'
                  : 'bg-[#F8F2EA]/85 border border-[#EDE0D0] opacity-80'
              }`}
            >
              <div className="flex items-start gap-3.5">
                {/* Stage Icon Badge */}
                <div
                  className={`w-13 h-13 rounded-2xl shrink-0 flex flex-col items-center justify-center border-2 ${
                    cleared
                      ? 'bg-[#EEFAF3] border-[#8EE0B0]'
                      : unlocked
                        ? 'bg-[#FFF4E0] border-[#FFD394]'
                        : 'bg-[#EFE6DC] border-[#E0D3C5]'
                  }`}
                >
                  <span className="text-xl leading-none">
                    {unlocked ? stage.icon : '🔒'}
                  </span>
                  <span className="text-[10px] font-extrabold text-[#7C6554] mt-1">
                    第{stage.order}关
                  </span>
                </div>

                {/* Stage Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FFF3DF] text-[#C96418]">
                        {stage.dayPlan}
                      </span>
                      {isPerfect && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-[#FFF4D6] text-[#B87400]">
                          <Sparkles className="w-2.5 h-2.5" /> 满分
                        </span>
                      )}
                    </div>
                    {cleared ? (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#24A159]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> 已通关
                      </span>
                    ) : unlocked ? (
                      <span className="inline-flex items-center text-xs font-bold text-[#FF8435]">
                        进入学习 <ChevronRight className="w-4 h-4" />
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-[#A08B7A]">
                        通关上一关解锁
                      </span>
                    )}
                  </div>

                  <h3 className="text-[15.5px] font-extrabold text-[#3D2C20] mt-1.5 leading-snug">
                    {stage.title}
                  </h3>
                  <p className="text-xs text-[#877160] mt-0.5 line-clamp-1">
                    {stage.subtitle}
                  </p>

                  {/* Mini Progress Footer */}
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex-1 h-2 rounded-full bg-[#F4E7D7] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          cleared
                            ? 'bg-[#3CC67A]'
                            : 'bg-gradient-to-r from-[#FFB35C] to-[#FF7CA3]'
                        }`}
                        style={{ width: `${stagePct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-bold text-[#7C6554] shrink-0">
                      考点 {readCount}/{stage.cards.length} · 题 {solvedCount}/
                      {stage.quizzes.length}
                    </span>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
