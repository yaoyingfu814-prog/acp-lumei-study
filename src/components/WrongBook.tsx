import { useState, useMemo } from 'react';
import { CheckCircle2, Sparkles, RotateCcw } from 'lucide-react';
import { STAGES } from '../hooks/useStudyStore';
import { QuizCard } from './QuizCard';
import type { QuizQuestion, StudyProgress, WrongItem } from '../types';

interface WrongBookProps {
  progress: StudyProgress;
  onResolveWrong: (questionId: string) => void;
  onGoCombo: () => void;
}

interface EnrichedWrong {
  item: WrongItem;
  stageTitle: string;
  question: QuizQuestion;
}

export function WrongBook({
  progress,
  onResolveWrong,
  onGoCombo,
}: WrongBookProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [canResolve, setCanResolve] = useState(false);
  const [retrySeed, setRetrySeed] = useState(0);

  const enrichedList: EnrichedWrong[] = useMemo(() => {
    const result: EnrichedWrong[] = [];
    for (const item of progress.wrongBook) {
      const stage = STAGES.find((s) => s.id === item.stageId);
      const question = stage?.quizzes.find((q) => q.id === item.questionId);
      if (stage && question) {
        result.push({
          item,
          stageTitle: `第${stage.order}关 · ${stage.shortTitle}`,
          question,
        });
      }
    }
    return result;
  }, [progress.wrongBook]);

  const activeEntry =
    enrichedList.find((e) => e.item.questionId === activeId) ?? null;

  return (
    <div className="space-y-4 pb-6 animate-pop-in">
      {/* Header */}
      <div className="card-cozy rounded-3xl p-4 bg-gradient-to-r from-[#FFFDF7] to-[#FFF2F6] flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold text-[#D64572]">
            考前排雷专用 · 越错越稳
          </div>
          <h1 className="text-[18px] font-extrabold text-[#3D2C20]">
            噜妹错题本
          </h1>
          <p className="text-xs text-[#877160] mt-0.5">
            当前待消灭 <span className="font-extrabold text-[#E04D78]">{enrichedList.length}</span> 题 · 已累计攻克 {progress.resolvedWrongCount} 题
          </p>
        </div>
        <div className="w-16 h-16 rounded-2xl bg-[#FFF3DF] border border-[#FFE0A8] flex items-center justify-center shrink-0">
          <img
            src="./images/lumei-avatar.png"
            alt="噜妹错题本"
            className="w-14 h-14 object-contain"
          />
        </div>
      </div>

      {/* Empty State */}
      {enrichedList.length === 0 ? (
        <div className="card-cozy rounded-3xl p-7 text-center space-y-3">
          <div className="w-24 h-24 mx-auto rounded-full bg-[#FFF4DF] border-4 border-[#FFE09E] flex items-center justify-center">
            <img
              src="./images/lumei.png"
              alt="噜妹开心"
              className="w-20 h-22 object-contain animate-lumei-bob"
            />
          </div>
          <h2 className="text-[17px] font-extrabold text-[#3D2C20]">
            太棒啦！错题本空空如也 ✨
          </h2>
          <p className="text-xs text-[#877160] leading-relaxed max-w-[260px] mx-auto">
            你在随堂测验或每日刷题中答错的题目会自动收录到这里，方便考前集中扫雷！
          </p>
          <button
            type="button"
            onClick={onGoCombo}
            className="mt-2 px-6 py-3 rounded-2xl btn-chunky-orange text-sm font-extrabold inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" /> 去每日刷题练练手
          </button>
        </div>
      ) : activeEntry ? (
        /* Practice single wrong item */
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => {
              setActiveId(null);
              setCanResolve(false);
            }}
            className="px-3.5 py-1.5 rounded-full bg-white border border-[#F0DEC7] text-xs font-bold text-[#6E5645]"
          >
            ← 返回错题列表（共 {enrichedList.length} 题）
          </button>

          <QuizCard
            key={`${activeEntry.question.id}-${retrySeed}`}
            question={activeEntry.question}
            stageTag={activeEntry.stageTitle}
            indexLabel={`曾错 ${activeEntry.item.wrongCount} 次`}
            onAnswered={(isCorrect) => {
              setCanResolve(isCorrect);
            }}
            actionSlot={
              canResolve ? (
                <button
                  type="button"
                  onClick={() => {
                    onResolveWrong(activeEntry.question.id);
                    setActiveId(null);
                    setCanResolve(false);
                  }}
                  className="w-full py-3 rounded-2xl btn-chunky-green text-sm font-extrabold flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" /> 学会了·移除错题（领 +12 🥕）
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setRetrySeed((s) => s + 1)}
                  className="w-full py-2.5 rounded-2xl bg-[#FFF0F4] border border-[#FFC4D6] text-[#C93B62] text-sm font-extrabold flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" /> 还没全对，再挑战一次
                </button>
              )
            }
          />
        </div>
      ) : (
        /* List of wrong items */
        <div className="space-y-3">
          {enrichedList.map(({ item, stageTitle, question }) => (
            <div
              key={item.questionId}
              className="card-cozy rounded-3xl p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFF3DF] text-[#C96418] text-[11px] font-bold">
                  {stageTitle}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FFEAF1] text-[#D64572] text-[11px] font-extrabold">
                  错 {item.wrongCount} 次
                </span>
              </div>

              <p className="text-[14.5px] font-bold text-[#3D2C20] leading-snug line-clamp-2">
                {question.question}
              </p>

              <p className="text-xs text-[#7C6554] bg-[#FFFDF8] p-2.5 rounded-xl border border-[#F5E6D3] leading-relaxed">
                <span className="font-bold text-[#D46A1A]">解析速览：</span>
                {question.explanation}
              </p>

              <button
                type="button"
                onClick={() => {
                  setActiveId(item.questionId);
                  setCanResolve(false);
                  setRetrySeed((s) => s + 1);
                }}
                className="w-full py-2.5 rounded-2xl btn-chunky-pink text-xs font-extrabold"
              >
                重新作答 · 答对即可移除领 +12 🥕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
