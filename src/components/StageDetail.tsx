import { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ClipboardCheck,
  Award,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { QuizCard } from './QuizCard';
import { LumeiAvatarWithAccessory } from './LumeiCompanion';
import { STAGES } from '../hooks/useStudyStore';
import type { Stage, StudyProgress } from '../types';

type SubTab = 'cards' | 'quiz' | 'checkin';

interface StageDetailProps {
  stage: Stage;
  progress: StudyProgress;
  onBack: () => void;
  onMarkCardRead: (cardId: string) => void;
  onRecordAnswer: (
    stageId: string,
    questionId: string,
    isCorrect: boolean
  ) => void;
  onRecordPerfectStage: (stageId: string) => void;
  onClearStage: (stageId: string) => void;
  onGoNextStage: (nextStage: Stage) => void;
}

export function StageDetail({
  stage,
  progress,
  onBack,
  onMarkCardRead,
  onRecordAnswer,
  onRecordPerfectStage,
  onClearStage,
  onGoNextStage,
}: StageDetailProps) {
  const [subTab, setSubTab] = useState<SubTab>('cards');
  const [quizIdx, setQuizIdx] = useState(0);
  // Clean-run tracker for perfectStages (100% accuracy without error in a single run)
  const [runAttemptKey, setRunAttemptKey] = useState(0);
  const [runResults, setRunResults] = useState<Record<string, boolean>>({});
  const [lastReaction, setLastReaction] = useState<
    'idle' | 'proud' | 'encouraging'
  >('idle');

  const readCount = stage.cards.filter((c) =>
    progress.readCards.includes(c.id)
  ).length;
  const solvedCount = stage.quizzes.filter((q) =>
    progress.solvedQuizzes.includes(q.id)
  ).length;

  const allCardsDone = readCount >= stage.cards.length;
  const allQuizzesDone = solvedCount >= stage.quizzes.length;
  const isCleared = progress.clearedStages.includes(stage.id);
  const isPerfectStage = progress.perfectStages.includes(stage.id);
  const canCheckIn = allCardsDone && allQuizzesDone;

  const nextStage = STAGES.find((s) => s.order === stage.order + 1) ?? null;
  const currentQuiz = stage.quizzes[quizIdx] ?? stage.quizzes[0];

  const runAnsweredCount = Object.keys(runResults).length;
  const runHasError = Object.values(runResults).some((ok) => !ok);
  const runPerfectCount = Object.values(runResults).filter(Boolean).length;

  const handleStageQuizAnswer = (questionId: string, isCorrect: boolean) => {
    onRecordAnswer(stage.id, questionId, isCorrect);
    setLastReaction(isCorrect ? 'proud' : 'encouraging');

    const nextResults = { ...runResults, [questionId]: isCorrect };
    setRunResults(nextResults);

    const allInRunAnswered = stage.quizzes.every((q) => q.id in nextResults);
    const allInRunCorrect =
      allInRunAnswered && stage.quizzes.every((q) => nextResults[q.id] === true);

    if (allInRunCorrect && !isPerfectStage) {
      onRecordPerfectStage(stage.id);
    }
  };

  const handleRestartCleanRun = () => {
    setRunResults({});
    setQuizIdx(0);
    setRunAttemptKey((k) => k + 1);
    setLastReaction('idle');
  };

  return (
    <div className="pb-10 animate-pop-in">
      {/* Sticky Top Header */}
      <div className="sticky top-0 z-30 -mx-4 px-4 pt-3 pb-3 bg-[#FFF9EE]/95 backdrop-blur-md border-b border-[#F4E3CE]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#F0DEC7] text-[#5C4535] text-xs font-bold active:scale-95 transition-transform shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> 返回地图
          </button>

          <div className="flex items-center gap-1.5">
            {isPerfectStage && (
              <span className="px-2.5 py-1 rounded-full bg-[#FFF4D6] text-[#B87400] text-xs font-extrabold flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> 满分通关
              </span>
            )}
            <span className="px-2.5 py-1 rounded-full bg-[#FFF2E2] text-[#D96618] text-xs font-extrabold">
              🥕 {progress.carrots}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 mb-3">
          <span className="w-10 h-10 rounded-2xl bg-[#FFF3DF] border border-[#FFD699] flex items-center justify-center text-xl shrink-0">
            {stage.icon}
          </span>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-[#C96418]">
              第 {stage.order} 阶段 · {stage.dayPlan}
            </div>
            <h1 className="text-[16px] font-extrabold text-[#3D2C20] truncate">
              {stage.title}
            </h1>
          </div>
        </div>

        {/* 3 Sub-Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#F5E9D9]/80">
          <button
            type="button"
            onClick={() => setSubTab('cards')}
            className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all ${
              subTab === 'cards'
                ? 'bg-white text-[#E86F20] shadow-xs'
                : 'text-[#877160]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            大白话 ({readCount}/{stage.cards.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('quiz')}
            className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all ${
              subTab === 'quiz'
                ? 'bg-white text-[#E86F20] shadow-xs'
                : 'text-[#877160]'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            通关测 ({solvedCount}/{stage.quizzes.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('checkin')}
            className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all ${
              subTab === 'checkin'
                ? 'bg-white text-[#E86F20] shadow-xs'
                : 'text-[#877160]'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            阶段打卡
            {canCheckIn && !isCleared && (
              <span className="w-2 h-2 rounded-full bg-[#FF5E8A] animate-pulse" />
            )}
          </button>
        </div>
      </div>

      {/* Sub-Tab 1: 核心大白话 */}
      {subTab === 'cards' && (
        <div className="space-y-4 mt-4">
          {stage.cards.map((card, idx) => {
            const isRead = progress.readCards.includes(card.id);
            return (
              <div
                key={card.id}
                className="card-cozy rounded-3xl p-4 sm:p-5 space-y-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FFF2DF] text-[#D46A1A] text-xs font-extrabold">
                      考点 {idx + 1}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FFEAF1] text-[#D64572] text-xs font-bold">
                      {card.tag}
                    </span>
                  </div>
                  {isRead && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#27AE60]">
                      <CheckCircle2 className="w-4 h-4" /> 已看懂
                    </span>
                  )}
                </div>

                <h2 className="text-[16.5px] font-extrabold text-[#3D2C20] leading-snug">
                  {card.title}
                </h2>

                {/* Metaphor Box */}
                <div className="rounded-2xl p-3.5 bg-gradient-to-r from-[#FFF7E6] to-[#FFF2F6] border border-[#FFE1BA]">
                  <div className="text-xs font-extrabold text-[#D96B1B] mb-1 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> 噜妹大白话比喻
                  </div>
                  <p className="text-[14px] text-[#4A3728] leading-relaxed font-medium">
                    {card.metaphor}
                  </p>
                </div>

                {/* Plain Explanation */}
                <p className="text-[14px] text-[#574233] leading-relaxed">
                  {card.explanation}
                </p>

                {/* Key Points */}
                <div className="space-y-1.5 bg-[#FFFDF9] rounded-2xl p-3 border border-[#F5E6D3]">
                  <div className="text-xs font-extrabold text-[#7C6554] mb-1">
                    📌 核心记忆点
                  </div>
                  {card.keyPoints.map((pt, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2 text-[13.5px] text-[#4A3728] leading-relaxed"
                    >
                      <span className="text-[#FF8C42] font-bold shrink-0">•</span>
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>

                {/* Exam Pitfall */}
                <div className="rounded-2xl p-3.5 bg-[#FFF4F6] border border-[#FFCCD9] flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-[#E84C72] shrink-0 mt-0.5" />
                  <div className="text-[13px] text-[#9E2A48] leading-relaxed">
                    <span className="font-extrabold">考试避坑提示：</span>
                    {card.examPitfall}
                  </div>
                </div>

                {/* Action Button */}
                <button
                  type="button"
                  disabled={isRead}
                  onClick={() => onMarkCardRead(card.id)}
                  className={`w-full py-3 rounded-2xl text-[14.5px] font-extrabold transition-all ${
                    isRead
                      ? 'bg-[#EEFAF3] text-[#269E57] border border-[#BCEBD0] cursor-default'
                      : 'btn-chunky-orange'
                  }`}
                >
                  {isRead ? '✓ 已掌握这个考点（+5 🥕 已领取）' : '我懂啦！领取 +5 🥕'}
                </button>
              </div>
            );
          })}

          {allCardsDone && (
            <button
              type="button"
              onClick={() => setSubTab('quiz')}
              className="w-full py-3.5 rounded-2xl btn-chunky-pink text-[15px] font-extrabold flex items-center justify-center gap-2"
            >
              考点全懂啦！去做随堂通关测 <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Sub-Tab 2: 随堂通关测 */}
      {subTab === 'quiz' && (
        <div className="space-y-3.5 mt-4">
          {/* Lumei Clean-Run Perfect Challenge Banner */}
          <div
            className={`card-cozy rounded-2xl p-3 flex items-center justify-between gap-2.5 ${
              isPerfectStage
                ? 'bg-[#FFF9E6] border-[#FFE08A]'
                : runHasError
                  ? 'bg-[#FFF4F6] border-[#FFCCD9]'
                  : 'bg-[#FFFDF8] border-[#F3DFC8]'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="shrink-0">
                <LumeiAvatarWithAccessory
                  equippedAccessory={progress.equippedAccessory}
                  size="sm"
                />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#3D2C20]">
                  {isPerfectStage
                    ? '🏆 已解锁本阶段 100% 满分通关！'
                    : runHasError
                      ? '本轮有 1 处小失误，噜妹陪你再冲一次满分！'
                      : lastReaction === 'proud'
                        ? `太稳啦！当前 0 失误（${runPerfectCount}/${stage.quizzes.length}）`
                        : `冲刺「一击全中王」：单轮 0 失误全对 ${stage.quizzes.length} 题`}
                </div>
                <div className="text-[11px] text-[#877160] mt-0.5">
                  {isPerfectStage
                    ? '完美记录已计入「一击全中王」与「大满贯」试炼'
                    : runHasError
                      ? '点右侧按钮可重新开始本轮零失误挑战'
                      : '零失误通关额外奖 +25 🥕 并解锁学霸金丝眼镜'}
                </div>
              </div>
            </div>

            {!isPerfectStage && runHasError && (
              <button
                type="button"
                onClick={handleRestartCleanRun}
                className="shrink-0 px-2.5 py-1.5 rounded-xl bg-white border border-[#FFC4D4] text-[#D64572] text-[11px] font-extrabold flex items-center gap-1 active:scale-95"
              >
                <RotateCcw className="w-3 h-3" /> 重冲满分
              </button>
            )}
          </div>

          {/* Question Stepper Pills */}
          <div className="card-cozy rounded-2xl p-3 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#7C6554] shrink-0">
              题目进度
            </span>
            <div className="flex items-center gap-1.5 flex-wrap justify-end">
              {stage.quizzes.map((q, idx) => {
                const runRes = runResults[q.id];
                const solved = progress.solvedQuizzes.includes(q.id);
                const isCurrent = idx === quizIdx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setQuizIdx(idx)}
                    className={`w-8 h-8 rounded-xl text-xs font-extrabold transition-all ${
                      isCurrent
                        ? 'bg-[#FF8C42] text-white scale-105 shadow-xs'
                        : runRes === false
                          ? 'bg-[#FFF0F3] text-[#D64572] border border-[#FFBAC9]'
                          : runRes === true || solved
                            ? 'bg-[#E6F8EE] text-[#24A159] border border-[#B0E8C6]'
                            : 'bg-[#F8EFE3] text-[#8A7362]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <QuizCard
            key={`${currentQuiz.id}-${runAttemptKey}`}
            question={currentQuiz}
            indexLabel={`第 ${quizIdx + 1} / ${stage.quizzes.length} 题`}
            alreadySolved={progress.solvedQuizzes.includes(currentQuiz.id)}
            onAnswered={(isCorrect) =>
              handleStageQuizAnswer(currentQuiz.id, isCorrect)
            }
            actionSlot={
              <div className="flex items-center gap-2">
                {quizIdx < stage.quizzes.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setQuizIdx((i) => i + 1)}
                    className="flex-1 py-2.5 rounded-xl btn-chunky-orange text-sm font-extrabold"
                  >
                    下一题 →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSubTab('checkin')}
                    className="flex-1 py-2.5 rounded-xl btn-chunky-pink text-sm font-extrabold"
                  >
                    去本阶段打卡领 +30 🥕 →
                  </button>
                )}
              </div>
            }
          />
          {runAnsweredCount === stage.quizzes.length &&
            !runHasError &&
            isPerfectStage && (
              <div className="text-center text-xs font-extrabold text-[#24A159]">
                ✨ 本轮 100% 精准零失误，噜妹为你鼓掌！
              </div>
            )}
        </div>
      )}

      {/* Sub-Tab 3: 本阶段打卡 */}
      {subTab === 'checkin' && (
        <div className="mt-4 space-y-4">
          <div className="card-cozy rounded-3xl p-5 text-center bg-gradient-to-b from-[#FFFDF7] to-[#FFF4F8]">
            <div className="w-28 h-28 mx-auto mb-3 rounded-full bg-[#FFF2D6] border-4 border-[#FFE09E] flex items-center justify-center overflow-visible shadow-sm">
              <LumeiAvatarWithAccessory
                equippedAccessory={progress.equippedAccessory}
                size="md"
              />
            </div>

            <h2 className="text-[18px] font-extrabold text-[#3D2C20]">
              {isCleared
                ? `🎉 第 ${stage.order} 阶段已通关！`
                : `第 ${stage.order} 阶段通关打卡台`}
            </h2>
            <p className="text-xs text-[#877160] mt-1">
              {isCleared
                ? `已获得【${stage.badgeName}】印记与 +30 🥕 奖励！`
                : '完成本阶段全部大白话考点与随堂测验即可解锁下一关'}
            </p>

            {/* Checklist */}
            <div className="mt-5 space-y-2.5 text-left">
              <div
                onClick={() => setSubTab('cards')}
                className={`p-3.5 rounded-2xl border-2 flex items-center justify-between cursor-pointer ${
                  allCardsDone
                    ? 'bg-[#EEFAF3] border-[#A7E6C1]'
                    : 'bg-white border-[#F3E1CC]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-lg">{allCardsDone ? '✅' : '📖'}</span>
                  <div>
                    <div className="text-sm font-bold text-[#3D2C20]">
                      看懂全部「核心大白话」
                    </div>
                    <div className="text-xs text-[#877160]">
                      进度：{readCount} / {stage.cards.length} 张卡片
                    </div>
                  </div>
                </div>
                {!allCardsDone && (
                  <span className="text-xs font-bold text-[#FF8435]">去完成 →</span>
                )}
              </div>

              <div
                onClick={() => setSubTab('quiz')}
                className={`p-3.5 rounded-2xl border-2 flex items-center justify-between cursor-pointer ${
                  allQuizzesDone
                    ? 'bg-[#EEFAF3] border-[#A7E6C1]'
                    : 'bg-white border-[#F3E1CC]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-lg">{allQuizzesDone ? '✅' : '📝'}</span>
                  <div>
                    <div className="text-sm font-bold text-[#3D2C20]">
                      答对全部「随堂通关测」
                    </div>
                    <div className="text-xs text-[#877160]">
                      进度：{solvedCount} / {stage.quizzes.length} 道题
                      {isPerfectStage ? ' · 已达成 100% 零失误 ✨' : ''}
                    </div>
                  </div>
                </div>
                {!allQuizzesDone && (
                  <span className="text-xs font-bold text-[#FF8435]">去答题 →</span>
                )}
              </div>
            </div>

            {/* Check-in CTA */}
            <div className="mt-5 space-y-2.5">
              {isCleared ? (
                <>
                  <div className="py-3 rounded-2xl bg-[#EEFAF3] border border-[#B0E8C6] text-[#1E874B] font-extrabold text-sm">
                    ✓ 本阶段打卡已完成（+30 🥕 已收入囊中）
                  </div>
                  {nextStage && (
                    <button
                      type="button"
                      onClick={() => onGoNextStage(nextStage)}
                      className="w-full py-3.5 rounded-2xl btn-chunky-orange text-[15px] font-extrabold"
                    >
                      开启第 {nextStage.order} 关：{nextStage.shortTitle} →
                    </button>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  disabled={!canCheckIn}
                  onClick={() => onClearStage(stage.id)}
                  className={`w-full py-3.5 rounded-2xl text-[15.5px] font-extrabold transition-all ${
                    canCheckIn
                      ? 'btn-chunky-green'
                      : 'bg-[#F0E4D6] text-[#A89280] cursor-not-allowed'
                  }`}
                >
                  {canCheckIn
                    ? '🎉 立即打卡通关！领 +30 🥕 并解锁下一关'
                    : '完成上方两项清单即可打卡通关'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
