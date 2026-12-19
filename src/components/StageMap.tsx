import { useState } from 'react';
import {
  Flame,
  Lock,
  CheckCircle2,
  ChevronRight,
  Unlock,
  Sparkles,
} from 'lucide-react';
import { STAGES, LUMEI } from '../hooks/useStudyStore';
import type { LevelConfig, Stage, StudyProgress } from '../types';

interface StageMapProps {
  progress: StudyProgress;
  currentLevel: LevelConfig;
  overallPercent: number;
  isStageUnlocked: (order: number) => boolean;
  onSelectStage: (stage: Stage) => void;
  onLockedTap: (stage: Stage) => void;
}

export function StageMap({
  progress,
  currentLevel,
  overallPercent,
  isStageUnlocked,
  onSelectStage,
  onLockedTap,
}: StageMapProps) {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [bouncing, setBouncing] = useState(false);
  const [freeExplore, setFreeExplore] = useState(false);

  const currentQuote = LUMEI.nestQuotes[quoteIdx];

  const handleTapLumei = () => {
    setBouncing(false);
    requestAnimationFrame(() => setBouncing(true));
    setQuoteIdx((prev) => {
      if (LUMEI.nestQuotes.length <= 1) return 0;
      let next = Math.floor(Math.random() * LUMEI.nestQuotes.length);
      if (next === prev) next = (prev + 1) % LUMEI.nestQuotes.length;
      return next;
    });
  };

  const categoryColor =
    currentQuote.category === 'tip'
      ? 'bg-[#FFF3D6] text-[#B86E00]'
      : currentQuote.category === 'coquetry'
        ? 'bg-[#FFEAF1] text-[#D64572]'
        : 'bg-[#FFF0DF] text-[#D96B1B]';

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
        </div>
      </div>

      {/* Lumei Companion Nest */}
      <div className="card-cozy rounded-3xl p-4 relative overflow-hidden bg-gradient-to-r from-[#FFFDF7] to-[#FFF4F8]">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#FF8C42]" />
            <span className="text-xs font-extrabold text-[#D96B1B]">
              噜妹督学小窝
            </span>
          </div>
          <span className="text-[11px] text-[#A28876]">点一点噜妹换语录 👆</span>
        </div>

        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={handleTapLumei}
            aria-label="点击噜妹互动"
            className="relative shrink-0 w-24 h-28 flex items-center justify-center rounded-2xl bg-[#FFF6E5]/80 border border-[#FFE5BA] active:scale-95 transition-transform cursor-pointer"
          >
            <img
              src="./images/lumei.png"
              alt="伴学小萌物噜妹"
              className={`w-22 h-26 object-contain drop-shadow-sm ${
                bouncing ? 'animate-lumei-bounce' : 'animate-lumei-bob'
              }`}
              onAnimationEnd={() => setBouncing(false)}
            />
          </button>

          <div
            onClick={handleTapLumei}
            className="flex-1 bg-white rounded-2xl p-3 border border-[#F5E4CF] shadow-xs cursor-pointer relative"
          >
            <span
              className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold mb-1.5 ${categoryColor}`}
            >
              {currentQuote.label}
            </span>
            <p className="text-[13.5px] text-[#4A3728] leading-relaxed font-medium">
              {currentQuote.text}
            </p>
          </div>
        </div>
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
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FFF3DF] text-[#C96418]">
                      {stage.dayPlan}
                    </span>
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
