import { useState, useMemo } from 'react';
import {
  Flame,
  RefreshCw,
  Trophy,
  ArrowRight,
  FileCheck2,
  ShieldCheck,
} from 'lucide-react';
import { STAGES, GAMIFICATION } from '../hooks/useStudyStore';
import type { MockExamSubmission } from '../hooks/useStudyStore';
import { QuizCard } from './QuizCard';
import { MockExam } from './MockExam';
import type { QuizQuestion, StudyProgress } from '../types';

export type PracticeMode = 'combo' | 'mock';

interface PoolItem {
  stageId: string;
  stageTag: string;
  question: QuizQuestion;
}

interface DailyComboProps {
  progress: StudyProgress;
  mode: PracticeMode;
  onModeChange: (mode: PracticeMode) => void;
  onComboAnswer: (
    stageId: string,
    questionId: string,
    isCorrect: boolean,
    newCombo: number
  ) => void;
  onCompleteMockExam: (submission: MockExamSubmission) => void;
  onGoWrongBook: () => void;
}

function shufflePool(items: PoolItem[]): PoolItem[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function DailyCombo({
  progress,
  mode,
  onModeChange,
  onComboAnswer,
  onCompleteMockExam,
  onGoWrongBook,
}: DailyComboProps) {
  const allItems: PoolItem[] = useMemo(
    () =>
      STAGES.flatMap((stage) =>
        stage.quizzes.map((q) => ({
          stageId: stage.id,
          stageTag: `第${stage.order}关 · ${stage.shortTitle}`,
          question: q,
        }))
      ),
    []
  );

  const [deck, setDeck] = useState<PoolItem[]>(() => shufflePool(allItems));
  const [cursor, setCursor] = useState(0);
  const [combo, setCombo] = useState(0);
  const [sessionCount, setSessionCount] = useState(0);
  const [answeredCurrent, setAnsweredCurrent] = useState(false);

  const currentItem = deck[cursor % deck.length];
  const nextRewardPreview =
    GAMIFICATION.rewards.comboBase +
    Math.min(combo, 5) * GAMIFICATION.rewards.comboBonusStep;

  const handleAnswered = (isCorrect: boolean) => {
    setAnsweredCurrent(true);
    setSessionCount((c) => c + 1);
    const nextCombo = isCorrect ? combo + 1 : 0;
    setCombo(nextCombo);
    onComboAnswer(
      currentItem.stageId,
      currentItem.question.id,
      isCorrect,
      nextCombo
    );
  };

  const handleNext = () => {
    setAnsweredCurrent(false);
    if (cursor + 1 >= deck.length) {
      setDeck(shufflePool(allItems));
      setCursor(0);
    } else {
      setCursor((c) => c + 1);
    }
  };

  const handleReshuffle = () => {
    setDeck(shufflePool(allItems));
    setCursor(0);
    setAnsweredCurrent(false);
  };

  return (
    <div className="space-y-4 pb-6 animate-pop-in">
      {/* Mode Switcher Pill: 连胜刷题 vs 限时模考 */}
      <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#F4E7D7]/90 border border-[#ECD8C1]">
        <button
          type="button"
          onClick={() => onModeChange('combo')}
          className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all ${
            mode === 'combo'
              ? 'bg-white text-[#E86F20] shadow-xs'
              : 'text-[#877160]'
          }`}
        >
          <Flame className="w-3.5 h-3.5" /> 连胜刷题
        </button>
        <button
          type="button"
          onClick={() => onModeChange('mock')}
          className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all ${
            mode === 'mock'
              ? 'bg-white text-[#D64572] shadow-xs'
              : 'text-[#877160]'
          }`}
        >
          <FileCheck2 className="w-3.5 h-3.5" /> 限时模考
          {progress.bestMockScore < 80 && (
            <span className="px-1.5 py-0.2 rounded-full bg-[#FFEAF1] text-[#D64572] text-[10px]">
              冲80分
            </span>
          )}
        </button>
      </div>

      {mode === 'mock' ? (
        <MockExam
          progress={progress}
          onCompleteExam={onCompleteMockExam}
          onGoWrongBook={onGoWrongBook}
          onExit={() => onModeChange('combo')}
        />
      ) : (
        <>
          {/* Combo Header Card */}
          <div className="card-cozy rounded-3xl p-4 bg-gradient-to-br from-[#FFF8E6] via-[#FFFDF7] to-[#FFF0F5]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <div className="text-xs font-bold text-[#D96B1B]">
                  跨 6 阶段随机抽题 · 冲击 8 连胜 & 多选 5 连
                </div>
                <h1 className="text-[18px] font-extrabold text-[#3D2C20]">
                  每日刷题 Combo 挑战
                </h1>
              </div>
              <button
                type="button"
                onClick={handleReshuffle}
                className="px-3 py-1.5 rounded-full bg-white border border-[#F0DEC7] text-xs font-bold text-[#7C6554] flex items-center gap-1 active:scale-95"
              >
                <RefreshCw className="w-3.5 h-3.5" /> 换一批
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-white/90 border border-[#FFE1BA] p-2.5 text-center">
                <div className="text-[11px] font-semibold text-[#9A7F6B] flex items-center justify-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-[#FF6B35]" /> 当前连胜
                </div>
                <div className="text-xl font-extrabold text-[#FF7A2F] mt-0.5">
                  {combo}
                  <span className="text-xs ml-0.5">连</span>
                </div>
              </div>

              <div className="rounded-2xl bg-white/90 border border-[#FFD1E0] p-2.5 text-center">
                <div className="text-[11px] font-semibold text-[#9A7F6B] flex items-center justify-center gap-1">
                  <Trophy className="w-3.5 h-3.5 text-[#FF6B93]" /> 最高纪录
                </div>
                <div className="text-xl font-extrabold text-[#E04D78] mt-0.5">
                  {progress.maxCombo}
                  <span className="text-xs ml-0.5">连</span>
                </div>
              </div>

              <div className="rounded-2xl bg-white/90 border border-[#FFE5A3] p-2.5 text-center">
                <div className="text-[11px] font-semibold text-[#9A7F6B]">
                  本题答对奖励
                </div>
                <div className="text-xl font-extrabold text-[#D98200] mt-0.5">
                  +{nextRewardPreview}
                  <span className="text-sm ml-0.5">🥕</span>
                </div>
              </div>
            </div>

            {/* Multi-choice streak tracker bar */}
            <div className="mt-2.5 px-3 py-2 rounded-2xl bg-white/85 border border-[#F5E4CF] flex items-center justify-between text-xs">
              <span className="font-bold text-[#7C6554] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#D64572]" />
                多选题连对进度
              </span>
              <span className="font-extrabold text-[#D64572]">
                当前 {progress.multiChoiceStreak} 连 · 最高{' '}
                {progress.maxMultiChoiceStreak}/5
              </span>
            </div>
          </div>

          {/* Active Quiz Card */}
          <QuizCard
            key={`${currentItem.question.id}-${cursor}`}
            question={currentItem.question}
            indexLabel={`第 ${sessionCount + (answeredCurrent ? 0 : 1)} 题`}
            stageTag={currentItem.stageTag}
            onAnswered={handleAnswered}
            actionSlot={
              <button
                type="button"
                onClick={handleNext}
                className="w-full py-3 rounded-2xl btn-chunky-orange text-sm font-extrabold flex items-center justify-center gap-1.5"
              >
                继续下一题冲连胜 <ArrowRight className="w-4 h-4" />
              </button>
            }
          />
        </>
      )}
    </div>
  );
}
