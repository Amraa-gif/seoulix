'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DailyActivityLog,
  PartOfSpeech,
  ReviewRating,
  StreakData,
  StreakStatus,
  UserProfile,
  VocabWord,
  WordProgress,
} from '@/types';
import { SEED_WORDS } from '@/data/seedWords';
import { createClient } from '@/lib/supabase/client';
import {
  calculateNextProgress,
  createInitialLearnedProgress,
  isDueForReview,
} from '@/lib/srs';
import { evaluateStreakState, getLocalDateString, recordStreakActivity } from '@/lib/streak';

export type StudyOrderMode = 'smart' | 'easiest' | 'oldest' | 'newest';

export interface NewWordInput {
  korean: string;
  pronunciation: string;
  partOfSpeech: PartOfSpeech;
  category?: string;
  mongolian: string;
  exampleKo: string;
  exampleMn: string;
  usageNote: string;
}

interface AppContextValue {
  isReady: boolean;
  user: UserProfile | null;
  userId: string | null;
  logout: () => Promise<void>;
  updateDailyGoal: (goal: number) => Promise<void>;
  showGoalModal: boolean;
  setShowGoalModal: (open: boolean) => void;
  studyOrder: StudyOrderMode;
  setStudyOrder: (order: StudyOrderMode) => void;
  words: VocabWord[];
  addWord: (input: NewWordInput) => Promise<void>;
  addBulkWords: (inputs: NewWordInput[]) => Promise<number>;
  deleteWord: (wordId: string) => Promise<void>;
  progressMap: Record<string, WordProgress>;
  completeWordLesson: (wordId: string) => Promise<void>;
  submitReview: (wordId: string, rating: ReviewRating) => Promise<void>;
  streak: StreakData;
  logs: DailyActivityLog[];
  dueWords: VocabWord[];
  newWordsToday: VocabWord[];
  learnedTodayWords: VocabWord[];
  upcomingWords: VocabWord[];
  todayLearnedNew: number;
  todayReviewed: number;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const SUPABASE_PAGE_SIZE = 1000;

function parseBulkId(id: string): { batchTs: number; itemIdx: number } | null {
  const match = /^bulk-(\d+)-(\d+)$/.exec(id);
  if (!match) return null;
  return {
    batchTs: Number(match[1]),
    itemIdx: Number(match[2]),
  };
}

function getChronologicalRank(word: VocabWord): number {
  const bulk = parseBulkId(word.id);
  if (bulk) {
    return bulk.batchTs * 10000 + bulk.itemIdx;
  }
  const singleMatch = /^custom-(\d+)$/.exec(word.id);
  if (singleMatch) {
    return Number(singleMatch[1]) * 10000;
  }
  return new Date(word.createdAt).getTime() * 10000;
}

function getPedagogicalDifficultyScore(word: VocabWord): number {
  const cleanLen = word.korean.replace(/\s+/g, '').length;
  const isIdiom =
    word.partOfSpeech === 'Хэлц' ||
    word.category.toLowerCase().includes('хэлц');
  const isTopikAdvanced =
    word.category.includes('TOPIK II') ||
    word.category.includes('Ахисан');

  let tierWeight = 0;
  if (isIdiom) {
    tierWeight = 2000;
  } else if (isTopikAdvanced) {
    tierWeight = 1000;
  }

  return tierWeight + cleanLen * 12;
}

async function fetchAllUserWords(uid: string): Promise<VocabWord[]> {
  const supabase = createClient();
  const seenIds = new Set<string>();
  const allWords: VocabWord[] = [];
  let from = 0;

  while (true) {
    const to = from + SUPABASE_PAGE_SIZE - 1;
    const { data, error } = await supabase
      .from('user_words')
      .select('*')
      .eq('user_id', uid)
      .order('created_at', { ascending: true })
      .order('id', { ascending: true })
      .range(from, to);

    if (error) {
      console.error('user_words татахад алдаа гарлаа:', error);
      break;
    }

    if (!data || data.length === 0) break;

    for (const r of data) {
      if (seenIds.has(r.id)) continue;
      seenIds.add(r.id);
      allWords.push({
        id: r.id,
        korean: r.korean,
        pronunciation: r.pronunciation || r.korean,
        partOfSpeech: (r.part_of_speech as PartOfSpeech) || 'Нэр үг',
        category: r.category || 'Миний нэмсэн',
        mongolian: r.mongolian,
        exampleKo: r.example_ko || '',
        exampleMn: r.example_mn || '',
        usageNote: r.usage_note || '',
        isCustom: true,
        createdAt: r.created_at,
      });
    }

    if (data.length < SUPABASE_PAGE_SIZE) break;
    from += SUPABASE_PAGE_SIZE;
  }

  return allWords;
}

async function fetchAllWordProgress(uid: string): Promise<Record<string, WordProgress>> {
  const supabase = createClient();
  const nextProgMap: Record<string, WordProgress> = {};
  let from = 0;

  while (true) {
    const to = from + SUPABASE_PAGE_SIZE - 1;
    const { data, error } = await supabase
      .from('word_progress')
      .select('*')
      .eq('user_id', uid)
      .order('word_id', { ascending: true })
      .range(from, to);

    if (error) {
      console.error('word_progress татахад алдаа гарлаа:', error);
      break;
    }

    if (!data || data.length === 0) break;

    for (const p of data) {
      nextProgMap[p.word_id] = {
        wordId: p.word_id,
        stage: p.stage,
        repetitions: p.repetitions,
        correctCount: p.correct_count,
        wrongCount: p.wrong_count,
        learnedDate: p.learned_date,
        lastReviewedAt: p.last_reviewed_at,
        nextReviewAt: p.next_review_at,
      };
    }

    if (data.length < SUPABASE_PAGE_SIZE) break;
    from += SUPABASE_PAGE_SIZE;
  }

  return nextProgMap;
}

async function persistWordProgressRow(uid: string, prog: WordProgress): Promise<void> {
  const supabase = createClient();
  const payload = {
    user_id: uid,
    word_id: prog.wordId,
    stage: prog.stage,
    repetitions: prog.repetitions,
    correct_count: prog.correctCount,
    wrong_count: prog.wrongCount,
    learned_date: prog.learnedDate,
    last_reviewed_at: prog.lastReviewedAt,
    next_review_at: prog.nextReviewAt,
  };

  const { error } = await supabase
    .from('word_progress')
    .upsert(payload, { onConflict: 'user_id,word_id' });

  if (error) {
    // Fallback if table uses a separate primary key without composite unique constraint
    const { data: updatedRows } = await supabase
      .from('word_progress')
      .update({
        stage: prog.stage,
        repetitions: prog.repetitions,
        correct_count: prog.correctCount,
        wrong_count: prog.wrongCount,
        learned_date: prog.learnedDate,
        last_reviewed_at: prog.lastReviewedAt,
        next_review_at: prog.nextReviewAt,
      })
      .eq('user_id', uid)
      .eq('word_id', prog.wordId)
      .select('word_id');

    if (!updatedRows || updatedRows.length === 0) {
      await supabase.from('word_progress').insert(payload);
    }
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [todayStr, setTodayStr] = useState('');
  const [nowTimestamp, setNowTimestamp] = useState(0);

  const [userId, setUserId] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [customWords, setCustomWords] = useState<VocabWord[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, WordProgress>>({});
  const [streak, setStreak] = useState<StreakData>({
    count: 0,
    longest: 0,
    lastActiveDate: null,
    freezeDaysUsed: 0,
    status: 'active',
  });
  const [logs, setLogs] = useState<DailyActivityLog[]>([]);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [studyOrder, setStudyOrder] = useState<StudyOrderMode>('smart');

  const syncClock = useCallback(() => {
    const now = new Date();
    setTodayStr(getLocalDateString(now));
    setNowTimestamp(now.getTime());
  }, []);

  const loadUserDataFromSupabase = useCallback(
    async (uid: string, authEmail: string, authName: string, isGoogle: boolean) => {
      const supabase = createClient();
      const currentDayStr = getLocalDateString();

      try {
        let { data: profileRow } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', uid)
          .maybeSingle();

        if (!profileRow) {
          const { data: inserted } = await supabase
            .from('profiles')
            .upsert({
              id: uid,
              email: authEmail,
              name: authName,
              daily_goal: 30,
              goal_configured: false,
            })
            .select()
            .maybeSingle();
          profileRow = inserted;
        }

        const rawStreak: StreakData = {
          count: profileRow?.streak_count ?? 0,
          longest: profileRow?.streak_longest ?? 0,
          lastActiveDate: profileRow?.streak_last_active_date ?? null,
          freezeDaysUsed: profileRow?.streak_freeze_days_used ?? 0,
          status: (profileRow?.streak_status as StreakStatus) ?? 'active',
        };

        const evaluatedStreak = evaluateStreakState(rawStreak, currentDayStr);

        if (
          profileRow &&
          (evaluatedStreak.status !== rawStreak.status ||
            evaluatedStreak.freezeDaysUsed !== rawStreak.freezeDaysUsed ||
            evaluatedStreak.count !== rawStreak.count)
        ) {
          await supabase
            .from('profiles')
            .update({
              streak_count: evaluatedStreak.count,
              streak_last_active_date: evaluatedStreak.lastActiveDate,
              streak_freeze_days_used: evaluatedStreak.freezeDaysUsed,
              streak_status: evaluatedStreak.status,
              updated_at: new Date().toISOString(),
            })
            .eq('id', uid);
        }

        const loadedProfile: UserProfile = {
          email: profileRow?.email ?? authEmail,
          name: profileRow?.name ?? authName,
          provider: isGoogle ? 'google' : 'email',
          dailyGoal: profileRow?.daily_goal ?? 30,
          goalConfigured: Boolean(profileRow?.goal_configured),
          createdAt: profileRow?.updated_at ?? new Date().toISOString(),
        };

        const [mappedCustomWords, nextProgMap] = await Promise.all([
          fetchAllUserWords(uid),
          fetchAllWordProgress(uid),
        ]);

        const { data: logRows } = await supabase
          .from('daily_logs')
          .select('*')
          .eq('user_id', uid);

        const mappedLogs: DailyActivityLog[] = (logRows ?? []).map((l) => ({
          date: l.log_date,
          learnedNew: l.learned_new,
          reviewedCount: l.reviewed_count,
          correctCount: l.correct_count,
        }));

        setUserId(uid);
        setUser(loadedProfile);
        setCustomWords(mappedCustomWords);
        setProgressMap(nextProgMap);
        setStreak(evaluatedStreak);
        setLogs(mappedLogs);

        if (!loadedProfile.goalConfigured) {
          setShowGoalModal(true);
        }
      } catch {
        setUserId(uid);
        setUser({
          email: authEmail,
          name: authName,
          provider: isGoogle ? 'google' : 'email',
          dailyGoal: 30,
          goalConfigured: false,
          createdAt: new Date().toISOString(),
        });
        setShowGoalModal(true);
      }
    },
    []
  );

  useEffect(() => {
    let mounted = true;
    syncClock();

    const interval = window.setInterval(syncClock, 60 * 1000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncClock();
    };
    window.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', syncClock);

    let supabase;
    try {
      supabase = createClient();
    } catch {
      setIsReady(true);
      return () => {
        window.clearInterval(interval);
        window.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('focus', syncClock);
      };
    }

    const initAuth = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user && mounted) {
          const u = session.user;
          const name =
            u.user_metadata?.full_name ||
            u.user_metadata?.name ||
            u.email?.split('@')[0] ||
            'Суралцагч';
          const isGoogle = u.app_metadata?.provider === 'google';
          await loadUserDataFromSupabase(u.id, u.email ?? '', name, isGoogle);
        }
      } finally {
        if (mounted) setIsReady(true);
      }
    };

    initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;
      if (session?.user) {
        const u = session.user;
        const name =
          u.user_metadata?.full_name ||
          u.user_metadata?.name ||
          u.email?.split('@')[0] ||
          'Суралцагч';
        const isGoogle = u.app_metadata?.provider === 'google';
        await loadUserDataFromSupabase(u.id, u.email ?? '', name, isGoogle);
        setIsReady(true);
      } else if (event === 'SIGNED_OUT') {
        setUserId(null);
        setUser(null);
        setCustomWords([]);
        setProgressMap({});
        setLogs([]);
        setShowGoalModal(false);
        setIsReady(true);
      }
    });

