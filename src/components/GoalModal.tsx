'use client';

import { useState, useEffect } from 'react';
import { Target, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';

const PRESETS = [10, 20, 30, 40];

export function GoalModal() {
  const { user, showGoalModal, setShowGoalModal, updateDailyGoal } = useApp();
  const [selected, setSelected] = useState<number>(user?.dailyGoal ?? 30);
  const [customVal, setCustomVal] = useState<string>('');

  useEffect(() => {
    if (user) {
      setSelected(user.dailyGoal);
    }
  }, [user]);

  if (!showGoalModal || !user) return null;

  const handleSave = () => {
    const parsed = customVal ? parseInt(customVal, 10) : selected;
    if (!isNaN(parsed) && parsed > 0) {
      updateDailyGoal(parsed);
      setCustomVal('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl border border-slate-700 bg-[#111724] p-7 shadow-2xl space-y-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-sky-500/15 border border-sky-400/25 flex items-center justify-center text-sky-400 shrink-0">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Өдрийн зорилгоо тохируулах</h2>
              <p className="text-sm text-slate-300 mt-0.5">
                Өдөр бүр хэдэн шинэ үг заалгахаа сонгоно уу. Хүссэн үедээ өөрчилж болно.
              </p>
            </div>
          </div>
          {user.goalConfigured && (
            <button
              type="button"
              onClick={() => setShowGoalModal(false)}
              className="p-2 rounded-xl text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {PRESETS.map((num) => {
            const active = !customVal && selected === num;
            return (
              <button
                key={num}
                type="button"
                onClick={() => {
                  setSelected(num);
                  setCustomVal('');
                }}
                className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                  active
                    ? 'border-sky-400 bg-sky-500/20 text-white'
                    : 'border-slate-800 bg-[#0b0f17] hover:border-slate-700 text-slate-200'
                }`}
              >
                <div className="font-mono text-xl font-extrabold">{num} үг / өдөр</div>
                <div className="text-xs text-slate-300 mt-1">
                  {num === 10 && 'Хөнгөн, тогтвортой хэмнэл'}
                  {num === 20 && 'Тэнцвэртэй дундаж хэмнэл'}
                  {num === 30 && 'Эрчимтэй ахиц (Зөвлөмж)'}
                  {num === 40 && 'Өндөр ачаалалтай бэлтгэл'}
                </div>
              </button>
            );
          })}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Эсвэл өөрийн хүссэн тоог оруулах:
          </label>
          <input
            type="number"
            min={1}
            max={200}
            value={customVal}
            onChange={(e) => setCustomVal(e.target.value)}
            placeholder="Жишээ: 15 эсвэл 50"
            className="w-full px-4 py-3 rounded-xl bg-[#0b0f17] border border-slate-700 text-base text-white font-mono focus:outline-none focus:border-sky-400"
          />
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="w-full py-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-base transition cursor-pointer"
        >
          Зорилго хадгалах
        </button>
      </div>
    </div>
  );
}