'use client';

import { useState } from 'react';
import { Flame, Snowflake, RotateCcw } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export function StreakBadge() {
  const { streak } = useApp();
  const [openInfo, setOpenInfo] = useState(false);

  const isFrozen = streak.status === 'frozen';
  const isReset = streak.status === 'reset' || streak.count === 0;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpenInfo((prev) => !prev)}
        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-sm font-bold transition cursor-pointer ${
          isFrozen
            ? 'border-sky-400/40 bg-sky-500/15 text-sky-200'
            : isReset
            ? 'border-slate-700 bg-slate-900 text-slate-300'
            : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
        }`}
      >
        {isFrozen ? (
          <Snowflake className="w-4 h-4 text-sky-300 animate-ice" />
        ) : isReset ? (
          <RotateCcw className="w-4 h-4 text-slate-400" />
        ) : (
          <Flame className="w-4 h-4 text-amber-400 fill-amber-400 animate-flame" />
        )}
        <span className="font-mono">{streak.count} өдөр</span>
        {isFrozen && (
          <span className="px-2 py-0.5 rounded bg-sky-400/20 text-xs text-sky-200">
            Хөлдөөсөн ({streak.freezeDaysUsed}/2)
          </span>
        )}
      </button>

      {openInfo && (
        <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-700 bg-[#111724] p-4 shadow-2xl z-50 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-white">Идэвхтэй цуврал</span>
            <span className="text-xs font-mono text-sky-300">Дээд: {streak.longest} өдөр</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Өдөр бүр дор хаяж 1 үг сурах эсвэл давтахад цуврал нэмэгдэнэ. 1-2 өдөр өнжвөл мөсөн
            бамбай автоматаар хөлдөөж хамгаална. Харин 7 хоног тасарвал 0-ээс шинээр эхэлнэ.
          </p>
        </div>
      )}
    </div>
  );
}