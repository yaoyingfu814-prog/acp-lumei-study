export interface KnowledgeCard {
  id: string;
  title: string;
  tag: string;
  metaphor: string;
  explanation: string;
  keyPoints: string[];
  examPitfall: string;
}

export interface QuizQuestion {
  id: string;
  type: 'single' | 'multiple';
  question: string;
  options: {
    key: string;
    text: string;
  }[];
  answer: string[];
  explanation: string;
  examTip?: string;
}

export interface Stage {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  subtitle: string;
  dayPlan: string;
  icon: string;
  accentColor: string;
  badgeName: string;
  cards: KnowledgeCard[];
  quizzes: QuizQuestion[];
}

export interface LevelConfig {
  level: number;
  title: string;
  minCarrots: number;
  icon: string;
  desc: string;
}

export type BadgeRarity = 'bronze' | 'silver' | 'gold' | 'legendary';

export type BadgeArtworkKey =
  | 'prompt-quill'
  | 'rag-compass'
  | 'multi-shield'
  | 'perfect-star'
  | 'combo-flame'
  | 'wrong-broom'
  | 'mock-pass'
  | 'mock-ace'
  | 'all-stages'
  | 'acp-crown';

export type BadgeCategory = 'stage' | 'accuracy' | 'mock' | 'mastery';

export type BadgeMetricKey =
  | 'stage1Mastery'
  | 'stage2Mastery'
  | 'resolvedWrongCount'
  | 'perfectStagesCount'
  | 'maxMultiChoiceStreak'
  | 'maxCombo'
  | 'bestMockScore'
  | 'allStagesHighAccuracy'
  | 'acpGrandSlamSteps';

export type LumeiAccessoryId =
  | 'carrot-ribbon'
  | 'scholar-glasses'
  | 'rag-cape'
  | 'golden-laurel'
  | 'acp-crown';

export type LumeiMood =
  | 'idle'
  | 'cheering'
  | 'proud'
  | 'encouraging'
  | 'examFocus'
  | 'celebrating';

export interface LumeiAccessory {
  id: LumeiAccessoryId;
  name: string;
  desc: string;
  unlockedByBadgeId: string;
}

export interface BadgeConfig {
  id: string;
  name: string;
  subtitle: string;
  rarity: BadgeRarity;
  artworkKey: BadgeArtworkKey;
  category: BadgeCategory;
  conditionText: string;
  examValue: string;
  targetValue: number;
  metricKey: BadgeMetricKey;
  rewardCarrots: number;
  unlocksAccessory?: LumeiAccessoryId;
}

export interface BadgeProgress {
  badge: BadgeConfig;
  current: number;
  target: number;
  percent: number;
  unlocked: boolean;
}

export interface GamificationConfig {
  rewards: {
    cardRead: number;
    quizCorrect: number;
    stageClear: number;
    comboBase: number;
    comboBonusStep: number;
    wrongResolved: number;
    perfectStageBonus: number;
    mockExamComplete: number;
    mockExamPassBonus: number;
  };
  levels: LevelConfig[];
  badges: BadgeConfig[];
  accessories: LumeiAccessory[];
}

export interface LumeiBondLevel {
  level: number;
  title: string;
  minExp: number;
  auraColor: string;
  milestoneQuote: string;
  unlockDesc: string;
}

export interface LumeiQuotesConfig {
  nestQuotes: {
    category: 'cheer' | 'coquetry' | 'tip';
    label: string;
    text: string;
  }[];
  moodDialogues: Record<LumeiMood, string[]>;
  bondLevels: LumeiBondLevel[];
  tapReactions: string[];
  feedback: {
    cardRead: string[];
    quizCorrect: string[];
    quizWrong: string[];
    comboMilestone: string[];
    stageClear: string[];
    wrongResolved: string[];
    perfectStage: string[];
    mockPass: string[];
    mockFail: string[];
    badgeUnlock: string[];
  };
}

export interface WrongItem {
  questionId: string;
  stageId: string;
  wrongCount: number;
  addedAt: string;
}

export interface MockExamRecord {
  id: string;
  date: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  durationSeconds: number;
  passed: boolean;
  weakStageIds: string[];
}

export interface StudyProgress {
  carrots: number;
  streakDays: number;
  lastStudyDate: string | null;
  readCards: string[];
  solvedQuizzes: string[];
  clearedStages: string[];
  wrongBook: WrongItem[];
  unlockedBadges: string[];
  maxCombo: number;
  totalAnswered: number;
  totalCorrect: number;
  resolvedWrongCount: number;
  perfectStages: string[];
  multiChoiceStreak: number;
  maxMultiChoiceStreak: number;
  mockExamsPassed: number;
  bestMockScore: number;
  mockExamHistory: MockExamRecord[];
  equippedAccessory: LumeiAccessoryId | null;
  lumeiBondExp: number;
}

export type MainTab = 'map' | 'combo' | 'wrong' | 'growth';
