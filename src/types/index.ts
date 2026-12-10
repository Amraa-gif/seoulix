export type PartOfSpeech = 'Нэр үг' | 'Үйл үг' | 'Тэмдэг нэр' | 'Дайвар үг' | 'Хэлц';

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export interface UserProfile {
  email: string;
  name: string;
  provider: 'google' | 'email';
  dailyGoal: number;
  goalConfigured: boolean;
  createdAt: string;
}

export interface VocabWord {
  id: string;
  korean: string;
  pronunciation: string;
  partOfSpeech: PartOfSpeech;
  category: string;
  mongolian: string;
  exampleKo: string;
  exampleMn: string;
  usageNote: string;
  isCustom?: boolean;
  createdAt: string;
}

export interface WordProgress {
  wordId: string;
  stage: number; // 1 = 1d, 2 = 3d, 3 = 7d, 4 = 14d, 5 = 30d, 6 = 60d+
  repetitions: number;
  correctCount: number;
  wrongCount: number;
  learnedDate: string; // YYYY-MM-DD when first taught/learned
  lastReviewedAt: string;
  nextReviewAt: string;
}

export type StreakStatus = 'active' | 'frozen' | 'reset';

export interface StreakData {
  count: number;
  longest: number;
  lastActiveDate: string | null;
  freezeDaysUsed: number;
  status: StreakStatus;
}

export interface DailyActivityLog {
  date: string; // YYYY-MM-DD
  learnedNew: number;
  reviewedCount: number;
  correctCount: number;
}