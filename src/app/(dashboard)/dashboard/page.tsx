'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  Flame,
  GraduationCap,
  Layers,
  Plus,
  RotateCw,
  Snowflake,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { formatExactReviewDate, SRS_STAGES } from '@/lib/srs';
import { ForgettingCurveChart } from '@/components/ForgettingCurveChart';
import { OfficialCalendar } from '@/components/OfficialCalendar';

type DailyListTab = 'due' | 'learnedToday' | 'upcoming';

export default function DashboardPage() {
  const {
    user,
    words,
    progressMap,
    logs,
    dueWords,
    newWordsToday,
    learnedTodayWords,
    upcomingWords,
    todayLearnedNew,
    todayReviewed,
    streak,
    setShowGoalModal,
  } = useApp();

  const [activeListTab, setActiveListTab] = useState<DailyListTab>('due');

  const masteredCount = Object.values(progressMap).filter((p) => p.stage >= 4).length;
  const totalStudied = Object.keys(progressMap).length;

  return (
    <div className="space-y-8">
      {/* Top Welcome & Action Header */}
      <div className="rounded-3xl border border-slate-800 bg-[#111724] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <p className="text-sm font-mono text-sky-400">{user?.email}</p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Сайн уу, {user?.name}
          </h1>
          <p className="text-base text-slate-300">
            Өдрийн зорилго: <span className="font-bold text-white">{user?.dailyGoal} шинэ үг</span>{' '}
            • Өнөөдөр <span className="text-emerald-300 font-bold">{todayLearnedNew}</span> шинэ үг
            үзэж, <span className="text-sky-300 font-bold">{todayReviewed}</span> удаа давтсан байна.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowGoalModal(true)}
            className="px-4 py-3 rounded-xl border border-slate-700 bg-[#0b0f17] hover:bg-slate-800 text-sm font-semibold text-slate-200 transition cursor-pointer"
          >
            Өдрийн тоо өөрчлөх
          </button>

          <Link
            href="/vocabulary"
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-700 bg-[#0b0f17] hover:bg-slate-800 text-sm font-semibold text-slate-200 transition"
          >
            <Plus className="w-4 h-4 text-sky-400" />
            Үг нэмэх
          </Link>

          <Link
            href="/study"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-sm font-bold transition shadow-lg shadow-sky-500/20"
          >
            <GraduationCap className="w-5 h-5" />
            Хичээл ба Давталт руу орох
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* 4 Clear Stat Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-sky-500/30 bg-[#111724] p-6 space-y-2">
          <span className="text-sm font-medium text-sky-300">Өнөөдөр заалгах шинэ үг</span>
          <div className="text-3xl font-extrabold font-mono text-white">
            {newWordsToday.length}{' '}
            <span className="text-base font-normal text-slate-400">/ {user?.dailyGoal}</span>
          </div>
          <p className="text-sm text-slate-300">Хичээлийн горимоор заана</p>
        </div>

        <div className="rounded-2xl border border-amber-500/30 bg-[#111724] p-6 space-y-2">
          <span className="text-sm font-medium text-amber-300">Өнөөдөр давтах ээлжтэй</span>
          <div className="text-3xl font-extrabold font-mono text-white">{dueWords.length} үг</div>
          <p className="text-sm text-slate-300">Flashcard-аар сэргээн санана</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111724] p-6 space-y-2">
          <span className="text-sm font-medium text-slate-300">Урт хугацааны ой тогтоолт</span>
          <div className="text-3xl font-extrabold font-mono text-white">
            {masteredCount}{' '}
            <span className="text-base font-normal text-slate-400">/ {totalStudied} үг</span>
          </div>
          <p className="text-sm text-emerald-300">14+ хоногийн шатлалд хүрсэн</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111724] p-6 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-300">Идэвхтэй цуврал</span>
            {streak.status === 'frozen' ? (
              <Snowflake className="w-5 h-5 text-sky-300 animate-ice" />
            ) : (
              <Flame className="w-5 h-5 text-amber-400 animate-flame" />
            )}
          </div>
          <div className="text-3xl font-extrabold font-mono text-white">{streak.count} өдөр</div>
          <p className="text-sm text-slate-300">
            {streak.status === 'frozen'
              ? `Мөсөн бамбай (${streak.freezeDaysUsed}/2 хоног)`
              : `Дээд амжилт: ${streak.longest} өдөр`}
          </p>
        </div>
      </div>

      {/* Calendar showing daily scheduled review counts & history */}
      <OfficialCalendar logs={logs} progressMap={progressMap} words={words} />

      {/* Conceptual Ebbinghaus Forgetting Curve Explanation */}
      <ForgettingCurveChart />

      {/* Clear Daily Word Schedule & Tracker */}
      <div className="rounded-3xl border border-slate-800 bg-[#111724] p-6 sm:p-7 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <h2 className="text-xl font-bold text-white">Үгсийн давталтын дэлгэрэнгүй хуваарь</h2>
            <p className="text-sm text-slate-300 mt-1">
              Өнөөдөр аль үгийг давтах ээлжтэй, аль үгсийг цээжилсэн, дараа хэзээ давтахыг эндээс харна.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveListTab('due')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                activeListTab === 'due'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-[#0b0f17] text-slate-300 border border-slate-800 hover:text-white'
              }`}
            >
              <RotateCw className="w-4 h-4" />
              Өнөөдөр давтах ({dueWords.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveListTab('learnedToday')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                activeListTab === 'learnedToday'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-[#0b0f17] text-slate-300 border border-slate-800 hover:text-white'
              }`}
            >
              <BookOpenCheck className="w-4 h-4" />
              Өнөөдөр цээжилсэн ({learnedTodayWords.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveListTab('upcoming')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                activeListTab === 'upcoming'
                  ? 'bg-sky-500 text-slate-950'
                  : 'bg-[#0b0f17] text-slate-300 border border-slate-800 hover:text-white'
              }`}
            >
              <CalendarClock className="w-4 h-4" />
              Дараагийн хуваарь ({upcomingWords.length})
            </button>
          </div>
        </div>

        {/* Tab 1: Due Today */}
        {activeListTab === 'due' && (
          <div className="space-y-4">
            {dueWords.length === 0 ? (
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-6 flex items-center gap-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0" />
                <div>
                  <h3 className="text-base font-bold text-white">
                    Өнөөдөр давтах ээлжтэй үг байхгүй байна
                  </h3>
                  <p className="text-sm text-slate-300 mt-0.5">
                    Шинэ үг заалгах хичээл рүү орж өнөөдрийн {newWordsToday.length} шинэ үгээ үзээрэй.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="grid md:grid-cols-2 gap-3.5">
                  {dueWords.map((w) => {
                    const prog = progressMap[w.id];
                    return (
                      <div
                        key={w.id}
                        className="p-4 rounded-2xl border border-amber-500/25 bg-[#0b0f17] flex items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2.5">
                            <span className="text-xl font-extrabold text-white">{w.korean}</span>
                            <span className="text-sm font-mono text-sky-300">[{w.pronunciation}]</span>
                          </div>
                          <p className="text-sm text-slate-300 mt-1">{w.mongolian}</p>
                        </div>
                        <span className="px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-300 text-xs font-bold shrink-0">
                          Шат {prog?.stage ?? 1} • Одоо давтах
                        </span>
                      </div>
                    );
                  })}
                </div>
                <Link
                  href="/study?mode=review"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition"
                >
                  Эдгээр {dueWords.length} үгийг Flashcard-аар давтах
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        )}

        {/* Tab 2: Learned Today */}
        {activeListTab === 'learnedToday' && (
          <div className="space-y-4">
            {learnedTodayWords.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-[#0b0f17] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-white">Өнөөдөр хараахан шинэ үг заалгаагүй байна</h3>
                  <p className="text-sm text-slate-300 mt-0.5">
                    Өдрийн зорилгын дагуу {newWordsToday.length} шинэ үг таныг хүлээж байна.
                  </p>
                </div>
                <Link
                  href="/study?mode=learn"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm shrink-0"
                >
                  Шинэ үг заалгах хичээл эхлэх
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-3.5">
                {learnedTodayWords.map((w) => {
                  const prog = progressMap[w.id];
                  return (
                    <div
                      key={w.id}
                      className="p-4 rounded-2xl border border-emerald-500/25 bg-[#0b0f17] flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl font-extrabold text-white">{w.korean}</span>
                          <span className="text-sm font-mono text-sky-300">[{w.pronunciation}]</span>
                        </div>
                        <p className="text-sm text-slate-300 mt-1">{w.mongolian}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="inline-block px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 text-xs font-bold">
                          Өнөөдөр цээжилсэн
                        </span>
                        <p className="text-xs text-slate-400 mt-1">
                          Дараагийнх: {prog ? formatExactReviewDate(prog.nextReviewAt) : 'Маргааш'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Upcoming Schedule */}
        {activeListTab === 'upcoming' && (
          <div className="space-y-4">
            {upcomingWords.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-[#0b0f17] p-6 text-center space-y-2">
                <Layers className="w-7 h-7 text-sky-400 mx-auto" />
                <p className="text-base font-bold text-white">Ирэх өдрүүдийн хуваарь хоосон байна</p>
                <p className="text-sm text-slate-400">
                  Өнөөдрийн шинэ үгсийг заалгаж дуусмагц маргааш, 3, 7, 14, 30 хоногийн хуваарь энд гарна.
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-3.5">
                {upcomingWords.slice(0, 20).map((w) => {
                  const prog = progressMap[w.id];
                  const stageInfo = SRS_STAGES[prog.stage] ?? SRS_STAGES[1];
                  return (
                    <div
                      key={w.id}
                      className="p-4 rounded-2xl border border-slate-800 bg-[#0b0f17] flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl font-extrabold text-white">{w.korean}</span>
                          <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                            {w.partOfSpeech}
                          </span>
                        </div>
                        <p className="text-sm text-slate-300 mt-1">{w.mongolian}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="inline-block px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-300 font-mono text-xs font-bold">
                          Шат {prog.stage} ({stageInfo.label})
                        </span>
                        <p className="text-xs text-slate-300 mt-1">
                          {formatExactReviewDate(prog.nextReviewAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}