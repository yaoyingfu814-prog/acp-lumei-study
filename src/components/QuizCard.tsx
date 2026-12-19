import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Lightbulb } from 'lucide-react';
import type { QuizQuestion } from '../types';

interface QuizCardProps {
  question: QuizQuestion;
  indexLabel?: string;
  stageTag?: string;
  alreadySolved?: boolean;
  onAnswered: (isCorrect: boolean) => void;
  actionSlot?: React.ReactNode;
}

export function QuizCard({
  question,
  indexLabel,
  stageTag,
  alreadySolved,
  onAnswered,
  actionSlot,
}: QuizCardProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);

  // Reset local state when question changes
  useEffect(() => {
    setSelected([]);
    setSubmitted(false);
  }, [question.id]);

  const isMultiple = question.type === 'multiple';

  const checkIsCorrect = (picked: string[]) => {
    const a = [...picked].sort().join(',');
    const b = [...question.answer].sort().join(',');
    return a === b;
  };

  const handleOptionClick = (key: string) => {
    if (submitted) return;

    if (!isMultiple) {
      const next = [key];
      setSelected(next);
      setSubmitted(true);
      onAnswered(checkIsCorrect(next));
    } else {
      setSelected((prev) =>
        prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
      );
    }
  };

  const handleMultipleSubmit = () => {
    if (submitted || selected.length === 0) return;
    setSubmitted(true);
    onAnswered(checkIsCorrect(selected));
  };

  const isCorrect = submitted ? checkIsCorrect(selected) : false;

  return (
    <div className="card-cozy rounded-3xl p-4 sm:p-5 animate-pop-in">
      {/* Header badges */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          {indexLabel && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#FFF3DF] text-[#D96B1B] text-xs font-bold">
              {indexLabel}
            </span>
          )}
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
              isMultiple
                ? 'bg-[#FFEAF1] text-[#D64572]'
                : 'bg-[#FFF5D6] text-[#B87400]'
            }`}
          >
            {isMultiple ? '多选题' : '单选题'}
          </span>
          {stageTag && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#F7F1E8] text-[#7C6554] text-xs font-medium">
              {stageTag}
            </span>
          )}
        </div>
        {alreadySolved && (
          <span className="text-xs font-semibold text-[#28A860] flex items-center gap-1 shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" /> 已答对
          </span>
        )}
      </div>

      {/* Question text */}
      <h3 className="text-[16px] font-bold text-[#3D2C20] leading-relaxed mb-4">
        {question.question}
      </h3>

      {/* Options */}
      <div className="space-y-2.5">
        {question.options.map((opt) => {
          const isPicked = selected.includes(opt.key);
          const isRightAnswer = question.answer.includes(opt.key);

          let containerClass =
            'bg-[#FFFDF9] border-[#F1DFC8] text-[#3D2C20] hover:border-[#FFB273]';
          let badgeClass = 'bg-[#FFF2DF] text-[#D46A1A]';

          if (!submitted && isPicked) {
            containerClass =
              'bg-[#FFF3E2] border-[#FF8C42] text-[#3D2C20] ring-2 ring-[#FF8C42]/20';
            badgeClass = 'bg-[#FF8C42] text-white';
          } else if (submitted) {
            if (isRightAnswer) {
              containerClass =
                'bg-[#EEFAF3] border-[#3CC67A] text-[#1D6A40]';
              badgeClass = 'bg-[#2EC270] text-white';
            } else if (isPicked && !isRightAnswer) {
              containerClass =
                'bg-[#FFF0F3] border-[#FF6B8B] text-[#B83252]';
              badgeClass = 'bg-[#FF6B8B] text-white';
            } else {
              containerClass =
                'bg-[#FAF6F0] border-[#F0E4D4] text-[#9C8878] opacity-75';
              badgeClass = 'bg-[#ECE0D1] text-[#9C8878]';
            }
          }

          return (
            <button
              key={opt.key}
              type="button"
              disabled={submitted}
              onClick={() => handleOptionClick(opt.key)}
              className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all duration-150 flex items-start gap-3 active:scale-[0.99] ${containerClass}`}
            >
              <span
                className={`w-7 h-7 rounded-xl shrink-0 flex items-center justify-center text-sm font-extrabold transition-colors ${badgeClass}`}
              >
                {opt.key}
              </span>
              <span className="text-[14.5px] leading-snug pt-0.5 flex-1 font-medium">
                {opt.text}
              </span>
            </button>
          );
        })}
      </div>

      {/* Multiple choice confirm button */}
      {isMultiple && !submitted && (
        <button
          type="button"
          disabled={selected.length === 0}
          onClick={handleMultipleSubmit}
          className={`mt-4 w-full py-3 rounded-2xl font-bold text-[15px] transition-all ${
            selected.length > 0
              ? 'btn-chunky-pink'
              : 'bg-[#F1E6DA] text-[#B09B89] cursor-not-allowed'
          }`}
        >
          确认提交多选答案（已选 {selected.join('、') || '0 项'}）
        </button>
      )}

      {/* Explanation Panel */}
      {submitted && (
        <div
          className={`mt-4 rounded-2xl p-4 border-2 animate-pop-in ${
            isCorrect
              ? 'bg-[#F0FBF4] border-[#B6EBC9]'
              : 'bg-[#FFF5F7] border-[#FFCAD6]'
          }`}
        >
          <div className="flex items-center gap-2 mb-2">
            {isCorrect ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-[#27AE60] shrink-0" />
                <span className="font-extrabold text-[#1E7E45] text-[15px]">
                  回答正确！正确答案：{question.answer.join('、')}
                </span>
              </>
            ) : (
              <>
                <XCircle className="w-5 h-5 text-[#E84C72] shrink-0" />
                <span className="font-extrabold text-[#C03054] text-[15px]">
                  答错啦，正确答案是：{question.answer.join('、')}
                </span>
              </>
            )}
          </div>

          <p className="text-[14px] text-[#4A3728] leading-relaxed">
            <span className="font-bold text-[#D46A1A]">噜妹解析：</span>
            {question.explanation}
          </p>

          {question.examTip && (
            <div className="mt-2.5 px-3 py-2 rounded-xl bg-white/80 border border-[#F5DFC0] flex items-start gap-2 text-xs text-[#8C5820]">
              <Lightbulb className="w-4 h-4 text-[#FF9F43] shrink-0 mt-0.5" />
              <span className="leading-relaxed">{question.examTip}</span>
            </div>
          )}

          {actionSlot && <div className="mt-3.5">{actionSlot}</div>}
        </div>
      )}
    </div>
  );
}
