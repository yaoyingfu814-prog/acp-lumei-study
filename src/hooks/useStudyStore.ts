import { useState, useEffect, useCallback, useMemo } from 'react';
import stagesData from '../data/stages.json';
import gamificationData from '../data/gamification.json';
import lumeiData from '../data/lumei.json';
import type {
  Stage,
  QuizQuestion,
  GamificationConfig,
  LumeiQuotesConfig,
  StudyProgress,
  LevelConfig,
  BadgeMetricKey,
  BadgeProgress,
  LumeiAccessory,
  LumeiAccessoryId,
  LumeiBondLevel,
  LumeiMood,
  MockExamRecord,
  WrongItem,
} from '../types';

const STORAGE_KEY = 'acp_lumei_study_progress_v1';

export const STAGES = stagesData as Stage[];
export const GAMIFICATION = gamificationData as GamificationConfig;
export const LUMEI = lumeiData as LumeiQuotesConfig;

const QUESTION_MAP = new Map<string, { stageId: string; question: QuizQuestion }>();
for (const stage of STAGES) {
  for (const q of stage.quizzes) {
    QUESTION_MAP.set(q.id, { stageId: stage.id, question: q });
  }
}

const VALID_BADGE_IDS = new Set(GAMIFICATION.badges.map((b) => b.id));
const VALID_ACCESSORY_IDS = new Set(GAMIFICATION.accessories.map((a) => a.id));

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
  perfectStages: [],
  multiChoiceStreak: 0,
  maxMultiChoiceStreak: 0,
  mockExamsPassed: 0,
  bestMockScore: 0,
  mockExamHistory: [],
  equippedAccessory: null,
  lumeiBondExp: 0,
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

    const readCards = Array.isArray(parsed.readCards) ? parsed.readCards : [];
    const solvedQuizzes = Array.isArray(parsed.solvedQuizzes)
      ? parsed.solvedQuizzes
      : [];
    const clearedStages = Array.isArray(parsed.clearedStages)
      ? parsed.clearedStages
      : [];
    const wrongBook = Array.isArray(parsed.wrongBook) ? parsed.wrongBook : [];
    const unlockedBadges = Array.isArray(parsed.unlockedBadges)
      ? parsed.unlockedBadges.filter((id) => VALID_BADGE_IDS.has(id))
      : [];
    const perfectStages = Array.isArray(parsed.perfectStages)
      ? parsed.perfectStages
      : [];
    const mockExamHistory = Array.isArray(parsed.mockExamHistory)
      ? parsed.mockExamHistory
      : [];
    const equippedAccessory =
      parsed.equippedAccessory &&
      VALID_ACCESSORY_IDS.has(parsed.equippedAccessory)
        ? parsed.equippedAccessory
        : null;

    // Backfill bond exp cleanly when upgrading from v1 saved state
    const migratedBondExp =
      typeof parsed.lumeiBondExp === 'number'
        ? parsed.lumeiBondExp
        : readCards.length * 8 +
          solvedQuizzes.length * 10 +
          clearedStages.length * 35;

    return {
      ...INITIAL_PROGRESS,
      ...parsed,
      streakDays,
      lastStudyDate: today,
      readCards,
      solvedQuizzes,
      clearedStages,
      wrongBook,
      unlockedBadges,
      perfectStages,
      multiChoiceStreak: parsed.multiChoiceStreak ?? 0,
      maxMultiChoiceStreak: parsed.maxMultiChoiceStreak ?? 0,
      mockExamsPassed: parsed.mockExamsPassed ?? 0,
      bestMockScore: parsed.bestMockScore ?? 0,
      mockExamHistory,
      equippedAccessory,
      lumeiBondExp: migratedBondExp,
    };
  } catch {
    return { ...INITIAL_PROGRESS, lastStudyDate: getTodayStr() };
  }
}

