'use client';

import React, { useRef, useState } from 'react';
import { FileSpreadsheet, PlusCircle, Upload, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { PartOfSpeech } from '@/types';
import { NewWordInput, useApp } from '@/context/AppContext';

interface AddWordModalProps {
  open: boolean;
  onClose: () => void;
}

const POS_OPTIONS: PartOfSpeech[] = ['Нэр үг', 'Үйл үг', 'Тэмдэг нэр', 'Дайвар үг', 'Хэлц'];

function normalizePos(raw?: string): PartOfSpeech {
  if (!raw) return 'Нэр үг';
  const trimmed = raw.trim() as PartOfSpeech;
  return POS_OPTIONS.includes(trimmed) ? trimmed : 'Нэр үг';
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function AddWordModal({ open, onClose }: AddWordModalProps) {
  const { addWord, addBulkWords } = useApp();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [tab, setTab] = useState<'single' | 'file'>('file');

  // Single word states
  const [korean, setKorean] = useState('');
  const [pronunciation, setPronunciation] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState<PartOfSpeech>('Нэр үг');
  const [mongolian, setMongolian] = useState('');
  const [exampleKo, setExampleKo] = useState('');
  const [exampleMn, setExampleMn] = useState('');
  const [usageNote, setUsageNote] = useState('');

  // File / Bulk states
  const [saving, setSaving] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!open) return null;

  const handleSingleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!korean.trim() || !mongolian.trim()) return;
    setSaving(true);

    await addWord({
      korean: korean.trim(),
      pronunciation: pronunciation.trim() || korean.trim(),
      partOfSpeech,
      mongolian: mongolian.trim(),
      exampleKo: exampleKo.trim(),
      exampleMn: exampleMn.trim(),
      usageNote: usageNote.trim() || 'Хэрэглэгчийн нэмсэн хувийн үг.',
    });

    setSaving(false);
    setKorean('');
    setPronunciation('');
    setMongolian('');
    setExampleKo('');
    setExampleMn('');
    setUsageNote('');
    onClose();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg('');
    setStatusMsg('');
    setProgressText('Файлыг уншиж байна...');
    setSaving(true);

    try {
      const rawText = await file.text();
      let parsedItems: NewWordInput[] = [];

      if (file.name.toLowerCase().endsWith('.json')) {
        const jsonData = JSON.parse(rawText);
        if (!Array.isArray(jsonData)) {
          throw new Error('JSON файл нь массив ([...]) бүтэцтэй байх ёстой.');
        }

        parsedItems = jsonData
          .filter((item) => item && item.korean && item.mongolian)
          .map((item) => ({
            korean: String(item.korean).trim(),
            pronunciation: String(item.pronunciation || item.korean).trim(),
            partOfSpeech: normalizePos(item.partOfSpeech || item.part_of_speech),
            category: String(item.category || 'Топ 5000 үг').trim(),
            mongolian: String(item.mongolian).trim(),
            exampleKo: String(item.exampleKo || item.example_ko || '').trim(),
            exampleMn: String(item.exampleMn || item.example_mn || '').trim(),
            usageNote: String(item.usageNote || item.usage_note || '').trim(),
          }));
      } else if (file.name.toLowerCase().endsWith('.csv')) {
        const lines = rawText
          .replace(/^\uFEFF/, '')
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);

        const startIdx = lines[0]?.toLowerCase().startsWith('korean') ? 1 : 0;

        for (let i = startIdx; i < lines.length; i++) {
          const cols = parseCsvLine(lines[i]);
          if (cols.length >= 2 && cols[0] && (cols[3] || cols[1])) {
            parsedItems.push({
              korean: cols[0],
              pronunciation: cols[1] || cols[0],
              partOfSpeech: normalizePos(cols[2]),
              mongolian: cols[3] || cols[1],
              exampleKo: cols[4] || '',
              exampleMn: cols[5] || '',
              usageNote: cols[6] || '',
              category: cols[7] || 'Топ 5000 үг',
            });
          }
        }
      } else {
        throw new Error('Зөвхөн .json эсвэл .csv өргөтгөлтэй файл оруулна уу.');
      }

      if (parsedItems.length === 0) {
        throw new Error('Файл дотроос хүчинтэй үг олдсонгүй.');
      }

      // Insert into Supabase in safe chunks of 500 rows
      const CHUNK_SIZE = 500;
      let totalInserted = 0;

      for (let i = 0; i < parsedItems.length; i += CHUNK_SIZE) {
        const chunk = parsedItems.slice(i, i + CHUNK_SIZE);
        setProgressText(
          `Үүлэн сан руу оруулж байна: ${Math.min(i + chunk.length, parsedItems.length)} / ${parsedItems.length} үг...`
        );
        const added = await addBulkWords(chunk);
        totalInserted += added;
      }

      setProgressText('');
      setStatusMsg(`Амжилттай! Нийт ${totalInserted} үг таны өгөгдлийн санд орлоо.`);
    } catch (err) {
      setProgressText('');
      setErrorMsg(err instanceof Error ? err.message : 'Файл уншихад алдаа гарлаа.');
    } finally {
      setSaving(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-3xl border border-slate-700 bg-[#111724] p-7 shadow-2xl space-y-5 my-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <PlusCircle className="w-5 h-5 text-sky-400" />
            <h2 className="text-xl font-bold text-white">Үгийн санд шинэ үг нэмэх</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#0b0f17] border border-slate-800">
          <button
            type="button"
            onClick={() => setTab('file')}
            className={`py-2.5 rounded-lg text-sm font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === 'file' ? 'bg-sky-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            JSON / CSV файл оруулах
          </button>
          <button
            type="button"
            onClick={() => setTab('single')}
            className={`py-2.5 rounded-lg text-sm font-bold transition cursor-pointer ${
              tab === 'single' ? 'bg-sky-500 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            Нэг үг гараар нэмэх
          </button>
        </div>

        {tab === 'file' ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#0b0f17] border border-slate-800 text-xs text-slate-300 space-y-2">
              <p className="font-bold text-sky-300 text-sm">
                5,000 хүртэлх үгийг нэг дор файлаар оруулах:
              </p>
              <p>
                • <strong>JSON формат:</strong>{' '}
                <code className="text-slate-200">
                  {'[{"korean":"사람","pronunciation":"са-рам","partOfSpeech":"Нэр үг","mongolian":"Хүн","exampleKo":"...","exampleMn":"..."}]'}
                </code>
              </p>
              <p>
                • <strong>CSV формат:</strong>{' '}
                <code className="text-slate-200">
                  korean,pronunciation,partOfSpeech,mongolian,exampleKo,exampleMn,usageNote
                </code>
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.csv"
              onChange={handleFileUpload}
              disabled={saving}
              className="hidden"
            />

            <button
              type="button"
              disabled={saving}
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-10 px-4 rounded-2xl border-2 border-dashed border-slate-700 hover:border-sky-400 bg-[#0b0f17]/70 hover:bg-sky-500/5 transition flex flex-col items-center justify-center gap-3 cursor-pointer disabled:opacity-50"
            >
              <div className="w-12 h-12 rounded-2xl bg-sky-500/15 text-sky-400 flex items-center justify-center">
                <Upload className="w-6 h-6" />
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-white">
                  {saving ? progressText : 'Энд дарж .JSON эсвэл .CSV файлаа сонгоно уу'}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  5,000 үгийг автоматаар 500, 500-аар багцалж үүлэн санд хадгална
                </p>
              </div>
            </button>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {statusMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl border border-slate-700 text-sm font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                Хаах
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSingleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-slate-300 mb-1">Солонгос үг *</label>
                <input
                  type="text"
                  required
                  value={korean}
                  onChange={(e) => setKorean(e.target.value)}
                  placeholder="Жишээ: 성취감"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0f17] border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-sm text-slate-300 mb-1">Дуудлага (Кирилл)</label>
                <input
                  type="text"
                  value={pronunciation}
                  onChange={(e) => setPronunciation(e.target.value)}
                  placeholder="Жишээ: сон-чүи-гам"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0f17] border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-sm text-slate-300 mb-1">Үгсийн аймаг</label>
                <select
                  value={partOfSpeech}
                  onChange={(e) => setPartOfSpeech(e.target.value as PartOfSpeech)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#0b0f17] border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-400"
                >
                  {POS_OPTIONS.map((pos) => (
                    <option key={pos} value={pos}>
                      {pos}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-sm text-slate-300 mb-1">Монгол орчуулга *</label>
                <input
                  type="text"
                  required
                  value={mongolian}
                  onChange={(e) => setMongolian(e.target.value)}
                  placeholder="Амжилт гаргасны мэдрэмж"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0f17] border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-1">Солонгос жишээ өгүүлбэр</label>
              <input
                type="text"
                value={exampleKo}
                onChange={(e) => setExampleKo(e.target.value)}
                placeholder="목표를 달성했을 때 큰 성취감을 느껴요."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0f17] border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-400"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-1">Жишээ өгүүлбэрийн орчуулга</label>
              <input
                type="text"
                value={exampleMn}
                onChange={(e) => setExampleMn(e.target.value)}
                placeholder="Зорилгодоо хүрэх үед их урам зориг мэдэрдэг."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0f17] border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-400"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-1">Хэрэглээний зөвлөмж</label>
              <textarea
                rows={2}
                value={usageNote}
                onChange={(e) => setUsageNote(e.target.value)}
                placeholder="Ямар нөхцөлд яаж хэрэглэх тайлбар..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0b0f17] border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-400"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-700 text-sm font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                Цуцлах
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-sm font-bold cursor-pointer"
              >
                {saving ? 'Хадгалж байна...' : 'Сан руу хадгалах'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}