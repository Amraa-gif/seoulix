'use client';

import { useState } from 'react';
import { Plus, Search, Trash2, Volume2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { AddWordModal } from '@/components/AddWordModal';
import { formatExactReviewDate, SRS_STAGES } from '@/lib/srs';

type FilterTab = 'all' | 'new' | 'learning' | 'mastered' | 'custom';

export default function VocabularyPage() {
  const { words, progressMap, deleteWord } = useApp();
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<FilterTab>('all');
  const [modalOpen, setModalOpen] = useState(false);

  const speakKorean = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ko-KR';
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  };

  const filtered = words.filter((w) => {
    const prog = progressMap[w.id];
    const matchesSearch =
      w.korean.toLowerCase().includes(search.toLowerCase()) ||
      w.mongolian.toLowerCase().includes(search.toLowerCase()) ||
      w.pronunciation.toLowerCase().includes(search.toLowerCase()) ||
      w.category.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;
    if (tab === 'new') return !prog;
    if (tab === 'learning') return prog && prog.stage > 0 && prog.stage < 4;
    if (tab === 'mastered') return prog && prog.stage >= 4;
    if (tab === 'custom') return Boolean(w.isCustom);
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Үгийн сан ({words.length} үг)
          </h1>
          <p className="text-base text-slate-300 mt-1">
            Өдөр тутмын шилмэл үгс болон таны өөрөө нэмсэн үгсийн бүрэн жагсаалт.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition shadow-lg shadow-sky-500/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Шинэ үг нэмэх
        </button>
      </div>

      {/* Search & Filter Tabs */}
      <div className="flex flex-col lg:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Солонгос үг, дуудлага, сэдэв эсвэл монгол утгаар хайх..."
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-[#111724] border border-slate-800 text-sm text-white focus:outline-none focus:border-sky-400"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: `Бүгд (${words.length})` },
              { id: 'new', label: 'Шинэ' },
              { id: 'learning', label: 'Давтаж буй' },
              { id: 'mastered', label: 'Бат бөх' },
              { id: 'custom', label: 'Миний нэмсэн' },
            ] as { id: FilterTab; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                tab === item.id
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-400/35'
                  : 'bg-[#111724] text-slate-300 border border-slate-800 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Word Grid */}
      <div className="grid md:grid-cols-2 gap-5">
        {filtered.map((word) => {
          const prog = progressMap[word.id];
          const stageLabel = prog ? SRS_STAGES[prog.stage]?.label : 'Шинэ үг';
          return (
            <div
              key={word.id}
              className="rounded-2xl border border-slate-800 bg-[#111724] p-6 flex flex-col justify-between gap-4 hover:border-slate-700 transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-2xl font-extrabold text-white">{word.korean}</h3>
                    <span className="text-sm font-mono text-sky-300">[{word.pronunciation}]</span>
                    <button
                      type="button"
                      onClick={() => speakKorean(word.korean)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-sky-500/20 text-slate-200 hover:text-sky-300 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-base font-bold text-emerald-300 mt-1.5">{word.mongolian}</p>
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <div className="flex items-center gap-1.5">
                    <span className="px-3 py-1 rounded-lg bg-slate-800 text-xs font-mono font-bold text-slate-200">
                      {stageLabel}
                    </span>
                    {word.isCustom && (
                      <button
                        type="button"
                        onClick={() => deleteWord(word.id)}
                        title="Устгах"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  {prog && (
                    <span className="text-xs text-sky-300">
                      Дараагийнх: {formatExactReviewDate(prog.nextReviewAt)}
                    </span>
                  )}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0b0f17] border border-slate-800 space-y-1.5">
                <p className="text-sm font-medium text-white">{word.exampleKo}</p>
                <p className="text-sm text-slate-300">{word.exampleMn}</p>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">{word.usageNote}</p>
            </div>
          );
        })}
      </div>

      <AddWordModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}