export function computeBadgeMetric(
  p: StudyProgress,
  metricKey: BadgeMetricKey
): number {
  switch (metricKey) {
    case 'stage1Mastery': {
      const s1 = STAGES[0];
      if (!s1) return 0;
      const cards = s1.cards.filter((c) => p.readCards.includes(c.id)).length;
      const quizzes = s1.quizzes.filter((q) =>
        p.solvedQuizzes.includes(q.id)
      ).length;
      return cards + quizzes;
    }
    case 'stage2Mastery': {
      const s2 = STAGES[1];
      if (!s2) return 0;
      const cards = s2.cards.filter((c) => p.readCards.includes(c.id)).length;
      const quizzes = s2.quizzes.filter((q) =>
        p.solvedQuizzes.includes(q.id)
      ).length;
      return cards + quizzes;
    }
    case 'resolvedWrongCount':
      return p.resolvedWrongCount;
    case 'perfectStagesCount':
      return p.perfectStages.length;
    case 'maxMultiChoiceStreak':
      return p.maxMultiChoiceStreak;
    case 'maxCombo':
      return p.maxCombo;
    case 'bestMockScore':
      return p.bestMockScore;
    case 'allStagesHighAccuracy': {
      const accuracy =
        p.totalAnswered > 0
          ? Math.round((p.totalCorrect / p.totalAnswered) * 100)
          : 0;
      if (p.totalAnswered >= 30 && accuracy >= 85) {
        return p.clearedStages.length;
      }
      return Math.min(p.clearedStages.length, STAGES.length - 1);
    }
    case 'acpGrandSlamSteps': {
      let steps = 0;
      if (p.clearedStages.length >= STAGES.length) steps += 1;
      if (p.perfectStages.length >= 2) steps += 1;
      if (p.bestMockScore >= 80) steps += 1;
      if (p.resolvedWrongCount >= 5) steps += 1;
      return steps;
    }
    default:
      return 0;
  }
}

export function computeBadgeProgressList(p: StudyProgress): BadgeProgress[] {
  return GAMIFICATION.badges.map((badge) => {
    const rawCurrent = computeBadgeMetric(p, badge.metricKey);
    const unlocked =
      p.unlockedBadges.includes(badge.id) || rawCurrent >= badge.targetValue;
    const current = Math.min(rawCurrent, badge.targetValue);
    const percent = unlocked
      ? 100
      : Math.min(99, Math.round((current / badge.targetValue) * 100));
    return {
      badge,
      current,
      target: badge.targetValue,
      percent,
      unlocked,
    };
  });
}

function addWrongItem(
  wrongBook: WrongItem[],
  stageId: string,
  questionId: string
): WrongItem[] {
  const existing = wrongBook.find((w) => w.questionId === questionId);
  if (existing) {
    return wrongBook.map((w) =>
      w.questionId === questionId
        ? { ...w, wrongCount: w.wrongCount + 1 }
        : w
    );
  }
  return [
    {
      questionId,
      stageId,
      wrongCount: 1,
      addedAt: getTodayStr(),
    },
    ...wrongBook,
  ];
}

export interface LumeiToast {
  id: number;
  message: string;
  reward?: string;
  mood: 'happy' | 'cheer' | 'encourage' | 'celebrate';
}

