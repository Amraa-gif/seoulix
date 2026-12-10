import { SEED_WORDS } from '@/data/seedWords';
import { DailyActivityLog, StreakData, UserProfile, VocabWord, WordProgress } from '@/types';
import { getLocalDateString } from './streak';

const USERS_KEY = 'seoulix_users_v1';
const SESSION_KEY = 'seoulix_active_email_v1';

interface UserScopedStore {
  words: VocabWord[];
  progress: Record<string, WordProgress>;
  streak: StreakData;
  logs: DailyActivityLog[];
}

function getUserStoreKey(email: string): string {
  return `seoulix_store_${email.toLowerCase().trim()}_v1`;
}

export function getAllUsers(): Record<string, UserProfile> {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
  } catch {
    return {};
  }
}

export function saveUserProfile(profile: UserProfile): void {
  const users = getAllUsers();
  users[profile.email.toLowerCase().trim()] = profile;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getActiveSessionEmail(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(SESSION_KEY);
}

export function setActiveSessionEmail(email: string | null): void {
  if (typeof window === 'undefined') return;
  if (email) {
    localStorage.setItem(SESSION_KEY, email.toLowerCase().trim());
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

function generateInitialLogs(): DailyActivityLog[] {
  const logs: DailyActivityLog[] = [];
  const today = new Date();
  for (let i = 6; i >= 1; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    logs.push({
      date: getLocalDateString(d),
      learnedNew: 0,
      reviewedCount: 0,
      correctCount: 0,
    });
  }
  return logs;
}

function mergeWithLatestSeedWords(existingWords: VocabWord[]): VocabWord[] {
  const customWords = existingWords.filter((w) => w.isCustom);
  return [...customWords, ...SEED_WORDS];
}

export function loadUserStore(email: string): UserScopedStore {
  const key = getUserStoreKey(email);
  const raw = localStorage.getItem(key);
  if (raw) {
    try {
      const parsed: UserScopedStore = JSON.parse(raw);
      const syncedStore: UserScopedStore = {
        ...parsed,
        words: mergeWithLatestSeedWords(parsed.words || []),
      };
      saveUserStore(email, syncedStore);
      return syncedStore;
    } catch {
      // Fallback below
    }
  }

  const initial: UserScopedStore = {
    words: [...SEED_WORDS],
    progress: {},
    streak: {
      count: 0,
      longest: 0,
      lastActiveDate: null,
      freezeDaysUsed: 0,
      status: 'active',
    },
    logs: generateInitialLogs(),
  };
  saveUserStore(email, initial);
  return initial;
}

export function saveUserStore(email: string, data: UserScopedStore): void {
  localStorage.setItem(getUserStoreKey(email), JSON.stringify(data));
}