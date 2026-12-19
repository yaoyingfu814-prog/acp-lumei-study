import { useState, useEffect, useCallback, useMemo } from 'react';
import stagesData from '../data/stages.json';
import gamificationData from '../data/gamification.json';
import lumeiData from '../data/lumei.json';
import type {
  Stage,
  GamificationConfig,
  LumeiQuotesConfig,
  StudyProgress,
  LevelConfig,
} from '../types';

const STORAGE_KEY = 'acp_lumei_study_progress_v1';

export const STAGES = stagesData as Stage[];
export const GAMIFICATION = gamificationData as GamificationConfig;
export const LUMEI = lumeiData as LumeiQuotesConfig;

const INITIAL_PROGRESS: StudyProgress = {
  carrots: 0,
  streakDays: 1,
  lastStudyDate: null,
  readCards: [],
  solvedQuizzes: [],
  clearedStages: [],
  wrongBook: [],
  unlockedBadges: [],
  maxCombo: 0,
  totalAnswered: 0,
  totalCorrect: 0,
  resolvedWrongCount: 0,
};

function getTodayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDayDiff(prevDateStr: string, todayStr: string): number {
  const prev = new Date(prevDateStr + 'T00:00:00');
  const curr = new Date(todayStr + 'T00:00:00');
  return Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
}

function loadProgress(): StudyProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...INITIAL_PROGRESS, lastStudyDate: getTodayStr() };
    }
    const parsed = JSON.parse(raw) as Partial<StudyProgress>;
    const today = getTodayStr();
    let streakDays = parsed.streakDays ?? 1;
    const lastDate = parsed.lastStudyDate ?? today;

    if (lastDate !== today) {
      const diff = getDayDiff(lastDate, today);
      if (diff === 1) {
        streakDays += 1;
      } else if (diff > 1) {
        streakDays = 1;
      }
    }

    return {
      ...INITIAL_PROGRESS,
      ...parsed,
      streakDays,
      lastStudyDate: today,
    };
  } catch {
    return { ...INITIAL_PROGRESS, lastStudyDate: getTodayStr() };
  }
}

