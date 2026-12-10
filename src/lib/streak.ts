import { StreakData } from '@/types';

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function diffDaysBetween(dateStrA: string, dateStrB: string): number {
  const a = new Date(`${dateStrA}T00:00:00`);
  const b = new Date(`${dateStrB}T00:00:00`);
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

export function evaluateStreakState(streak: StreakData, todayStr: string = getLocalDateString()): StreakData {
  if (!streak.lastActiveDate) {
    return { ...streak, status: 'active', freezeDaysUsed: 0 };
  }

  const gap = diffDaysBetween(streak.lastActiveDate, todayStr);

  if (gap <= 0) {
    // Active today
    return { ...streak, status: 'active', freezeDaysUsed: 0 };
  }

  if (gap === 1) {
    // Studied yesterday; streak is still safe today
    return { ...streak, status: 'active', freezeDaysUsed: 0 };
  }

  if (gap === 2 || gap === 3) {
    // Missed 1 or 2 full days -> Protected by Ice Freeze Shield!
    const missedDays = gap - 1;
    return {
      ...streak,
      status: 'frozen',
      freezeDaysUsed: missedDays,
    };
  }

  if (gap >= 7) {
    // Missed 7+ days -> Full reset
    return {
      count: 0,
      longest: streak.longest,
      lastActiveDate: null,
      freezeDaysUsed: 0,
      status: 'reset',
    };
  }

  // Between 3 and 6 missed days: shield cracked, warning state before 7-day wipe
  return {
    ...streak,
    status: 'frozen',
    freezeDaysUsed: 2,
  };
}

export function recordStreakActivity(streak: StreakData, todayStr: string = getLocalDateString()): StreakData {
  const evaluated = evaluateStreakState(streak, todayStr);

  if (evaluated.lastActiveDate === todayStr) {
    return { ...evaluated, status: 'active', freezeDaysUsed: 0 };
  }

  const nextCount = evaluated.status === 'reset' ? 1 : evaluated.count + 1;
  return {
    count: nextCount,
    longest: Math.max(evaluated.longest, nextCount),
    lastActiveDate: todayStr,
    freezeDaysUsed: 0,
    status: 'active',
  };
}