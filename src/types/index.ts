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

export interface BadgeConfig {
  id: string;
  name: string;
  icon: string;
  desc: string;
  conditionText: string;
  rewardCarrots: number;
}

export interface GamificationConfig {
  rewards: {
    cardRead: number;
    quizCorrect: number;
    stageClear: number;
    comboBase: number;
    comboBonusStep: number;
    wrongResolved: number;
  };
  levels: LevelConfig[];
  badges: BadgeConfig[];
}

export interface LumeiQuotesConfig {
  nestQuotes: {
    category: 'cheer' | 'coquetry' | 'tip';
    label: string;
    text: string;
  }[];
  feedback: {
    cardRead: string[];
    quizCorrect: string[];
    quizWrong: string[];
    comboMilestone: string[];
    stageClear: string[];
    wrongResolved: string[];
  };
}

export interface WrongItem {
  questionId: string;
  stageId: string;
  wrongCount: number;
  addedAt: string;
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
}

export type MainTab = 'map' | 'combo' | 'wrong' | 'growth';
