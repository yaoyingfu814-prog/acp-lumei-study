import { useState, useMemo } from 'react';
import { Flame, RefreshCw, Trophy, ArrowRight } from 'lucide-react';
import { STAGES, GAMIFICATION } from '../hooks/useStudyStore';
import { QuizCard } from './QuizCard';
import type { QuizQuestion, StudyProgress } from '../types';

interface PoolItem {
  stageId: string;
  stageTag: string;
  question: QuizQuestion;
}

interface DailyComboProps {
  progress: StudyProgress;
  onComboAnswer: (
    stageId: string,
    questionId: string,
    isCorrect: boolean,
    newCombo: number
  ) => void;
}

function shufflePool(items: PoolItem[]): PoolItem[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function DailyCombo({ progress, onComboAnswer }: DailyComboProps) {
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
      {/* Combo Header Card */}
      <div className="card-cozy rounded-3xl p-4 bg-gradient-to-br from-[#FFF8E6] via-[#FFFDF7] to-[#FFF0F5]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <div className="text-xs font-bold text-[#D96B1B]">
              跨 6 阶段随机抽题 · 碎片时间提分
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
    </div>
  );
}
