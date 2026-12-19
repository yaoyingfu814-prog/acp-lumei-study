import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Award,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  BookOpenCheck,
  Sparkles,
  Grid,
} from 'lucide-react';
import { STAGES, LUMEI, GAMIFICATION } from '../hooks/useStudyStore';
import type { MockExamSubmission } from '../hooks/useStudyStore';
import type { QuizQuestion, StudyProgress } from '../types';

interface ExamItem {
  stageId: string;
  stageOrder: number;
  stageShortTitle: string;
  question: QuizQuestion;
}

interface MockExamProps {
  progress: StudyProgress;
  onCompleteExam: (submission: MockExamSubmission) => void;
  onGoWrongBook?: () => void;
  onExit?: () => void;
}

const EXAM_DURATION_SECONDS = 10 * 60; // 10 minutes
const PASS_SCORE = 80;
const ACE_SCORE = 92;

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Draws 12 exam-style questions evenly across all 6 stages (2 per stage),
 * ensuring a balanced mix of single-choice and multiple-choice questions.
 */
function generateExamPaper(): ExamItem[] {
  const paper: ExamItem[] = [];

  for (const stage of STAGES) {
    const singles = shuffle(stage.quizzes.filter((q) => q.type === 'single'));
    const multiples = shuffle(
      stage.quizzes.filter((q) => q.type === 'multiple')
    );

    const picked: QuizQuestion[] = [];
    if (multiples.length > 0 && singles.length > 0) {
      picked.push(singles[0], multiples[0]);
    } else {
      picked.push(...shuffle(stage.quizzes).slice(0, 2));
    }

    for (const q of picked) {
      paper.push({
        stageId: stage.id,
        stageOrder: stage.order,
        stageShortTitle: stage.shortTitle,
        question: q,
      });
    }
  }

  return shuffle(paper);
}

