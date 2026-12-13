'use client';

import { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import { DailyActivityLog, VocabWord, WordProgress } from '@/types';
import { getLocalDateString } from '@/lib/streak';
import { SRS_STAGES } from '@/lib/srs';

interface OfficialCalendarProps {
  logs: DailyActivityLog[];
  progressMap?: Record<string, WordProgress>;
  words?: VocabWord[];
}

const WEEKDAYS_MN = ['Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя', 'Ня'];
const MONTHS_MN = [
  '1-р сар',
  '2-р сар',
  '3-р сар',
  '4-р сар',
  '5-р сар',
  '6-р сар',
  '7-р сар',
  '8-р сар',
  '9-р сар',
  '10-р сар',
  '11-р сар',
  '12-р сар',
];

export function OfficialCalendar({
  logs,
  progressMap = {},
  words = [],
}: OfficialCalendarProps) {
  const today = new Date();
  const todayStr = getLocalDateString(today);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  const logMap = useMemo(() => {
    const map = new Map<string, DailyActivityLog>();
    logs.forEach((l) => map.set(l.date, l));
    return map;
  }, [logs]);

  const wordLookup = useMemo(() => {
    const map = new Map<string, VocabWord>();
    words.forEach((w) => map.set(w.id, w));
    return map;
  }, [words]);

  // Group all scheduled reviews by date string (YYYY-MM-DD).
  // Any overdue items from earlier dates are grouped into todayStr.
  const scheduledByDate = useMemo(() => {
    const map = new Map<string, WordProgress[]>();
    Object.values(progressMap).forEach((prog) => {
      if (!prog.nextReviewAt) return;
      const rawDay = getLocalDateString(new Date(prog.nextReviewAt));
      const effectiveDay = rawDay < todayStr ? todayStr : rawDay;
      const list = map.get(effectiveDay) ?? [];
      list.push(prog);
      map.set(effectiveDay, list);
    });
    return map;
  }, [progressMap, todayStr]);

  // Monday-first calendar calculation
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
  const jsDay = firstDayOfMonth.getDay();
  const leadingEmptyDays = jsDay === 0 ? 6 : jsDay - 1;
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectedLog = logMap.get(selectedDate);
  const selectedScheduled = scheduledByDate.get(selectedDate) ?? [];
  const selectedTotalActivity = (selectedLog?.learnedNew ?? 0) + (selectedLog?.reviewedCount ?? 0);
  const selectedAccuracy =
    selectedLog && selectedLog.reviewedCount > 0
      ? Math.round((selectedLog.correctCount / selectedLog.reviewedCount) * 100)
      : null;

  // Stage breakdown for the selected date's scheduled words
  const stageBreakdown = useMemo(() => {
    const counts = new Map<number, number>();
    selectedScheduled.forEach((p) => {
      counts.set(p.stage, (counts.get(p.stage) ?? 0) + 1);
    });
    return Array.from(counts.entries()).sort((a, b) => a[0] - b[0]);
  }, [selectedScheduled]);

  return (
    <div className="rounded-3xl border border-slate-800 bg-[#111724] p-6 sm:p-7 space-y-6">
      {/* Header & Month Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/25 flex items-center justify-center text-sky-400">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">Давталтын хуваарь ба Идэвхийн календарь</h2>
            <p className="text-sm text-slate-400">
              Өдөр бүр дээр дарж тухайн өдөр хэдэн үг давтах хуваарьтай болон үзсэн түүхээ харна уу
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto bg-[#0b0f17] border border-slate-800 rounded-xl p-1.5">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Өмнөх сар"
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-3 text-sm font-bold text-white min-w-[140px] text-center">
            {viewYear} оны {MONTHS_MN[viewMonth]}
          </span>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Дараагийн сар"
            className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
        <span className="inline-flex items-center gap-1.5">
          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono font-bold">
            15 үг
          </span>
          Тухайн өдөр давтах хуваарьтай үгийн тоо
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          Шинээр сурсан өдөр
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
          Давталт хийсэн өдөр
        </span>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Calendar Matrix */}
        <div className="lg:col-span-8">
          <div className="grid grid-cols-7 gap-2 mb-2">
            {WEEKDAYS_MN.map((dayName, i) => (
              <div
                key={dayName}
                className={`text-center text-xs font-bold uppercase py-2 ${
                  i >= 5 ? 'text-sky-400' : 'text-slate-400'
                }`}
              >
                {dayName}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: leadingEmptyDays }).map((_, idx) => (
              <div key={`empty-${idx}`} className="h-16 rounded-xl bg-slate-900/30" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const dayNum = idx + 1;
              const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(
                dayNum
              ).padStart(2, '0')}`;
              const log = logMap.get(dateStr);
              const scheduledList = scheduledByDate.get(dateStr) ?? [];
              const totalActions = (log?.learnedNew ?? 0) + (log?.reviewedCount ?? 0);
              const isToday = dateStr === todayStr;
              const isSelected = dateStr === selectedDate;

              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => setSelectedDate(dateStr)}
                  className={`h-16 rounded-xl border p-1.5 flex flex-col items-center justify-between transition cursor-pointer relative ${
                    isSelected
                      ? 'border-sky-400 bg-sky-500/20 text-white shadow-md shadow-sky-500/15'
                      : scheduledList.length > 0
                      ? 'border-amber-500/35 bg-amber-500/10 text-white hover:border-amber-400/70'
                      : totalActions > 0
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-white hover:border-emerald-400/60'
                      : 'border-slate-800/90 bg-[#0b0f17] text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span className={`text-sm font-bold ${isToday ? 'text-sky-300 underline' : ''}`}>
                    {dayNum}
                  </span>

                  {/* Scheduled Review Pill for Today & Upcoming Days */}
                  {scheduledList.length > 0 ? (
                    <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-[11px] font-bold leading-none">
                      {scheduledList.length} үг
                    </span>
                  ) : (
                    <div className="flex items-center gap-1 h-2">
                      {(log?.learnedNew ?? 0) > 0 && (
                        <span className="w-2 h-2 rounded-full bg-emerald-400" title="Шинэ үг" />
                      )}
                      {(log?.reviewedCount ?? 0) > 0 && (
                        <span className="w-2 h-2 rounded-full bg-sky-400" title="Давталт" />
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Date Inspector Panel */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-[#0b0f17] p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <p className="text-xs text-slate-400">Сонгосон огноо</p>
              <p className="text-base font-bold font-mono text-white mt-0.5">{selectedDate}</p>
            </div>
            {selectedDate === todayStr && (
              <span className="px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-300 text-xs font-bold">
                Өнөөдөр
              </span>
            )}
          </div>

          {/* Scheduled Reviews on Selected Date */}
          {selectedScheduled.length > 0 && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-amber-200 flex items-center gap-2">
                  <RotateCw className="w-4 h-4 text-amber-400" />
                  Давтах хуваарьтай
                </span>
                <span className="text-base font-extrabold font-mono text-amber-300">
                  Нийт {selectedScheduled.length} үг
                </span>
              </div>

              {stageBreakdown.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-amber-500/20 text-xs">
                  {stageBreakdown.map(([stageNum, cnt]) => {
                    const st = SRS_STAGES[stageNum] ?? SRS_STAGES[1];
                    return (
                      <div key={stageNum} className="flex justify-between text-slate-200">
                        <span>{st.label}-ийн давталт:</span>
                        <span className="font-mono font-bold text-white">{cnt} үг</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {wordLookup.size > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selectedScheduled.slice(0, 10).map((p) => {
                    const w = wordLookup.get(p.wordId);
                    if (!w) return null;
                    return (
                      <span
                        key={p.wordId}
                        className="px-2 py-0.5 rounded bg-[#111724] border border-slate-700 text-xs text-slate-200"
                      >
                        {w.korean}
                      </span>
                    );
                  })}
                  {selectedScheduled.length > 10 && (
                    <span className="px-2 py-0.5 text-xs text-amber-300 font-mono">
                      +{selectedScheduled.length - 10} үг
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Completed Activity on Selected Date */}
          {selectedTotalActivity > 0 && (
            <div className="space-y-2.5">
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between">
                <span className="text-sm text-emerald-200 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  Шинээр цээжилсэн
                </span>
                <span className="text-base font-bold font-mono text-white">
                  {selectedLog?.learnedNew ?? 0} үг
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-between">
                <span className="text-sm text-sky-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-sky-400" />
                  Flashcard давталт
                </span>
                <span className="text-base font-bold font-mono text-white">
                  {selectedLog?.reviewedCount ?? 0} удаа
                </span>
              </div>

              {selectedAccuracy !== null && (
                <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                  <span className="text-sm text-slate-300">Санах нарийвчлал</span>
                  <span className="text-base font-bold font-mono text-amber-300">
                    {selectedAccuracy}%
                  </span>
                </div>
              )}
            </div>
          )}

          {selectedScheduled.length === 0 && selectedTotalActivity === 0 && (
            <div className="py-6 text-center space-y-2">
              <p className="text-sm font-medium text-slate-300">Энэ өдөр хуваарь болон бүртгэл алга</p>
              <p className="text-xs text-slate-400">
                Шинэ үг заалгах эсвэл давталт хийхэд тухайн өдрийн мэдээлэл энд автоматаар орно.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}