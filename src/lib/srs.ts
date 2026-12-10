import { ReviewRating, WordProgress } from '@/types';
import { getLocalDateString } from './streak';

export interface SrsStageInfo {
  stage: number;
  label: string;
  intervalDays: number;
  retentionWithoutReview: number; // % retained if NOT reviewed
  retentionWithReview: number;    // % retained AFTER Ebbinghaus review
  description: string;
}

export const SRS_STAGES: SrsStageInfo[] = [
  {
    stage: 0,
    label: 'Шинэ үг',
    intervalDays: 0,
    retentionWithoutReview: 100,
    retentionWithReview: 100,
    description: 'Өнөөдөр заалгах шинэ үг',
  },
  {
    stage: 1,
    label: '1 хоног',
    intervalDays: 1,
    retentionWithoutReview: 34,
    retentionWithReview: 96,
    description: 'Маргааш эхний сэргээн санах давталт',
  },
  {
    stage: 2,
    label: '3 хоног',
    intervalDays: 3,
    retentionWithoutReview: 25,
    retentionWithReview: 95,
    description: 'Богино хугацааны санах ой баталгаажуулалт',
  },
  {
    stage: 3,
    label: '7 хоног',
    intervalDays: 7,
    retentionWithoutReview: 21,
    retentionWithReview: 94,
    description: 'Долоо хоногийн гүн бэхжүүлэлт',
  },
  {
    stage: 4,
    label: '14 хоног',
    intervalDays: 14,
    retentionWithoutReview: 18,
    retentionWithReview: 95,
    description: 'Дунд хугацааны тогтвортой санах ой',
  },
  {
    stage: 5,
    label: '30 хоног',
    intervalDays: 30,
    retentionWithoutReview: 15,
    retentionWithReview: 97,
    description: 'Урт хугацааны ой тогтоолт',
  },
  {
    stage: 6,
    label: '60+ хоног',
    intervalDays: 60,
    retentionWithoutReview: 12,
    retentionWithReview: 99,
    description: 'Бүрэн эзэмшсэн үгийн сан',
  },
];

export function addDaysIso(baseDate: Date, days: number): string {
  const next = new Date(baseDate);
  next.setDate(next.getDate() + days);
  return next.toISOString();
}

export function createInitialLearnedProgress(wordId: string, now: Date = new Date()): WordProgress {
  const todayStr = getLocalDateString(now);
  return {
    wordId,
    stage: 1,
    repetitions: 1,
    correctCount: 1,
    wrongCount: 0,
    learnedDate: todayStr,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: addDaysIso(now, 1), // First Ebbinghaus review is tomorrow (+1 day)
  };
}

export function calculateNextProgress(
  wordId: string,
  current: WordProgress | undefined,
  rating: ReviewRating,
  now: Date = new Date()
): WordProgress {
  const todayStr = getLocalDateString(now);
  const prevStage = current?.stage ?? 0;
  const repetitions = (current?.repetitions ?? 0) + 1;
  const isCorrect = rating !== 'again';

  let nextStage = prevStage;
  let intervalDays = 1;

  switch (rating) {
    case 'again':
      nextStage = 1;
      intervalDays = 1;
      break;
    case 'hard':
      nextStage = Math.max(1, prevStage);
      intervalDays = SRS_STAGES[nextStage].intervalDays;
      break;
    case 'good':
      nextStage = Math.min(6, prevStage + 1);
      intervalDays = SRS_STAGES[nextStage].intervalDays;
      break;
    case 'easy':
      nextStage = Math.min(6, prevStage + 2);
      intervalDays = SRS_STAGES[nextStage].intervalDays;
      break;
  }

  return {
    wordId,
    stage: nextStage,
    repetitions,
    correctCount: (current?.correctCount ?? 0) + (isCorrect ? 1 : 0),
    wrongCount: (current?.wrongCount ?? 0) + (isCorrect ? 0 : 1),
    learnedDate: current?.learnedDate ?? todayStr,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: addDaysIso(now, intervalDays),
  };
}

export function isDueForReview(progress: WordProgress | undefined, now: Date = new Date()): boolean {
  if (!progress) return false;
  return new Date(progress.nextReviewAt).getTime() <= now.getTime();
}

export function formatExactReviewDate(isoDate: string, now: Date = new Date()): string {
  const target = new Date(isoDate);
  const targetDay = getLocalDateString(target);
  const todayDay = getLocalDateString(now);

  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowDay = getLocalDateString(tomorrow);

  const month = target.getMonth() + 1;
  const day = target.getDate();

  if (targetDay <= todayDay) return `Өнөөдөр (${month}/${day})`;
  if (targetDay === tomorrowDay) return `Маргааш (${month}/${day})`;

  const diffDays = Math.max(
    1,
    Math.round((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
  );
  return `${month}-р сарын ${day} (${diffDays} хоногийн дараа)`;
}