function formatTime(seconds: number): string {
  const safe = Math.max(0, seconds);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function isAnswerCorrect(picked: string[] | undefined, right: string[]): boolean {
  if (!picked || picked.length === 0) return false;
  return [...picked].sort().join(',') === [...right].sort().join(',');
}

type ExamPhase = 'intro' | 'exam' | 'report';

export function MockExam({
  progress,
  onCompleteExam,
  onGoWrongBook,
  onExit,
}: MockExamProps) {
  const [phase, setPhase] = useState<ExamPhase>('intro');
  const [paper, setPaper] = useState<ExamItem[]>(() => generateExamPaper());
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selections, setSelections] = useState<Record<string, string[]>>({});
  const [secondsLeft, setSecondsLeft] = useState(EXAM_DURATION_SECONDS);
  const [showNavGrid, setShowNavGrid] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [usedSeconds, setUsedSeconds] = useState(0);
  const [showReviewAll, setShowReviewAll] = useState(false);

  const finalizeExam = useCallback(
    (remainingSecs: number) => {
      const duration = Math.max(1, EXAM_DURATION_SECONDS - remainingSecs);
      const answers = paper.map((item) => {
        const picked = selections[item.question.id];
        return {
          stageId: item.stageId,
          questionId: item.question.id,
          isCorrect: isAnswerCorrect(picked, item.question.answer),
        };
      });

      const correctCount = answers.filter((a) => a.isCorrect).length;
      const score = Math.round((correctCount / paper.length) * 100);
      const passed = score >= PASS_SCORE;

      // Identify weak stages (< 100% accuracy in this exam)
      const stageStats = new Map<string, { right: number; total: number }>();
      for (const a of answers) {
        const cur = stageStats.get(a.stageId) ?? { right: 0, total: 0 };
        cur.total += 1;
        if (a.isCorrect) cur.right += 1;
        stageStats.set(a.stageId, cur);
      }
      const weakStageIds = Array.from(stageStats.entries())
        .filter(([, st]) => st.right < st.total)
        .map(([stageId]) => stageId);

      setUsedSeconds(duration);
      setConfirmSubmit(false);
      setPhase('report');

      onCompleteExam({
        score,
        correctCount,
        totalQuestions: paper.length,
        durationSeconds: duration,
        passed,
        weakStageIds,
        answers,
      });
    },
    [paper, selections, onCompleteExam]
  );

  // Countdown timer during active exam
  useEffect(() => {
    if (phase !== 'exam') return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  // Auto-submit when timer hits 0
  useEffect(() => {
    if (phase === 'exam' && secondsLeft === 0) {
      finalizeExam(0);
    }
  }, [phase, secondsLeft, finalizeExam]);

  const startNewExam = () => {
    setPaper(generateExamPaper());
    setSelections({});
    setCurrentIdx(0);
    setSecondsLeft(EXAM_DURATION_SECONDS);
    setShowNavGrid(false);
    setConfirmSubmit(false);
    setShowReviewAll(false);
    setPhase('exam');
  };

  const answeredCount = useMemo(
    () =>
      paper.filter(
        (item) => (selections[item.question.id]?.length ?? 0) > 0
      ).length,
    [paper, selections]
  );

  const reportData = useMemo(() => {
    if (phase !== 'report') return null;
    const details = paper.map((item) => {
      const picked = selections[item.question.id] ?? [];
      const correct = isAnswerCorrect(picked, item.question.answer);
      return { item, picked, correct };
    });
    const correctCount = details.filter((d) => d.correct).length;
    const score = Math.round((correctCount / paper.length) * 100);
    const passed = score >= PASS_SCORE;
    const isAce = score >= ACE_SCORE;

    const stageBreakdown = STAGES.map((stage) => {
      const stageItems = details.filter((d) => d.item.stageId === stage.id);
      const right = stageItems.filter((d) => d.correct).length;
      return {
        stage,
        right,
        total: stageItems.length,
        isWeak: right < stageItems.length,
      };
    });

    return {
      details,
      correctCount,
      wrongCount: paper.length - correctCount,
      score,
      passed,
      isAce,
      stageBreakdown,
    };
  }, [phase, paper, selections]);

  // INTRO VIEW
  if (phase === 'intro') {
    const focusQuote = LUMEI.moodDialogues.examFocus[0];
    return (
      <div className="space-y-4 pb-6 animate-pop-in">
        <div className="card-cozy rounded-3xl p-5 bg-gradient-to-br from-[#FFF8E6] via-[#FFFDF8] to-[#FFF0F6]">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFEAF1] text-[#D64572] text-[11px] font-extrabold">
              <Sparkles className="w-3.5 h-3.5" /> 阿里云大模型 ACP 实战模考
            </span>
            {onExit && (
              <button
                type="button"
                onClick={onExit}
                className="text-xs font-bold text-[#8D7665] px-2.5 py-1 rounded-full bg-white border border-[#F0DEC7]"
              >
                返回
              </button>
            )}
          </div>

          <h1 className="text-[20px] font-extrabold text-[#3D2C20] leading-snug">
            ACP 限时全真模拟考
          </h1>
          <p className="text-xs text-[#7C6554] mt-1 leading-relaxed">
            从六大考纲模块均衡抽题，还原真实单选 + 多选混合节奏，交卷后自动生成薄弱考点诊断报告。
          </p>

          {/* Exam Specs */}
          <div className="grid grid-cols-3 gap-2 mt-4">
            <div className="rounded-2xl bg-white/90 border border-[#FFE1BA] p-2.5 text-center">
              <div className="text-[11px] font-semibold text-[#9A7F6B]">
                全真题量
              </div>
              <div className="text-base font-extrabold text-[#3D2C20] mt-0.5">
                12 题
              </div>
              <div className="text-[10px] text-[#B87400] font-bold">
                每阶段 2 题
              </div>
            </div>
            <div className="rounded-2xl bg-white/90 border border-[#FFD1E0] p-2.5 text-center">
              <div className="text-[11px] font-semibold text-[#9A7F6B]">
                考试限时
              </div>
              <div className="text-base font-extrabold text-[#E04D78] mt-0.5">
                10 分钟
              </div>
              <div className="text-[10px] text-[#D64572] font-bold">
                倒计时交卷
              </div>
            </div>
            <div className="rounded-2xl bg-white/90 border border-[#BCEBD0] p-2.5 text-center">
              <div className="text-[11px] font-semibold text-[#9A7F6B]">
                及格 / 卓越
              </div>
              <div className="text-base font-extrabold text-[#24A159] mt-0.5">
                80 / 92
              </div>
              <div className="text-[10px] text-[#24A159] font-bold">
                满分 100 分
              </div>
            </div>
          </div>

          {/* Lumei Exam Pep Talk */}
          <div className="mt-4 rounded-2xl bg-white/90 border border-[#F5E4CF] p-3 flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#FFF3D6] border border-[#FFE09E] shrink-0 flex items-center justify-center overflow-hidden">
              <img
                src="./images/lumei.png"
                alt="噜妹考前打气"
                className="w-11 h-12 object-contain"
              />
            </div>
            <p className="text-xs text-[#5A4434] leading-relaxed font-medium">
              <span className="font-extrabold text-[#D96B1B]">噜妹提醒：</span>
              {focusQuote}
            </p>
          </div>

          {/* Rewards & Best Record */}
          <div className="mt-3 flex items-center justify-between text-xs px-1">
            <span className="text-[#877160] font-semibold">
              历史最高分：
              <strong className="text-[#E86F20]">
                {progress.bestMockScore > 0 ? `${progress.bestMockScore} 分` : '尚未挑战'}
              </strong>
              {progress.mockExamsPassed > 0 && (
                <span className="ml-1.5 text-[#24A159]">
                  （已过线 {progress.mockExamsPassed} 次）
                </span>
              )}
            </span>
            <span className="font-bold text-[#D96B1B]">
              完赛 +{GAMIFICATION.rewards.mockExamComplete}🥕 / 过线 +
              {GAMIFICATION.rewards.mockExamComplete +
                GAMIFICATION.rewards.mockExamPassBonus}
              🥕
            </span>
          </div>

          <button
            type="button"
            onClick={startNewExam}
            className="mt-4 w-full py-3.5 rounded-2xl btn-chunky-orange text-[15.5px] font-extrabold flex items-center justify-center gap-2"
          >
            <FileCheck2 className="w-4.5 h-4.5" /> 开始 10 分钟全真模拟考
          </button>
        </div>

        {/* Recent Mock History */}
        {progress.mockExamHistory.length > 0 && (
          <div className="card-cozy rounded-3xl p-4">
            <div className="text-xs font-extrabold text-[#7C6554] mb-2.5">
              最近模考战绩
            </div>
            <div className="space-y-2">
              {progress.mockExamHistory.slice(0, 3).map((rec) => (
                <div
                  key={rec.id}
                  className="flex items-center justify-between rounded-2xl bg-[#FFFDF9] border border-[#F3E4D2] px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full font-extrabold text-[11px] ${
                        rec.score >= ACE_SCORE
                          ? 'bg-[#FFF3D6] text-[#B87400]'
                          : rec.passed
                            ? 'bg-[#EEFAF3] text-[#24A159]'
                            : 'bg-[#FFF0F3] text-[#D64572]'
                      }`}
                    >
                      {rec.score >= ACE_SCORE
                        ? '卓越'
                        : rec.passed
                          ? '及格'
                          : '待冲刺'}
                    </span>
                    <span className="font-extrabold text-[#3D2C20]">
                      {rec.score} 分
                    </span>
                    <span className="text-[#9A8473]">
                      ({rec.correctCount}/{rec.totalQuestions} 题)
                    </span>
                  </div>
                  <span className="text-[#9A8473]">
                    {rec.date} · {formatTime(rec.durationSeconds)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ACTIVE EXAM VIEW
  if (phase === 'exam') {
    const currentItem = paper[currentIdx];
    const q = currentItem.question;
    const isMultiple = q.type === 'multiple';
    const picked = selections[q.id] ?? [];
    const isLowTime = secondsLeft <= 120;

    const handlePick = (key: string) => {
      setSelections((prev) => {
        const curr = prev[q.id] ?? [];
        if (!isMultiple) {
          return { ...prev, [q.id]: [key] };
        }
        const next = curr.includes(key)
          ? curr.filter((k) => k !== key)
          : [...curr, key];
        return { ...prev, [q.id]: next };
      });
    };

    return (
      <div className="space-y-3.5 pb-6 animate-pop-in">
        {/* Sticky Exam Bar */}
        <div className="card-cozy rounded-2xl p-3 bg-white/95 border border-[#F3DFC8] flex items-center justify-between gap-2">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-extrabold text-sm ${
              isLowTime
                ? 'bg-[#FFF0F3] text-[#D6365E] border border-[#FFBAC9] animate-pulse'
                : 'bg-[#FFF5E2] text-[#D96618] border border-[#FFE0A8]'
            }`}
          >
            <Clock className="w-4 h-4" />
            {formatTime(secondsLeft)}
          </div>

          <button
            type="button"
            onClick={() => setShowNavGrid((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF3EA] text-[#6E5645] text-xs font-extrabold active:scale-95"
          >
            <Grid className="w-3.5 h-3.5" />
            题卡 {answeredCount}/{paper.length}
          </button>

          <button
            type="button"
            onClick={() => setConfirmSubmit(true)}
            className="px-3.5 py-1.5 rounded-xl btn-chunky-pink text-xs font-extrabold"
          >
            交卷
          </button>
        </div>

        {/* Question Navigator Grid */}
        {showNavGrid && (
          <div className="card-cozy rounded-2xl p-3 animate-pop-in">
            <div className="text-[11px] font-bold text-[#8D7665] mb-2">
              点击题号快速跳转（橙色=当前，绿色=已作答）
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {paper.map((item, idx) => {
                const done = (selections[item.question.id]?.length ?? 0) > 0;
                const active = idx === currentIdx;
                return (
                  <button
                    key={item.question.id}
                    type="button"
                    onClick={() => {
                      setCurrentIdx(idx);
                      setShowNavGrid(false);
                    }}
                    className={`h-9 rounded-xl text-xs font-extrabold transition-all ${
                      active
                        ? 'bg-[#FF8C42] text-white shadow-xs scale-105'
                        : done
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
        )}

        {/* Exam Question Card */}
        <div className="card-cozy rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-[#FFF3DF] text-[#D96B1B] text-xs font-extrabold">
                第 {currentIdx + 1} / {paper.length} 题
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  isMultiple
                    ? 'bg-[#FFEAF1] text-[#D64572]'
                    : 'bg-[#FFF5D6] text-[#B87400]'
                }`}
              >
                {isMultiple ? '多选题（全对得分）' : '单选题'}
              </span>
            </div>
            <span className="text-[11px] font-semibold text-[#9A8473]">
              模考模块 {currentItem.stageOrder}
            </span>
          </div>

          <h3 className="text-[15.5px] font-bold text-[#3D2C20] leading-relaxed mb-4">
            {q.question}
          </h3>

          <div className="space-y-2.5">
            {q.options.map((opt) => {
              const selected = picked.includes(opt.key);
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handlePick(opt.key)}
                  className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all flex items-start gap-3 active:scale-[0.99] ${
                    selected
                      ? 'bg-[#FFF3E2] border-[#FF8C42] text-[#3D2C20] ring-2 ring-[#FF8C42]/20'
                      : 'bg-[#FFFDF9] border-[#F1DFC8] text-[#3D2C20] hover:border-[#FFB273]'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-xl shrink-0 flex items-center justify-center text-sm font-extrabold ${
                      selected
                        ? 'bg-[#FF8C42] text-white'
                        : 'bg-[#FFF2DF] text-[#D46A1A]'
                    }`}
                  >
                    {opt.key}
                  </span>
                  <span className="text-[14px] leading-snug pt-0.5 flex-1 font-medium">
                    {opt.text}
                  </span>
                </button>
              );
            })}
          </div>

          {isMultiple && (
            <div className="mt-3 text-xs font-semibold text-[#D64572] text-center">
              当前已选：{picked.length > 0 ? [...picked].sort().join('、') : '未选择'}（交卷前可随时修改）
            </div>
          )}
        </div>

        {/* Bottom Prev / Next Bar */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className={`py-3 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-1 ${
              currentIdx === 0
                ? 'bg-[#F2E9DF] text-[#B8A596] cursor-not-allowed'
                : 'bg-white border-2 border-[#F0DEC7] text-[#5C4535] active:scale-95'
            }`}
          >
            <ChevronLeft className="w-4 h-4" /> 上一题
          </button>

          {currentIdx < paper.length - 1 ? (
            <button
              type="button"
              onClick={() =>
                setCurrentIdx((i) => Math.min(paper.length - 1, i + 1))
              }
              className="py-3 rounded-2xl btn-chunky-orange text-sm font-extrabold flex items-center justify-center gap-1"
            >
              下一题 <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmSubmit(true)}
              className="py-3 rounded-2xl btn-chunky-green text-sm font-extrabold flex items-center justify-center gap-1"
            >
              <FileCheck2 className="w-4 h-4" /> 提交试卷
            </button>
          )}
        </div>

        {/* Submit Confirmation Modal */}
        {confirmSubmit && (
          <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-[360px] bg-white rounded-3xl p-5 border-2 border-[#FFD5B5] shadow-xl animate-pop-in text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FFF3DF] flex items-center justify-center">
                {answeredCount < paper.length ? (
                  <AlertTriangle className="w-6 h-6 text-[#FF8C42]" />
                ) : (
                  <FileCheck2 className="w-6 h-6 text-[#24A159]" />
                )}
              </div>
              <h3 className="text-[17px] font-extrabold text-[#3D2C20]">
                确定现在交卷吗？
              </h3>
              <p className="text-xs text-[#7C6554] leading-relaxed">
                {answeredCount < paper.length
                  ? `你已完成 ${answeredCount}/${paper.length} 题，还有 ${
                      paper.length - answeredCount
                    } 道题未作答，未答题将记为错误并收入错题本。`
                  : `全部 ${paper.length} 题已作答完毕！剩余时间 ${formatTime(
                      secondsLeft
                    )}，交卷后立即生成 ACP 成绩诊断报告。`}
              </p>
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmSubmit(false)}
                  className="py-2.5 rounded-2xl bg-[#F5ECE2] text-[#6E5645] text-sm font-bold"
                >
                  再检查一下
                </button>
                <button
                  type="button"
                  onClick={() => finalizeExam(secondsLeft)}
                  className="py-2.5 rounded-2xl btn-chunky-orange text-sm font-extrabold"
                >
                  确认交卷
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // REPORT CARD VIEW
  if (!reportData) return null;

  const lumeiComment = reportData.isAce
    ? '天呐！！92+ 卓越学霸成绩！考场遇到真题也稳稳碾压，噜妹已经为你举起金色小旗啦 🏆'
    : reportData.passed
      ? '稳稳突破 80 分官方及格线！你已经具备拿证硬实力，再把少量错题消灭就彻底无敌啦 🎉'
      : '模拟考就是最划算的考前排雷！错题已自动收进噜妹错题本，针对下面标红的薄弱阶段复习后再来一局 💪';

  return (
    <div className="space-y-4 pb-8 animate-pop-in">
      {/* Score Hero Card */}
      <div
        className={`card-cozy rounded-3xl p-5 text-center ${
          reportData.isAce
            ? 'bg-gradient-to-b from-[#FFF6D6] via-[#FFFDF8] to-[#FFF0F6]'
            : reportData.passed
              ? 'bg-gradient-to-b from-[#EEFAF3] via-[#FFFDF8] to-[#FFF6E6]'
              : 'bg-gradient-to-b from-[#FFF3F6] via-[#FFFDF8] to-[#FFF8EC]'
        }`}
      >
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-white border border-[#F0DEC7] text-[#5C4535] mb-3">
          <Award className="w-3.5 h-3.5 text-[#FF8C42]" />
          阿里云大模型 ACP 模拟考成绩单
        </div>

        <div className="flex items-baseline justify-center gap-1">
          <span
            className={`text-5xl font-black tracking-tight ${
              reportData.isAce
                ? 'text-[#D98200]'
                : reportData.passed
                  ? 'text-[#24A159]'
                  : 'text-[#E04D78]'
            }`}
          >
            {reportData.score}
          </span>
          <span className="text-sm font-extrabold text-[#8D7665]">/ 100 分</span>
        </div>

        <div className="mt-2">
          <span
            className={`inline-block px-3.5 py-1 rounded-full text-xs font-extrabold ${
              reportData.isAce
                ? 'bg-[#FFE8A3] text-[#9A5D00]'
                : reportData.passed
                  ? 'bg-[#D6F5E3] text-[#1B7D44]'
                  : 'bg-[#FFE0E9] text-[#C4345D]'
            }`}
          >
            {reportData.isAce
              ? '👑 卓越通关（≥92 分）'
              : reportData.passed
                ? '🎉 恭喜及格（≥80 分）'
                : '💪 未达 80 分及格线 · 继续加油'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-4">
          <div className="rounded-2xl bg-white/90 border border-[#F3E4D2] p-2.5">
            <div className="text-[11px] text-[#8D7665] font-semibold">答对题数</div>
            <div className="text-base font-extrabold text-[#3D2C20] mt-0.5">
              {reportData.correctCount}/{paper.length}
            </div>
          </div>
          <div className="rounded-2xl bg-white/90 border border-[#F3E4D2] p-2.5">
            <div className="text-[11px] text-[#8D7665] font-semibold">实际用时</div>
            <div className="text-base font-extrabold text-[#3D2C20] mt-0.5">
              {formatTime(usedSeconds)}
            </div>
          </div>
          <div className="rounded-2xl bg-white/90 border border-[#F3E4D2] p-2.5">
            <div className="text-[11px] text-[#8D7665] font-semibold">本场奖励</div>
            <div className="text-base font-extrabold text-[#E86F20] mt-0.5">
              +
              {GAMIFICATION.rewards.mockExamComplete +
                (reportData.passed ? GAMIFICATION.rewards.mockExamPassBonus : 0)}
              🥕
            </div>
          </div>
        </div>

        {/* Lumei Feedback */}
        <div className="mt-4 rounded-2xl bg-white/90 border border-[#F5E4CF] p-3 flex items-center gap-3 text-left">
          <img
            src="./images/lumei.png"
            alt="噜妹评语"
            className="w-12 h-13 object-contain shrink-0"
          />
          <p className="text-xs text-[#4A3728] leading-relaxed font-medium">
            {lumeiComment}
          </p>
        </div>

        {reportData.wrongCount > 0 && (
          <div className="mt-3 text-xs font-bold text-[#C93B62] bg-[#FFF0F4] border border-[#FFCBD9] rounded-xl py-2 px-3">
            📌 已自动将本场 {reportData.wrongCount} 道错题收入「噜妹错题本」，考前记得去消灭！
          </div>
        )}
      </div>

      {/* Per-Stage Weak-Point Breakdown */}
      <div className="card-cozy rounded-3xl p-4">
        <h2 className="text-[15px] font-extrabold text-[#3D2C20] mb-3">
          六大考纲模块诊断
        </h2>
        <div className="space-y-2.5">
          {reportData.stageBreakdown.map(({ stage, right, total, isWeak }) => {
            const pct = total > 0 ? Math.round((right / total) * 100) : 0;
            return (
              <div key={stage.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#3D2C20] flex items-center gap-1.5">
                    <span>{stage.icon}</span>
                    <span>
                      第{stage.order}关 · {stage.shortTitle}
                    </span>
                  </span>
                  <span
                    className={`font-extrabold ${
                      isWeak ? 'text-[#D64572]' : 'text-[#24A159]'
                    }`}
                  >
                    {right}/{total} 题 {isWeak ? '· 建议复盘' : '· 稳健'}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#F4E7D7] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isWeak ? 'bg-[#FF6B8B]' : 'bg-[#3CC67A]'
                    }`}
                    style={{ width: `${Math.max(pct, 8)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Expandable Answer Review */}
      <div className="card-cozy rounded-3xl p-4">
        <button
          type="button"
          onClick={() => setShowReviewAll((v) => !v)}
          className="w-full flex items-center justify-between text-sm font-extrabold text-[#3D2C20]"
        >
          <span>逐题解析与答案对照（共 {paper.length} 题）</span>
          <span className="text-xs text-[#E86F20]">
            {showReviewAll ? '收起 ▲' : '展开查看 ▼'}
          </span>
        </button>

        {showReviewAll && (
          <div className="mt-3 space-y-3">
            {reportData.details.map(({ item, picked, correct }, idx) => (
              <div
                key={item.question.id}
                className={`rounded-2xl p-3.5 border text-xs space-y-1.5 ${
                  correct
                    ? 'bg-[#F3FCF6] border-[#C2EED3]'
                    : 'bg-[#FFF5F7] border-[#FFCCD9]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-[#3D2C20]">
                    第 {idx + 1} 题 · 第{item.stageOrder}关（
                    {item.question.type === 'multiple' ? '多选' : '单选'}）
                  </span>
                  {correct ? (
                    <span className="inline-flex items-center gap-1 font-extrabold text-[#24A159]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> 正确
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-extrabold text-[#D64572]">
                      <XCircle className="w-3.5 h-3.5" /> 错误
                    </span>
                  )}
                </div>
                <p className="font-bold text-[#3D2C20] leading-relaxed">
                  {item.question.question}
                </p>
                <div className="text-[#6E5645]">
                  你的答案：
                  <strong className={correct ? 'text-[#24A159]' : 'text-[#D64572]'}>
                    {picked.length > 0 ? [...picked].sort().join('、') : '未作答'}
                  </strong>
                  {' · '}
                  正确答案：
                  <strong className="text-[#24A159]">
                    {item.question.answer.join('、')}
                  </strong>
                </div>
                <p className="text-[#5A4434] leading-relaxed">
                  <span className="font-bold text-[#D96B1B]">解析：</span>
                  {item.question.explanation}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom CTAs */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={startNewExam}
          className="py-3.5 rounded-2xl btn-chunky-orange text-sm font-extrabold flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" /> 再考一套新卷
        </button>

        {reportData.wrongCount > 0 && onGoWrongBook ? (
          <button
            type="button"
            onClick={onGoWrongBook}
            className="py-3.5 rounded-2xl btn-chunky-pink text-sm font-extrabold flex items-center justify-center gap-1.5"
          >
            <BookOpenCheck className="w-4 h-4" /> 去错题本复盘
          </button>
        ) : (
          <button
            type="button"
            onClick={() => (onExit ? onExit() : setPhase('intro'))}
            className="py-3.5 rounded-2xl bg-white border-2 border-[#F0DEC7] text-[#5C4535] text-sm font-extrabold"
          >
            返回模考首页
          </button>
        )}
      </div>
    </div>
  );
}
