'use client';

import React, { useState } from 'react';
import { PlusCircle, X } from 'lucide-react';
import { PartOfSpeech } from '@/types';
import { useApp } from '@/context/AppContext';

interface AddWordModalProps {
  open: boolean;
  onClose: () => void;
}

const POS_OPTIONS: PartOfSpeech[] = ['Нэр үг', 'Үйл үг', 'Тэмдэг нэр', 'Дайвар үг', 'Хэлц'];

export function AddWordModal({ open, onClose }: AddWordModalProps) {
  const { addWord } = useApp();
  const [korean, setKorean] = useState('');
  const [pronunciation, setPronunciation] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState<PartOfSpeech>('Нэр үг');
  const [mongolian, setMongolian] = useState('');
  const [exampleKo, setExampleKo] = useState('');
  const [exampleMn, setExampleMn] = useState('');
  const [usageNote, setUsageNote] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!korean.trim() || !mongolian.trim()) return;

    addWord({
      korean: korean.trim(),
      pronunciation: pronunciation.trim() || korean.trim(),
      partOfSpeech,
      mongolian: mongolian.trim(),
      exampleKo: exampleKo.trim() || `${korean.trim()} — жишээ өгүүлбэр оруулаагүй.`,
      exampleMn: exampleMn.trim() || 'Орчуулга оруулаагүй.',
      usageNote: usageNote.trim() || 'Хэрэглэгчийн нэмсэн хувийн үг.',
    });

    setKorean('');
    setPronunciation('');
    setMongolian('');
    setExampleKo('');
    setExampleMn('');
    setUsageNote('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#0b101b] p-6 shadow-2xl space-y-5 my-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <PlusCircle className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-bold text-white">Шинэ үг нэмэх</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-300 mb-1">Солонгос үг *</label>
              <input
                type="text"
                required
                value={korean}
                onChange={(e) => setKorean(e.target.value)}
                placeholder="Жишээ: 성취감"
                className="w-full px-3 py-2 rounded-xl bg-[#060911] border border-white/10 text-sm text-white focus:outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1">Дуудлага (Кирилл)</label>
              <input
                type="text"
                value={pronunciation}
                onChange={(e) => setPronunciation(e.target.value)}
                placeholder="Жишээ: сон-чүи-гам"
                className="w-full px-3 py-2 rounded-xl bg-[#060911] border border-white/10 text-sm text-white focus:outline-none focus:border-sky-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-slate-300 mb-1">Үгсийн аймаг</label>
              <select
                value={partOfSpeech}
                onChange={(e) => setPartOfSpeech(e.target.value as PartOfSpeech)}
                className="w-full px-3 py-2 rounded-xl bg-[#060911] border border-white/10 text-sm text-white focus:outline-none focus:border-sky-400"
              >
                {POS_OPTIONS.map((pos) => (
                  <option key={pos} value={pos}>
                    {pos}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-slate-300 mb-1">Монгол орчуулга *</label>
              <input
                type="text"
                required
                value={mongolian}
                onChange={(e) => setMongolian(e.target.value)}
                placeholder="Амжилт гаргасны мэдрэмж"
                className="w-full px-3 py-2 rounded-xl bg-[#060911] border border-white/10 text-sm text-white focus:outline-none focus:border-sky-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">Солонгос жишээ өгүүлбэр</label>
            <input
              type="text"
              value={exampleKo}
              onChange={(e) => setExampleKo(e.target.value)}
              placeholder="목표를 달성했을 때 큰 성취감을 느껴요."
              className="w-full px-3 py-2 rounded-xl bg-[#060911] border border-white/10 text-sm text-white focus:outline-none focus:border-sky-400"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">Жишээ өгүүлбэрийн орчуулга</label>
            <input
              type="text"
              value={exampleMn}
              onChange={(e) => setExampleMn(e.target.value)}
              placeholder="Зорилгодоо хүрэх үед их урам зориг мэдэрдэг."
              className="w-full px-3 py-2 rounded-xl bg-[#060911] border border-white/10 text-sm text-white focus:outline-none focus:border-sky-400"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">Хэрэглээний зөвлөмж</label>
            <textarea
              rows={2}
              value={usageNote}
              onChange={(e) => setUsageNote(e.target.value)}
              placeholder="Ямар нөхцөлд яаж хэрэглэх тайлбар..."
              className="w-full px-3 py-2 rounded-xl bg-[#060911] border border-white/10 text-sm text-white focus:outline-none focus:border-sky-400"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-white/10 text-xs font-semibold text-slate-300 hover:bg-white/5 cursor-pointer"
            >
              Цуцлах
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold cursor-pointer"
            >
              Сан руу хадгалах
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}