export interface LumeiToast {
  id: number;
  message: string;
  reward?: string;
  mood: 'happy' | 'cheer' | 'encourage' | 'celebrate';
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function useStudyStore() {
  const [progress, setProgress] = useState<StudyProgress>(() => loadProgress());
  const [toast, setToast] = useState<LumeiToast | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  const totalCardsCount = useMemo(
    () => STAGES.reduce((acc, s) => acc + s.cards.length, 0),
    []
  );
  const totalQuizzesCount = useMemo(
    () => STAGES.reduce((acc, s) => acc + s.quizzes.length, 0),
    []
  );

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const triggerToast = useCallback(
    (message: string, mood: LumeiToast['mood'] = 'happy', reward?: string) => {
      setToast({ id: Date.now(), message, mood, reward });
    },
    []
  );

  const triggerConfetti = useCallback(() => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 2600);
  }, []);

  // Auto-hide toast
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  // Evaluate badges whenever progress changes
  const evaluateBadges = useCallback(
    (next: StudyProgress): StudyProgress => {
      const newlyUnlocked: string[] = [];
      let bonusCarrots = 0;

      const check = (id: string, condition: boolean) => {
        if (condition && !next.unlockedBadges.includes(id)) {
          newlyUnlocked.push(id);
          const badge = GAMIFICATION.badges.find((b) => b.id === id);
          if (badge) bonusCarrots += badge.rewardCarrots;
        }
      };

      check('first_meet', next.readCards.length >= 1);
      check('first_stage', next.clearedStages.length >= 1);
      check('combo_5', next.maxCombo >= 5);
      check('wrong_killer', next.resolvedWrongCount >= 3);
      check('half_journey', next.clearedStages.length >= 3);
      check('carrot_rich', next.carrots + bonusCarrots >= 300);
      check('knowledge_master', next.readCards.length >= totalCardsCount);
      check('acp_champion', next.clearedStages.length >= STAGES.length);

      if (newlyUnlocked.length === 0) return next;

      const firstBadge = GAMIFICATION.badges.find(
        (b) => b.id === newlyUnlocked[0]
      );
      if (firstBadge) {
        setTimeout(() => {
          triggerConfetti();
          triggerToast(
            `解锁新徽章【${firstBadge.icon} ${firstBadge.name}】！`,
            'celebrate',
            `+${bonusCarrots} 🥕`
          );
        }, 350);
      }

      return {
        ...next,
        carrots: next.carrots + bonusCarrots,
        unlockedBadges: [...next.unlockedBadges, ...newlyUnlocked],
      };
    },
    [totalCardsCount, triggerConfetti, triggerToast]
  );

  // Mark a knowledge card as understood
  const markCardRead = useCallback(
    (cardId: string) => {
      setProgress((prev) => {
        if (prev.readCards.includes(cardId)) return prev;
        const reward = GAMIFICATION.rewards.cardRead;
        triggerToast(
          pickRandom(LUMEI.feedback.cardRead),
          'happy',
          `+${reward} 🥕`
        );
        return evaluateBadges({
          ...prev,
          carrots: prev.carrots + reward,
          readCards: [...prev.readCards, cardId],
        });
      });
    },
    [evaluateBadges, triggerToast]
  );

  // Record an answer in stage quiz
  const recordStageAnswer = useCallback(
    (stageId: string, questionId: string, isCorrect: boolean) => {
      setProgress((prev) => {
        const alreadySolved = prev.solvedQuizzes.includes(questionId);
        let carrots = prev.carrots;
        const solvedQuizzes = alreadySolved
          ? prev.solvedQuizzes
          : isCorrect
            ? [...prev.solvedQuizzes, questionId]
            : prev.solvedQuizzes;

        let wrongBook = prev.wrongBook;

        if (isCorrect) {
          if (!alreadySolved) {
            carrots += GAMIFICATION.rewards.quizCorrect;
            triggerToast(
              pickRandom(LUMEI.feedback.quizCorrect),
              'cheer',
              `+${GAMIFICATION.rewards.quizCorrect} 🥕`
            );
          } else {
            triggerToast('这道题你已经稳稳拿捏啦，复习一遍更牢固！', 'happy');
          }
        } else {
          const existing = wrongBook.find((w) => w.questionId === questionId);
          if (existing) {
            wrongBook = wrongBook.map((w) =>
              w.questionId === questionId
                ? { ...w, wrongCount: w.wrongCount + 1 }
                : w
            );
          } else {
            wrongBook = [
              {
                questionId,
                stageId,
                wrongCount: 1,
                addedAt: getTodayStr(),
              },
              ...wrongBook,
            ];
          }
          triggerToast(pickRandom(LUMEI.feedback.quizWrong), 'encourage');
        }

        return evaluateBadges({
          ...prev,
          carrots,
          solvedQuizzes,
          wrongBook,
          totalAnswered: prev.totalAnswered + 1,
          totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
        });
      });
    },
    [evaluateBadges, triggerToast]
  );

  // Record an answer in Daily Combo mode
  const recordComboAnswer = useCallback(
    (
      stageId: string,
      questionId: string,
      isCorrect: boolean,
      newCombo: number
    ) => {
      setProgress((prev) => {
        let carrots = prev.carrots;
        let wrongBook = prev.wrongBook;
        const solvedQuizzes =
          isCorrect && !prev.solvedQuizzes.includes(questionId)
            ? [...prev.solvedQuizzes, questionId]
            : prev.solvedQuizzes;

        if (isCorrect) {
          const bonus =
            GAMIFICATION.rewards.comboBase +
            Math.min(newCombo - 1, 5) * GAMIFICATION.rewards.comboBonusStep;
          carrots += bonus;
          if (newCombo >= 3 && newCombo % 3 === 0) {
            triggerToast(
              `${newCombo} 连胜！${pickRandom(LUMEI.feedback.comboMilestone)}`,
              'celebrate',
              `+${bonus} 🥕`
            );
          } else {
            triggerToast(
              pickRandom(LUMEI.feedback.quizCorrect),
              'cheer',
              `+${bonus} 🥕`
            );
          }
        } else {
          const existing = wrongBook.find((w) => w.questionId === questionId);
          if (existing) {
            wrongBook = wrongBook.map((w) =>
              w.questionId === questionId
                ? { ...w, wrongCount: w.wrongCount + 1 }
                : w
            );
          } else {
            wrongBook = [
              {
                questionId,
                stageId,
                wrongCount: 1,
                addedAt: getTodayStr(),
              },
              ...wrongBook,
            ];
          }
          triggerToast(pickRandom(LUMEI.feedback.quizWrong), 'encourage');
        }

        return evaluateBadges({
          ...prev,
          carrots,
          solvedQuizzes,
          wrongBook,
          maxCombo: Math.max(prev.maxCombo, newCombo),
          totalAnswered: prev.totalAnswered + 1,
          totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
        });
      });
    },
    [evaluateBadges, triggerToast]
  );

  // Clear a stage (check-in)
  const clearStage = useCallback(
    (stageId: string) => {
      setProgress((prev) => {
        if (prev.clearedStages.includes(stageId)) return prev;
        const reward = GAMIFICATION.rewards.stageClear;
        triggerConfetti();
        triggerToast(
          pickRandom(LUMEI.feedback.stageClear),
          'celebrate',
          `+${reward} 🥕`
        );
        return evaluateBadges({
          ...prev,
          carrots: prev.carrots + reward,
          clearedStages: [...prev.clearedStages, stageId],
        });
      });
    },
    [evaluateBadges, triggerConfetti, triggerToast]
  );

  // Resolve and remove a question from wrong book
  const resolveWrongItem = useCallback(
    (questionId: string) => {
      setProgress((prev) => {
        const reward = GAMIFICATION.rewards.wrongResolved;
        triggerToast(
          pickRandom(LUMEI.feedback.wrongResolved),
          'cheer',
          `+${reward} 🥕`
        );
        return evaluateBadges({
          ...prev,
          carrots: prev.carrots + reward,
          wrongBook: prev.wrongBook.filter((w) => w.questionId !== questionId),
          solvedQuizzes: prev.solvedQuizzes.includes(questionId)
            ? prev.solvedQuizzes
            : [...prev.solvedQuizzes, questionId],
          resolvedWrongCount: prev.resolvedWrongCount + 1,
        });
      });
    },
    [evaluateBadges, triggerToast]
  );

  // Reset all progress
  const resetProgress = useCallback(() => {
    const fresh: StudyProgress = {
      ...INITIAL_PROGRESS,
      lastStudyDate: getTodayStr(),
    };
    setProgress(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    triggerToast('进度已重置！噜妹陪你重新元气出发 🥕', 'happy');
  }, [triggerToast]);

  // Compute current level and next level
  const currentLevel: LevelConfig = useMemo(() => {
    let lv = GAMIFICATION.levels[0];
    for (const item of GAMIFICATION.levels) {
      if (progress.carrots >= item.minCarrots) {
        lv = item;
      }
    }
    return lv;
  }, [progress.carrots]);

  const nextLevel: LevelConfig | null = useMemo(() => {
    const idx = GAMIFICATION.levels.findIndex(
      (l) => l.level === currentLevel.level
    );
    return GAMIFICATION.levels[idx + 1] ?? null;
  }, [currentLevel]);

  // Overall completion percentage (cards + quizzes + stage check-ins)
  const overallPercent = useMemo(() => {
    const totalUnits = totalCardsCount + totalQuizzesCount + STAGES.length;
    const doneUnits =
      progress.readCards.length +
      progress.solvedQuizzes.length +
      progress.clearedStages.length;
    return Math.min(100, Math.round((doneUnits / totalUnits) * 100));
  }, [
    progress.readCards.length,
    progress.solvedQuizzes.length,
    progress.clearedStages.length,
    totalCardsCount,
    totalQuizzesCount,
  ]);

  // Check if a stage is unlocked (stage 1 always unlocked; stage N unlocked if stage N-1 is cleared)
  const isStageUnlocked = useCallback(
    (stageOrder: number) => {
      if (stageOrder <= 1) return true;
      const prevStage = STAGES.find((s) => s.order === stageOrder - 1);
      return prevStage ? progress.clearedStages.includes(prevStage.id) : true;
    },
    [progress.clearedStages]
  );

  return {
    progress,
    toast,
    showConfetti,
    currentLevel,
    nextLevel,
    overallPercent,
    totalCardsCount,
    totalQuizzesCount,
    isStageUnlocked,
    markCardRead,
    recordStageAnswer,
    recordComboAnswer,
    clearStage,
    resolveWrongItem,
    resetProgress,
    triggerToast,
  };
}