export interface MockExamSubmission {
  score: number;
  correctCount: number;
  totalQuestions: number;
  durationSeconds: number;
  passed: boolean;
  weakStageIds: string[];
  answers: {
    stageId: string;
    questionId: string;
    isCorrect: boolean;
  }[];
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
    const timer = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(timer);
  }, [toast]);

  // Evaluate badges whenever progress changes
  const evaluateBadges = useCallback(
    (next: StudyProgress): StudyProgress => {
      const newlyUnlocked: string[] = [];
      let bonusCarrots = 0;
      let bonusBondExp = 0;
      let autoEquipAccessory: LumeiAccessoryId | null = next.equippedAccessory;
      let firstUnlockedAccessoryName: string | null = null;

      for (const badge of GAMIFICATION.badges) {
        if (next.unlockedBadges.includes(badge.id)) continue;
        const current = computeBadgeMetric(next, badge.metricKey);
        if (current >= badge.targetValue) {
          newlyUnlocked.push(badge.id);
          bonusCarrots += badge.rewardCarrots;
          bonusBondExp += 30;
          if (badge.unlocksAccessory) {
            const acc = GAMIFICATION.accessories.find(
              (a) => a.id === badge.unlocksAccessory
            );
            if (acc && !firstUnlockedAccessoryName) {
              firstUnlockedAccessoryName = acc.name;
            }
            if (!autoEquipAccessory) {
              autoEquipAccessory = badge.unlocksAccessory;
            }
          }
        }
      }

      if (newlyUnlocked.length === 0) return next;

      const firstBadge = GAMIFICATION.badges.find(
        (b) => b.id === newlyUnlocked[0]
      );
      if (firstBadge) {
        setTimeout(() => {
          triggerConfetti();
          const accText = firstUnlockedAccessoryName
            ? `，并解锁噜妹装扮【${firstUnlockedAccessoryName}】`
            : '';
          triggerToast(
            `解锁设计师勋章【${firstBadge.name}】${accText}！`,
            'celebrate',
            `+${bonusCarrots} 🥕`
          );
        }, 380);
      }

      return {
        ...next,
        carrots: next.carrots + bonusCarrots,
        lumeiBondExp: next.lumeiBondExp + bonusBondExp,
        unlockedBadges: [...next.unlockedBadges, ...newlyUnlocked],
        equippedAccessory: autoEquipAccessory,
      };
    },
    [triggerConfetti, triggerToast]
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
          lumeiBondExp: prev.lumeiBondExp + 8,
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
        const qMeta = QUESTION_MAP.get(questionId);
        const isMultiple = qMeta?.question.type === 'multiple';

        let multiChoiceStreak = prev.multiChoiceStreak;
        let maxMultiChoiceStreak = prev.maxMultiChoiceStreak;
        if (isMultiple) {
          multiChoiceStreak = isCorrect ? prev.multiChoiceStreak + 1 : 0;
          maxMultiChoiceStreak = Math.max(
            prev.maxMultiChoiceStreak,
            multiChoiceStreak
          );
        }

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
          wrongBook = addWrongItem(wrongBook, stageId, questionId);
          triggerToast(pickRandom(LUMEI.feedback.quizWrong), 'encourage');
        }

        return evaluateBadges({
          ...prev,
          carrots,
          lumeiBondExp: prev.lumeiBondExp + (isCorrect ? 10 : 3),
          solvedQuizzes,
          wrongBook,
          multiChoiceStreak,
          maxMultiChoiceStreak,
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

        const qMeta = QUESTION_MAP.get(questionId);
        const isMultiple = qMeta?.question.type === 'multiple';
        let multiChoiceStreak = prev.multiChoiceStreak;
        let maxMultiChoiceStreak = prev.maxMultiChoiceStreak;
        if (isMultiple) {
          multiChoiceStreak = isCorrect ? prev.multiChoiceStreak + 1 : 0;
          maxMultiChoiceStreak = Math.max(
            prev.maxMultiChoiceStreak,
            multiChoiceStreak
          );
        }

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
          wrongBook = addWrongItem(wrongBook, stageId, questionId);
          triggerToast(pickRandom(LUMEI.feedback.quizWrong), 'encourage');
        }

        return evaluateBadges({
          ...prev,
          carrots,
          lumeiBondExp: prev.lumeiBondExp + (isCorrect ? 10 : 3),
          solvedQuizzes,
          wrongBook,
          multiChoiceStreak,
          maxMultiChoiceStreak,
          maxCombo: Math.max(prev.maxCombo, newCombo),
          totalAnswered: prev.totalAnswered + 1,
          totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
        });
      });
    },
    [evaluateBadges, triggerToast]
  );

  // Record a clean 100% accuracy run on a stage quiz
  const recordPerfectStage = useCallback(
    (stageId: string) => {
      setProgress((prev) => {
        if (prev.perfectStages.includes(stageId)) return prev;
        const bonus = GAMIFICATION.rewards.perfectStageBonus;
        triggerConfetti();
        triggerToast(
          pickRandom(LUMEI.feedback.perfectStage),
          'celebrate',
          `+${bonus} 🥕`
        );
        return evaluateBadges({
          ...prev,
          carrots: prev.carrots + bonus,
          lumeiBondExp: prev.lumeiBondExp + 30,
          perfectStages: [...prev.perfectStages, stageId],
        });
      });
    },
    [evaluateBadges, triggerConfetti, triggerToast]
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
          lumeiBondExp: prev.lumeiBondExp + 35,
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
          lumeiBondExp: prev.lumeiBondExp + 15,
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

  // Record a Timed Mock Exam submission
  const recordMockExamResult = useCallback(
    (submission: MockExamSubmission) => {
      setProgress((prev) => {
        const record: MockExamRecord = {
          id: `mock-${Date.now()}`,
          date: getTodayStr(),
          score: submission.score,
          correctCount: submission.correctCount,
          totalQuestions: submission.totalQuestions,
          durationSeconds: submission.durationSeconds,
          passed: submission.passed,
          weakStageIds: submission.weakStageIds,
        };

        let wrongBook = prev.wrongBook;
        const solvedSet = new Set(prev.solvedQuizzes);
        let multiChoiceStreak = prev.multiChoiceStreak;
        let maxMultiChoiceStreak = prev.maxMultiChoiceStreak;

        for (const ans of submission.answers) {
          const qMeta = QUESTION_MAP.get(ans.questionId);
          if (qMeta?.question.type === 'multiple') {
            multiChoiceStreak = ans.isCorrect ? multiChoiceStreak + 1 : 0;
            maxMultiChoiceStreak = Math.max(
              maxMultiChoiceStreak,
              multiChoiceStreak
            );
          }
          if (ans.isCorrect) {
            solvedSet.add(ans.questionId);
          } else {
            wrongBook = addWrongItem(wrongBook, ans.stageId, ans.questionId);
          }
        }

        const totalReward =
          GAMIFICATION.rewards.mockExamComplete +
          (submission.passed ? GAMIFICATION.rewards.mockExamPassBonus : 0);

        if (submission.passed) {
          triggerConfetti();
          triggerToast(
            pickRandom(LUMEI.feedback.mockPass),
            'celebrate',
            `+${totalReward} 🥕`
          );
        } else {
          triggerToast(
            pickRandom(LUMEI.feedback.mockFail),
            'encourage',
            `+${totalReward} 🥕`
          );
        }

        return evaluateBadges({
          ...prev,
          carrots: prev.carrots + totalReward,
          lumeiBondExp: prev.lumeiBondExp + (submission.passed ? 50 : 25),
          solvedQuizzes: Array.from(solvedSet),
          wrongBook,
          multiChoiceStreak,
          maxMultiChoiceStreak,
          totalAnswered: prev.totalAnswered + submission.answers.length,
          totalCorrect: prev.totalCorrect + submission.correctCount,
          mockExamsPassed: prev.mockExamsPassed + (submission.passed ? 1 : 0),
          bestMockScore: Math.max(prev.bestMockScore, submission.score),
          mockExamHistory: [record, ...prev.mockExamHistory].slice(0, 20),
        });
      });
    },
    [evaluateBadges, triggerConfetti, triggerToast]
  );

  // Equip or unequip a Lumei accessory
  const equipAccessory = useCallback(
    (accessoryId: LumeiAccessoryId | null) => {
      setProgress((prev) => {
        if (accessoryId === null) {
          triggerToast('已取下噜妹配饰，回归元气原装造型~', 'happy');
          return { ...prev, equippedAccessory: null };
        }
        const acc = GAMIFICATION.accessories.find((a) => a.id === accessoryId);
        if (!acc || !prev.unlockedBadges.includes(acc.unlockedByBadgeId)) {
          return prev;
        }
        triggerToast(`噜妹戴上了【${acc.name}】，超可爱！✨`, 'cheer');
        return { ...prev, equippedAccessory: accessoryId };
      });
    },
    [triggerToast]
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

  // Compute Lumei bond level
  const currentBondLevel: LumeiBondLevel = useMemo(() => {
    let lv = LUMEI.bondLevels[0];
    for (const item of LUMEI.bondLevels) {
      if (progress.lumeiBondExp >= item.minExp) {
        lv = item;
      }
    }
    return lv;
  }, [progress.lumeiBondExp]);

  const nextBondLevel: LumeiBondLevel | null = useMemo(() => {
    const idx = LUMEI.bondLevels.findIndex(
      (l) => l.level === currentBondLevel.level
    );
    return LUMEI.bondLevels[idx + 1] ?? null;
  }, [currentBondLevel]);

  // Real-time progress for all 10 badges
  const badgeProgressList: BadgeProgress[] = useMemo(
    () => computeBadgeProgressList(progress),
    [progress]
  );

  // Unlocked accessories derived from unlocked badges
  const unlockedAccessories: LumeiAccessory[] = useMemo(
    () =>
      GAMIFICATION.accessories.filter((a) =>
        progress.unlockedBadges.includes(a.unlockedByBadgeId)
      ),
    [progress.unlockedBadges]
  );

  // Active closest ACP challenge quest (in-progress with highest %, else first locked)
  const activeChallenge: BadgeProgress | null = useMemo(() => {
    const locked = badgeProgressList.filter((bp) => !bp.unlocked);
    if (locked.length === 0) return null;
    const withProgress = locked
      .filter((bp) => bp.percent > 0)
      .sort((a, b) => b.percent - a.percent);
    return withProgress[0] ?? locked[0];
  }, [badgeProgressList]);

  // Current Lumei mood derived from active feedback or study state
  const currentMood: LumeiMood = useMemo(() => {
    if (showConfetti || toast?.mood === 'celebrate') return 'celebrating';
    if (toast?.mood === 'encourage') return 'encouraging';
    if (toast?.mood === 'cheer') return 'cheering';
    if (progress.bestMockScore >= 80 || progress.clearedStages.length >= 3) {
      return 'proud';
    }
    return 'idle';
  }, [showConfetti, toast, progress.bestMockScore, progress.clearedStages.length]);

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
    currentBondLevel,
    nextBondLevel,
    currentMood,
    badgeProgressList,
    unlockedAccessories,
    activeChallenge,
    overallPercent,
    totalCardsCount,
    totalQuizzesCount,
    isStageUnlocked,
    markCardRead,
    recordStageAnswer,
    recordComboAnswer,
    recordPerfectStage,
    clearStage,
    resolveWrongItem,
    recordMockExamResult,
    equipAccessory,
    resetProgress,
    triggerToast,
  };
}