    return () => {
      mounted = false;
      window.clearInterval(interval);
      window.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', syncClock);
      subscription.unsubscribe();
    };
  }, [loadUserDataFromSupabase, syncClock]);

  const words = useMemo(() => {
    const manualWords = customWords
      .filter((w) => w.id.startsWith('custom-'))
      .sort((a, b) => getChronologicalRank(a) - getChronologicalRank(b));

    const bulkWords = customWords
      .filter((w) => !w.id.startsWith('custom-'))
      .sort((a, b) => getChronologicalRank(a) - getChronologicalRank(b));

    if (studyOrder === 'newest') {
      return [...[...customWords].sort((a, b) => getChronologicalRank(b) - getChronologicalRank(a)), ...SEED_WORDS];
    }

    if (studyOrder === 'oldest') {
      return [...SEED_WORDS, ...manualWords, ...bulkWords];
    }

    if (studyOrder === 'easiest') {
      const all = [...SEED_WORDS, ...manualWords, ...bulkWords];
      return all.sort((a, b) => {
        const diffA = getPedagogicalDifficultyScore(a) + (a.isCustom ? 150 : 0);
        const diffB = getPedagogicalDifficultyScore(b) + (b.isCustom ? 150 : 0);
        if (diffA !== diffB) return diffA - diffB;
        return getChronologicalRank(a) - getChronologicalRank(b);
      });
    }

    const smartBulk = [...bulkWords].sort((a, b) => {
      const scoreA = getPedagogicalDifficultyScore(a);
      const scoreB = getPedagogicalDifficultyScore(b);
      const tierA = Math.floor(scoreA / 1000);
      const tierB = Math.floor(scoreB / 1000);
      if (tierA !== tierB) return tierA - tierB;

      const rankA = getChronologicalRank(a);
      const rankB = getChronologicalRank(b);
      if (rankA !== rankB) return rankA - rankB;
      return scoreA - scoreB;
    });

    return [...SEED_WORDS, ...manualWords, ...smartBulk];
  }, [customWords, studyOrder]);

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
  };

  const updateDailyGoal = async (goal: number) => {
    if (!user || !userId) return;
    const supabase = createClient();
    const clamped = Math.max(1, Math.min(200, Math.round(goal)));
    setUser({ ...user, dailyGoal: clamped, goalConfigured: true });
    setShowGoalModal(false);

    await supabase
      .from('profiles')
      .update({
        daily_goal: clamped,
        goal_configured: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);
  };

  const addWord = async (input: NewWordInput) => {
    if (!userId) return;
    const supabase = createClient();
    const id = `custom-${Date.now()}`;
    const createdAt = new Date().toISOString();

    const newItem: VocabWord = {
      id,
      korean: input.korean,
      pronunciation: input.pronunciation || input.korean,
      partOfSpeech: input.partOfSpeech,
      category: input.category || 'Миний нэмсэн',
      mongolian: input.mongolian,
      exampleKo: input.exampleKo,
      exampleMn: input.exampleMn,
      usageNote: input.usageNote,
      isCustom: true,
      createdAt,
    };

    setCustomWords((prev) => [...prev, newItem]);

    await supabase.from('user_words').insert({
      id,
      user_id: userId,
      korean: newItem.korean,
      pronunciation: newItem.pronunciation,
      part_of_speech: newItem.partOfSpeech,
      category: newItem.category,
      mongolian: newItem.mongolian,
      example_ko: newItem.exampleKo,
      example_mn: newItem.exampleMn,
      usage_note: newItem.usageNote,
      created_at: createdAt,
    });
  };

  const addBulkWords = async (inputs: NewWordInput[]): Promise<number> => {
    if (!userId || inputs.length === 0) return 0;
    const supabase = createClient();
    const now = Date.now();
    const createdAt = new Date().toISOString();

    const rows = inputs.map((item, idx) => ({
      id: `bulk-${now}-${idx}`,
      user_id: userId,
      korean: item.korean.trim(),
      pronunciation: (item.pronunciation || item.korean).trim(),
      part_of_speech: item.partOfSpeech || 'Нэр үг',
      category: item.category || 'Бөөнөөр оруулсан',
      mongolian: item.mongolian.trim(),
      example_ko: item.exampleKo?.trim() || '',
      example_mn: item.exampleMn?.trim() || '',
      usage_note: item.usageNote?.trim() || '',
      created_at: createdAt,
    }));

    const { error } = await supabase.from('user_words').insert(rows);
    if (error) return 0;

    const mapped: VocabWord[] = rows.map((r) => ({
      id: r.id,
      korean: r.korean,
      pronunciation: r.pronunciation,
      partOfSpeech: r.part_of_speech as PartOfSpeech,
      category: r.category,
      mongolian: r.mongolian,
      exampleKo: r.example_ko,
      exampleMn: r.example_mn,
      usageNote: r.usage_note,
      isCustom: true,
      createdAt: r.created_at,
    }));

    setCustomWords((prev) => [...prev, ...mapped]);
    return mapped.length;
  };

  const deleteWord = async (wordId: string) => {
    if (!userId) return;
    const supabase = createClient();
    setCustomWords((prev) => prev.filter((w) => w.id !== wordId));
    setProgressMap((prev) => {
      const copy = { ...prev };
      delete copy[wordId];
      return copy;
    });

    await supabase.from('user_words').delete().eq('id', wordId).eq('user_id', userId);
    await supabase.from('word_progress').delete().eq('word_id', wordId).eq('user_id', userId);
  };

  const syncStreakAndLog = async (
    uid: string,
    currentDayStr: string,
    nextStreak: StreakData,
    logDelta: { learnedNew: number; reviewedCount: number; correctCount: number }
  ) => {
    const supabase = createClient();
    const existingLog = logs.find((l) => l.date === currentDayStr);
    const updatedLog: DailyActivityLog = {
      date: currentDayStr,
      learnedNew: (existingLog?.learnedNew ?? 0) + logDelta.learnedNew,
      reviewedCount: (existingLog?.reviewedCount ?? 0) + logDelta.reviewedCount,
      correctCount: (existingLog?.correctCount ?? 0) + logDelta.correctCount,
    };

    setStreak(nextStreak);
    setLogs((prev) => {
      const idx = prev.findIndex((l) => l.date === currentDayStr);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = updatedLog;
        return copy;
      }
      return [...prev, updatedLog];
    });

    const logPayload = {
      user_id: uid,
      log_date: currentDayStr,
      learned_new: updatedLog.learnedNew,
      reviewed_count: updatedLog.reviewedCount,
      correct_count: updatedLog.correctCount,
    };

    const [, logRes] = await Promise.all([
      supabase
        .from('profiles')
        .update({
          streak_count: nextStreak.count,
          streak_longest: nextStreak.longest,
          streak_last_active_date: nextStreak.lastActiveDate,
          streak_freeze_days_used: nextStreak.freezeDaysUsed,
          streak_status: nextStreak.status,
          updated_at: new Date().toISOString(),
        })
        .eq('id', uid),
      supabase
        .from('daily_logs')
        .upsert(logPayload, { onConflict: 'user_id,log_date' }),
    ]);

    if (logRes.error) {
      const { data: updated } = await supabase
        .from('daily_logs')
        .update({
          learned_new: updatedLog.learnedNew,
          reviewed_count: updatedLog.reviewedCount,
          correct_count: updatedLog.correctCount,
        })
        .eq('user_id', uid)
        .eq('log_date', currentDayStr)
        .select('log_date');

      if (!updated || updated.length === 0) {
        await supabase.from('daily_logs').insert(logPayload);
      }
    }
  };

  const completeWordLesson = async (wordId: string) => {
    if (!userId || progressMap[wordId]) return;
    const now = new Date();
    const currentDayStr = getLocalDateString(now);
    setTodayStr(currentDayStr);
    setNowTimestamp(now.getTime());

    const initialProg = createInitialLearnedProgress(wordId, now);
    const nextStreak = recordStreakActivity(streak, currentDayStr);

    setProgressMap((prev) => ({ ...prev, [wordId]: initialProg }));

    await persistWordProgressRow(userId, initialProg);
    await syncStreakAndLog(userId, currentDayStr, nextStreak, {
      learnedNew: 1,
      reviewedCount: 0,
      correctCount: 0,
    });
  };

  const submitReview = async (wordId: string, rating: ReviewRating) => {
    if (!userId) return;
    const now = new Date();
    const currentDayStr = getLocalDateString(now);
    setTodayStr(currentDayStr);
    setNowTimestamp(now.getTime());

    const existing = progressMap[wordId];
    const isFirstTime = !existing;

    const updatedRecord = calculateNextProgress(wordId, existing, rating, now);
    const nextStreak = recordStreakActivity(streak, currentDayStr);

    setProgressMap((prev) => ({ ...prev, [wordId]: updatedRecord }));

    await persistWordProgressRow(userId, updatedRecord);
    await syncStreakAndLog(userId, currentDayStr, nextStreak, {
      learnedNew: isFirstTime ? 1 : 0,
      reviewedCount: 1,
      correctCount: rating !== 'again' ? 1 : 0,
    });
  };

  const learnedTodayWords = useMemo(() => {
    if (!todayStr) return [];
    return words.filter((w) => progressMap[w.id]?.learnedDate === todayStr);
  }, [words, progressMap, todayStr]);

  const todayLearnedNew = learnedTodayWords.length;
  const todayLog = todayStr ? logs.find((l) => l.date === todayStr) : undefined;
  const todayReviewed = todayLog?.reviewedCount ?? 0;

  const dueWords = useMemo(() => {
    if (!nowTimestamp) return [];
    const nowDate = new Date(nowTimestamp);
    return words
      .filter((w) => isDueForReview(progressMap[w.id], nowDate))
      .sort(
        (a, b) =>
          new Date(progressMap[a.id].nextReviewAt).getTime() -
          new Date(progressMap[b.id].nextReviewAt).getTime()
      );
  }, [words, progressMap, nowTimestamp]);

  const newWordsToday = useMemo(() => {
    const goal = user?.dailyGoal ?? 30;
    const remainingSlots = Math.max(0, goal - todayLearnedNew);
    if (remainingSlots === 0) return [];
    const unseen = words.filter((w) => !progressMap[w.id]);
    return unseen.slice(0, remainingSlots);
  }, [words, progressMap, user?.dailyGoal, todayLearnedNew]);

  const upcomingWords = useMemo(() => {
    if (!nowTimestamp) return [];
    const nowDate = new Date(nowTimestamp);
    return words
      .filter((w) => {
        const prog = progressMap[w.id];
        return prog ? !isDueForReview(prog, nowDate) : false;
      })
      .sort(
        (a, b) =>
          new Date(progressMap[a.id].nextReviewAt).getTime() -
          new Date(progressMap[b.id].nextReviewAt).getTime()
      );
  }, [words, progressMap, nowTimestamp]);

  return (
    <AppContext.Provider
      value={{
        isReady,
        user,
        userId,
        logout,
        updateDailyGoal,
        showGoalModal,
        setShowGoalModal,
        studyOrder,
        setStudyOrder,
        words,
        addWord,
        addBulkWords,
        deleteWord,
        progressMap,
        completeWordLesson,
        submitReview,
        streak,
        logs,
        dueWords,
        newWordsToday,
        learnedTodayWords,
        upcomingWords,
        todayLearnedNew,
        todayReviewed,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}