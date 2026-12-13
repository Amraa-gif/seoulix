import { ReviewRating, WordProgress } from '@/types';
import { getLocalDateString } from './streak';

export interface SrsStageInfo {
  stage: number;
  label: string;
  intervalDays: number;
  retentionWithoutReview: number;
  retentionWithReview: number;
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
    retentionWithoutReview: 62,
    retentionWithReview: 100,
    description: 'Сурсны маргааш эхний сэргээн санах давталт',
  },
  {
    stage: 2,
    label: '3 хоног',
    intervalDays: 3,
    retentionWithoutReview: 60,
    retentionWithReview: 100,
    description: 'Богино хугацааны санах ой баталгаажуулалт',
  },
  {
    stage: 3,
    label: '7 хоног',
    intervalDays: 7,
    retentionWithoutReview: 60,
    retentionWithReview: 100,
    description: 'Долоо хоногийн гүн бэхжүүлэлт',
  },
  {
    stage: 4,
    label: '14 хоног',
    intervalDays: 14,
    retentionWithoutReview: 65,
    retentionWithReview: 100,
    description: 'Дунд хугацааны тогтвортой санах ой',
  },
  {
    stage: 5,
    label: '30 хоног',
    intervalDays: 30,
    retentionWithoutReview: 70,
    retentionWithReview: 100,
    description: 'Урт хугацааны ой тогтоолт',
  },
  {
    stage: 6,
    label: '60+ хоног',
    intervalDays: 60,
    retentionWithoutReview: 75,
    retentionWithReview: 100,
    description: 'Бүрэн эзэмшсэн үгийн сан',
  },
];

// Тухайн өдрөөс хойш N хоногийн дараах өдрийн 00:00:00 (орон нутгийн цагаар) болгож тооцно.
// Ингэснээр орой цээжилсэн үг маргааш өглөө 00:00 цагаас эхлэн шууд давталтад орж ирнэ.
export function addDaysIso(baseDate: Date, days: number): string {
  const next = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + days,
    0,
    0,
    0,
    0
  );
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
    nextReviewAt: addDaysIso(now, 1), // Маргааш (+1 хоног)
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
      // Таг мартсан бол 1-р шат руу буцааж маргааш (+1 хоног) дахин сануулна
      nextStage = 1;
      intervalDays = 1;
      break;
    case 'hard':
      // Эргэлзсэн бол одоогийн шат дээрээ үлдэж тухайн зайгаар давтана
      nextStage = Math.max(1, prevStage);
      intervalDays = SRS_STAGES[nextStage].intervalDays;
      break;
    case 'good':
      // Санасан бол дараагийн шат руу ахина (1 хоног -> 3 хоног -> 7 хоног -> 14 хоног -> 30 хоног)
      nextStage = Math.min(6, prevStage + 1);
      intervalDays = SRS_STAGES[nextStage].intervalDays;
      break;
    case 'easy':
      // Төгс мэдэж байвал 2 шат алгасаж ахина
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
  const targetDay = getLocalDateString(new Date(progress.nextReviewAt));
  const todayDay = getLocalDateString(now);
  return targetDay <= todayDay;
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

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  const diffDays = Math.max(
    1,
    Math.round((startOfTarget - startOfToday) / (1000 * 60 * 60 * 24))
  );
  return `${month}-р сарын ${day} (${diffDays} хоногийн дараа)`;
}