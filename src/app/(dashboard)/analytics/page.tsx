'use client';

import { AlertTriangle, BarChart3, CheckCircle2, Flame, Layers } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { SRS_STAGES } from '@/lib/srs';
import { getLocalDateString } from '@/lib/streak';
import { OfficialCalendar } from '@/components/OfficialCalendar';
import { PartOfSpeech } from '@/types';

const POS_TYPES: PartOfSpeech[] = ['Нэр үг', 'Үйл үг', 'Тэмдэг нэр', 'Дайвар үг', 'Хэлц'];

export default function AnalyticsPage() {
  const { words, progressMap, logs, streak } = useApp();

  const progressValues = Object.values(progressMap);
  const totalReviews = progressValues.reduce((acc, p) => acc + p.repetitions, 0);
  const totalCorrect = progressValues.reduce((acc, p) => acc + p.correctCount, 0);
  const accuracy = totalReviews > 0 ? Math.round((totalCorrect / totalReviews) * 100) : 100;

  // 14-day detailed chart series
  const last14Days = Array.from({ length: 14 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - idx));
    const dateStr = getLocalDateString(d);
    const found = logs.find((l) => l.date === dateStr);
    return {
      date: dateStr,
      shortLabel: `${d.getMonth() + 1}/${d.getDate()}`,
      reviewed: found?.reviewedCount ?? 0,
      learnedNew: found?.learnedNew ?? 0,
    };
  });

  const maxBarValue = Math.max(
    5,
    ...last14Days.map((d) => Math.max(d.reviewed, d.learnedNew))
  );

  // Trouble words (words with wrong answers)
  const troubleWords = words
    .filter((w) => (progressMap[w.id]?.wrongCount ?? 0) > 0)
    .sort((a, b) => (progressMap[b.id]?.wrongCount ?? 0) - (progressMap[a.id]?.wrongCount ?? 0))
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
          Суралцах явцын нарийн аналитик
        </h1>
        <p className="text-base text-slate-300 mt-1">
          Ой тогтоолтын гүн, үгсийн аймгийн гүйцэтгэл болон сарын албан ёсны календарь.
        </p>
      </div>

      {/* Top KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-800 bg-[#111724] p-6">
          <div className="flex items-center justify-between text-sm text-slate-300">
            <span>Эхлүүлсэн үгс</span>
            <Layers className="w-5 h-5 text-sky-400" />
          </div>
          <div className="text-3xl font-extrabold font-mono text-white mt-2">
            {progressValues.length}{' '}
            <span className="text-base font-normal text-slate-400">/ {words.length}</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111724] p-6">
          <div className="flex items-center justify-between text-sm text-slate-300">
            <span>Санах нарийвчлал</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold font-mono text-emerald-300 mt-2">{accuracy}%</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111724] p-6">
          <div className="flex items-center justify-between text-sm text-slate-300">
            <span>Нийт давталт</span>
            <BarChart3 className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold font-mono text-white mt-2">{totalReviews}</div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#111724] p-6">
          <div className="flex items-center justify-between text-sm text-slate-300">
            <span>Дээд Streak</span>
            <Flame className="w-5 h-5 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold font-mono text-amber-300 mt-2">
            {streak.longest} өдөр
          </div>
        </div>
      </div>

      {/* Official Stylish Monthly Calendar */}
      <OfficialCalendar logs={logs} progressMap={progressMap} words={words} />

      {/* 14-Day Activity Chart & Memory Depth Breakdown */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl border border-slate-800 bg-[#111724] p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-white">Сүүлийн 14 хоногийн динамик</h2>
              <p className="text-sm text-slate-400">Шинээр сурсан ба давтсан үгсийн харьцуулалт</p>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className="inline-flex items-center gap-2 text-emerald-300">
                <span className="w-3 h-3 rounded-sm bg-emerald-400" /> Шинэ үг
              </span>
              <span className="inline-flex items-center gap-2 text-sky-300">
                <span className="w-3 h-3 rounded-sm bg-sky-400" /> Давталт
              </span>
            </div>
          </div>

          <div className="h-56 flex items-end gap-2.5 pt-6 border-b border-slate-800 pb-3">
            {last14Days.map((day) => {
              const newPct = Math.round((day.learnedNew / maxBarValue) * 100);
              const revPct = Math.round((day.reviewed / maxBarValue) * 100);
              return (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-2 group">
                  <div className="w-full h-44 flex items-end justify-center gap-1">
                    <div
                      title={`${day.date}: ${day.learnedNew} шинэ үг`}
                      style={{ height: `${Math.max(4, newPct)}%` }}
                      className="w-2.5 sm:w-3.5 rounded-t-md bg-emerald-400/90 transition-all"
                    />
                    <div
                      title={`${day.date}: ${day.reviewed} давталт`}
                      style={{ height: `${Math.max(4, revPct)}%` }}
                      className="w-2.5 sm:w-3.5 rounded-t-md bg-sky-400/90 transition-all"
                    />
                  </div>
                  <span className="text-xs font-mono text-slate-400">{day.shortLabel}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Memory Depth Breakdown */}
        <div className="lg:col-span-5 rounded-3xl border border-slate-800 bg-[#111724] p-6 sm:p-7 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-white">Ой тогтоолтын гүний задаргаа</h2>
            <p className="text-sm text-slate-400">Эббингаузын шат бүрт байгаа үгсийн тоо</p>
          </div>

          <div className="space-y-3.5 pt-1">
            {SRS_STAGES.slice(1).map((stageInfo) => {
              const count = progressValues.filter((p) => p.stage === stageInfo.stage).length;
              const pct =
                progressValues.length > 0
                  ? Math.round((count / progressValues.length) * 100)
                  : 0;
              return (
                <div key={stageInfo.stage} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-200 font-semibold">
                      Шат {stageInfo.stage} ({stageInfo.label})
                    </span>
                    <span className="font-mono text-slate-300">
                      {count} үг ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Part-of-Speech Breakdown & Trouble Words */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-3xl border border-slate-800 bg-[#111724] p-6 sm:p-7 space-y-4">
          <h2 className="text-lg font-bold text-white">Үгсийн аймгаар эзэмшсэн байдал</h2>
          <div className="space-y-3.5">
            {POS_TYPES.map((pos) => {
              const totalInPos = words.filter((w) => w.partOfSpeech === pos).length;
              const learnedInPos = words.filter(
                (w) => w.partOfSpeech === pos && Boolean(progressMap[w.id])
              ).length;
              const pct = totalInPos > 0 ? Math.round((learnedInPos / totalInPos) * 100) : 0;
              return (
                <div key={pos} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold text-slate-200">{pos}</span>
                    <span className="font-mono text-slate-300">
                      {learnedInPos} / {totalInPos} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-sky-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-3xl border border-slate-800 bg-[#111724] p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-bold text-white">Түлхүү анхаарах / Алдсан үгс</h2>
          </div>

          {troubleWords.length === 0 ? (
            <p className="text-sm text-slate-400 py-6">
              Одоогоор алдсан үг бүртгэгдээгүй байна. Flashcard давталт хийх явцад алдсан үгс энд
              автоматаар жагсана.
            </p>
          ) : (
            <div className="space-y-3">
              {troubleWords.map((w) => (
                <div
                  key={w.id}
                  className="p-3.5 rounded-2xl border border-rose-500/20 bg-[#0b0f17] flex items-center justify-between gap-3"
                >
                  <div>
                    <span className="text-base font-bold text-white">{w.korean}</span>
                    <p className="text-sm text-slate-300">{w.mongolian}</p>
                  </div>
                  <span className="px-3 py-1 rounded-lg bg-rose-500/15 text-rose-300 font-mono text-xs font-bold shrink-0">
                    {progressMap[w.id]?.wrongCount} удаа алдсан
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}