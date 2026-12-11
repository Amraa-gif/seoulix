'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  BookOpen,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Layers,
  RotateCw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { StudyOrderMode, useApp } from '@/context/AppContext';
import { ReviewRating, VocabWord } from '@/types';
import { addDaysIso, SRS_STAGES } from '@/lib/srs';

type StudyMode = 'learn' | 'review';

const ORDER_OPTIONS: { id: StudyOrderMode; label: string }[] = [
  { id: 'smart', label: 'Ухаалаг (Суурь → Ахисан)' },
  { id: 'easiest', label: 'Хялбар / Богино үгээс' },
  { id: 'oldest', label: 'Багц 1 → 68 дарааллаар' },
  { id: 'newest', label: 'Сүүлд нэмснээс' },
];

function formatShortFutureDate(daysFromNow: number): string {
  const target = new Date(addDaysIso(new Date(), daysFromNow));
  return `${target.getMonth() + 1}/${target.getDate()}`;
}

export default function StudyPage() {
  const {
    user,
    studyOrder,
    setStudyOrder,
    dueWords,
    newWordsToday,
    learnedTodayWords,
    todayLearnedNew,
    progressMap,
    completeWordLesson,
    submitReview,
  } = useApp();

  const [mode, setMode] = useState<StudyMode>('learn');
  const [lessonIndex, setLessonIndex] = useState(0);
  const [showAllTodayList, setShowAllTodayList] = useState(false);

  // Scheduled Ebbinghaus review states
  const [flipped, setFlipped] = useState(false);
  const [reviewCompletedCount, setReviewCompletedCount] = useState(0);

  // Finite self-test queue for today's learned words (does NOT alter tomorrow's Ebbinghaus schedule)
  const [practiceTodayMode, setPracticeTodayMode] = useState(false);
  const [practiceQueue, setPracticeQueue] = useState<VocabWord[]>([]);
  const [practiceTotal, setPracticeTotal] = useState(0);

  useEffect(() => {
    if (newWordsToday.length === 0 && dueWords.length > 0 && !practiceTodayMode) {
      setMode('review');
    }
  }, [newWordsToday.length, dueWords.length, practiceTodayMode]);

  const startTodaySelfCheck = () => {
    setPracticeQueue([...learnedTodayWords]);
    setPracticeTotal(learnedTodayWords.length);
    setPracticeTodayMode(true);
    setReviewCompletedCount(0);
    setFlipped(false);
    setMode('review');
  };

  const speakKorean = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ko-KR';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  // Mode 1: Guided Lesson variables
  const safeLessonIdx = Math.min(lessonIndex, Math.max(0, newWordsToday.length - 1));
  const activeLessonWord = newWordsToday[safeLessonIdx];

  const handleLearnCurrentAndNext = () => {
    if (!activeLessonWord) return;
    completeWordLesson(activeLessonWord.id);
    if (safeLessonIdx >= newWordsToday.length - 1) {
      setLessonIndex(0);
    }
  };

  // Mode 2: Flashcard active card
  const activeReviewWord = practiceTodayMode ? practiceQueue[0] : dueWords[0];
  const remainingInReview = practiceTodayMode ? practiceQueue.length : dueWords.length;

  const handleFlashcardRate = (rating: ReviewRating) => {
    if (!activeReviewWord) return;

    if (practiceTodayMode) {
      if (rating === 'again') {
        setPracticeQueue((prev) => [...prev.slice(1), prev[0]]);
      } else {
        setPracticeQueue((prev) => prev.slice(1));
        setReviewCompletedCount((c) => c + 1);
      }
      setFlipped(false);
      return;
    }

    submitReview(activeReviewWord.id, rating);
    setFlipped(false);
    setReviewCompletedCount((c) => c + 1);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (mode !== 'review' || !activeReviewWord) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((prev) => !prev);
      } else if (flipped) {
        if (e.key === '1') handleFlashcardRate('again');
        if (e.key === '2') handleFlashcardRate('hard');
        if (e.key === '3') handleFlashcardRate('good');
        if (e.key === '4') handleFlashcardRate('easy');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const activeWordProgress = activeReviewWord ? progressMap[activeReviewWord.id] : undefined;
  const currentStage = activeWordProgress?.stage ?? 1;
  const hardStage = Math.max(1, currentStage);
  const goodStage = Math.min(6, currentStage + 1);
  const easyStage = Math.min(6, currentStage + 2);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Bar & Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Хянах самбар руу буцах
        </Link>

        <div className="inline-flex p-1.5 rounded-2xl border border-slate-800 bg-[#111724]">
          <button
            type="button"
            onClick={() => {
              setMode('learn');
              setPracticeTodayMode(false);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
              mode === 'learn'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            1. Шинэ үг заах хичээл ({newWordsToday.length})
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('review');
              setPracticeTodayMode(false);
              setFlipped(false);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
              mode === 'review'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            2. Flashcard давталт ({dueWords.length})
          </button>
        </div>
      </div>

      {/* =========================================================
          MODE 1: GUIDED LESSON MODE (TEACHING NEW WORDS CLEARLY)
      ========================================================= */}
      {mode === 'learn' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-[#111724] p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-lg font-bold text-white">
                  Өнөөдрийн шинэ үгийн хичээл ({todayLearnedNew} / {user?.dailyGoal} үг сурсан)
                </h1>
                <p className="text-sm text-slate-300 mt-0.5">
                  Үг бүрийн утга, дуудлага, хэрэглээг сайн ойлгоод доорх товчийг дарна уу.
                </p>
              </div>

              {newWordsToday.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowAllTodayList((v) => !v)}
                  className="px-4 py-2 rounded-xl border border-slate-700 bg-[#0b0f17] hover:bg-slate-800 text-sm font-semibold text-sky-300 shrink-0 cursor-pointer"
                >
                  {showAllTodayList
                    ? 'Нэг нэгээр заах горим'
                    : `Бүх ${newWordsToday.length} үгийг жагсаалтаар харах`}
                </button>
              )}
            </div>

            {/* Study Curriculum Order Selector */}
            <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 mr-1">
                <ArrowUpDown className="w-3.5 h-3.5 text-sky-400" />
                Заах дараалал:
              </span>
              {ORDER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setStudyOrder(opt.id);
                    setLessonIndex(0);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    studyOrder === opt.id
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                      : 'bg-[#0b0f17] text-slate-400 border border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {newWordsToday.length === 0 ? (
            <div className="rounded-3xl border border-emerald-500/30 bg-[#111724] p-10 text-center space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h2 className="text-2xl font-extrabold text-white">
                Өнөөдрийн {user?.dailyGoal} шинэ үгийн хичээл дууслаа!
              </h2>
              <p className="text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
                Эдгээр үгс Эббингаузын хуваарийн дагуу <strong className="text-white">маргааш</strong>{' '}
                таны <strong>2. Flashcard давталт</strong> хэсэгт автоматаар гарч ирнэ. Хэрэв яг одоо
                өөрийгөө 1 удаа шалгаж үзмээр байвал доорх товчийг дарна уу.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                {learnedTodayWords.length > 0 && (
                  <button
                    type="button"
                    onClick={startTodaySelfCheck}
                    className="px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition cursor-pointer"
                  >
                    Өнөөдөр сурсан {learnedTodayWords.length} үгээр өөрийгөө шалгах
                  </button>
                )}
                <Link
                  href="/dashboard"
                  className="px-6 py-3.5 rounded-xl border border-slate-700 bg-[#0b0f17] hover:bg-slate-800 text-white font-semibold text-sm transition"
                >
                  Хянах самбар руу буцах
                </Link>
              </div>
            </div>
          ) : showAllTodayList ? (
            <div className="space-y-4">
              {newWordsToday.map((word, idx) => (
                <div
                  key={word.id}
                  className="rounded-2xl border border-slate-800 bg-[#111724] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300">
                        #{idx + 1}
                      </span>
                      <span className="text-2xl font-extrabold text-white">{word.korean}</span>
                      <span className="text-base font-mono text-sky-300">[{word.pronunciation}]</span>
                      <button
                        type="button"
                        onClick={() => speakKorean(word.korean)}
                        className="p-2 rounded-xl bg-sky-500/15 text-sky-300 hover:bg-sky-500/25 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-lg font-bold text-emerald-300">{word.mongolian}</p>
                    <p className="text-base text-slate-200">{word.exampleKo}</p>
                    <p className="text-sm text-slate-400">{word.exampleMn}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => completeWordLesson(word.id)}
                    className="px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm shrink-0 cursor-pointer"
                  >
                    Сурсан гэж тэмдэглэх
                  </button>
                </div>
              ))}
            </div>
          ) : (
            activeLessonWord && (
              <div className="rounded-3xl border border-slate-700 bg-[#111724] p-7 sm:p-10 shadow-2xl space-y-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-5">
                  <div className="flex items-center gap-2.5">
                    <span className="px-3 py-1 rounded-xl bg-sky-500/15 border border-sky-400/25 text-sky-300 text-sm font-bold">
                      {activeLessonWord.partOfSpeech}
                    </span>
                    <span className="px-3 py-1 rounded-xl bg-slate-800 text-slate-300 text-sm">
                      {activeLessonWord.category}
                    </span>
                  </div>
                  <span className="text-sm font-mono text-slate-300">
                    Үлдсэн шинэ үг: <strong className="text-white">{newWordsToday.length}</strong>
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
                      {activeLessonWord.korean}
                    </h2>
                    <p className="text-lg font-mono text-sky-300 mt-2">
                      Дуудлага: [{activeLessonWord.pronunciation}]
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => speakKorean(activeLessonWord.korean)}
                    className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-2xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-400/30 text-sky-300 text-base font-bold transition self-start cursor-pointer"
                  >
                    <Volume2 className="w-5 h-5" />
                    Үгийн дуудлага сонсох
                  </button>
                </div>

                <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-5 space-y-1">
                  <span className="text-xs uppercase tracking-wider font-bold text-emerald-300">
                    Монгол утга
                  </span>
                  <p className="text-xl sm:text-2xl font-bold text-white">
                    {activeLessonWord.mongolian}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-800 bg-[#0b0f17] p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-sky-400" />
                      Жишээ өгүүлбэр
                    </span>
                    <button
                      type="button"
                      onClick={() => speakKorean(activeLessonWord.exampleKo)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-bold cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      Өгүүлбэр сонсох
                    </button>
                  </div>
                  <p className="text-lg sm:text-xl font-semibold text-white leading-relaxed">
                    {activeLessonWord.exampleKo}
                  </p>
                  <p className="text-base text-slate-300">{activeLessonWord.exampleMn}</p>
                </div>

                <div className="rounded-2xl border border-sky-500/20 bg-sky-500/10 p-5 flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-sky-400 shrink-0 mt-1" />
                  <div>
                    <p className="text-sm font-bold text-sky-200">Хэрхэн ашиглах вэ?</p>
                    <p className="text-base text-slate-200 mt-1 leading-relaxed">
                      {activeLessonWord.usageNote}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      disabled={safeLessonIdx === 0}
                      onClick={() => setLessonIndex((i) => Math.max(0, i - 1))}
                      className="px-4 py-3.5 rounded-xl border border-slate-700 bg-[#0b0f17] disabled:opacity-40 text-sm font-semibold text-slate-200 cursor-pointer"
                    >
                      Өмнөх
                    </button>
                    <button
                      type="button"
                      disabled={safeLessonIdx >= newWordsToday.length - 1}
                      onClick={() =>
                        setLessonIndex((i) => Math.min(newWordsToday.length - 1, i + 1))
                      }
                      className="px-4 py-3.5 rounded-xl border border-slate-700 bg-[#0b0f17] disabled:opacity-40 text-sm font-semibold text-slate-200 cursor-pointer"
                    >
                      Алгасах
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleLearnCurrentAndNext}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-extrabold text-base transition shadow-lg shadow-sky-500/20 cursor-pointer"
                  >
                    Ойлголоо — Маргаашийн давталтад оруулах
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      )}

      {/* =========================================================
          MODE 2: FLASHCARD REVIEW ARENA (ACTIVE RECALL)
      ========================================================= */}
      {mode === 'review' && (
        <div className="max-w-2xl mx-auto space-y-6">
          {!activeReviewWord ? (
            <div className="rounded-3xl border border-slate-800 bg-[#111724] p-10 text-center space-y-5">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h2 className="text-2xl font-extrabold text-white">
                {practiceTodayMode
                  ? `Өнөөдрийн ${practiceTotal} үгийн шалгалт бүрэн дууслаа!`
                  : 'Өнөөдөр давтах ээлжтэй бүх үг дууслаа!'}
              </h2>
              <p className="text-base text-slate-300 leading-relaxed">
                {practiceTodayMode ? (
                  <>
                    Та өнөөдөр сурсан бүх үгээ амжилттай шалгаж дууслаа. Маргааш Эббингаузын 1 дэх
                    өдрийн жинхэнэ давталт орж ирнэ.
                  </>
                ) : (
                  <>
                    Энэ удаад <span className="text-white font-bold">{reviewCompletedCount}</span>{' '}
                    карт амжилттай давтлаа. Үг бүр таны өгсөн үнэлгээний дагуу дараагийн хугацаандаа
                    буцаж гарч ирнэ.
                  </>
                )}
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                {learnedTodayWords.length > 0 && !practiceTodayMode && (
                  <button
                    type="button"
                    onClick={startTodaySelfCheck}
                    className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm cursor-pointer"
                  >
                    Өнөөдөр сурсан {learnedTodayWords.length} үгээр өөрийгөө шалгах
                  </button>
                )}
                <Link
                  href="/dashboard"
                  className="px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm"
                >
                  Хянах самбар руу буцах
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Review Session Context Banner */}
              <div className="rounded-2xl border border-slate-800 bg-[#111724] px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                <div className="flex items-center gap-2 text-slate-200 font-semibold">
                  <Calendar className="w-4 h-4 text-amber-400" />
                  {practiceTodayMode ? (
                    <span>Өнөөдөр сурсан үгсийн өөрийгөө шалгах горим</span>
                  ) : (
                    <span>
                      Сурсан огноо: <strong className="font-mono text-white">{activeWordProgress?.learnedDate}</strong>{' '}
                      • Одоогийн шат: <strong className="text-sky-300">{SRS_STAGES[currentStage]?.label}</strong>
                    </span>
                  )}
                </div>

                <span className="px-3 py-1 rounded-xl bg-amber-500/15 text-amber-300 font-mono font-bold">
                  Үлдсэн: {remainingInReview}
                </span>
              </div>

              {/* 3D Flip Card */}
              <div
                onClick={() => setFlipped((prev) => !prev)}
                className="perspective-1200 cursor-pointer select-none"
              >
                <div
                  className={`relative w-full min-h-[400px] transition-transform duration-500 transform-style-3d ${
                    flipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* FRONT */}
                  <div className="absolute inset-0 backface-hidden rounded-3xl border border-slate-700 bg-[#111724] p-8 flex flex-col justify-between shadow-2xl">
                    <div className="flex items-center justify-between">
                      <span className="px-3.5 py-1.5 rounded-xl bg-slate-800 text-sm font-semibold text-slate-200">
                        {activeReviewWord.partOfSpeech}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakKorean(activeReviewWord.korean);
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 text-sm font-bold cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                        Сонсох
                      </button>
                    </div>

                    <div className="text-center space-y-3 my-auto">
                      <h2 className="text-5xl sm:text-6xl font-extrabold text-white">
                        {activeReviewWord.korean}
                      </h2>
                      <p className="text-base font-mono text-sky-300">
                        [{activeReviewWord.pronunciation}]
                      </p>
                    </div>

                    <div className="flex items-center justify-center gap-2 text-sm text-slate-400">
                      <RotateCw className="w-4 h-4" />
                      <span>Утгыг санаад карт дээр дарж шалгана уу (Space)</span>
                    </div>
                  </div>

                  {/* BACK */}
                  <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl border border-sky-400/40 bg-[#111928] p-8 flex flex-col justify-between shadow-2xl">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                      <div>
                        <span className="text-2xl font-extrabold text-white">
                          {activeReviewWord.korean}
                        </span>
                        <span className="ml-3 text-sm font-mono text-sky-300">
                          [{activeReviewWord.pronunciation}]
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakKorean(activeReviewWord.exampleKo);
                        }}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4 text-sky-400" />
                        Өгүүлбэр
                      </button>
                    </div>

                    <div className="space-y-4 my-auto py-3">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-slate-400 font-bold">
                          Монгол утга
                        </p>
                        <p className="text-xl sm:text-2xl font-bold text-emerald-300 mt-1">
                          {activeReviewWord.mongolian}
                        </p>
                      </div>

                      <div className="p-4 rounded-2xl bg-[#0b0f17] border border-slate-800 space-y-1.5">
                        <p className="text-base font-medium text-white">{activeReviewWord.exampleKo}</p>
                        <p className="text-sm text-slate-300">{activeReviewWord.exampleMn}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rating Buttons */}
              {flipped ? (
                practiceTodayMode ? (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleFlashcardRate('again')}
                      className="p-4 rounded-2xl border border-rose-500/40 bg-rose-500/15 hover:bg-rose-500/25 text-left transition cursor-pointer"
                    >
                      <div className="text-base font-bold text-rose-300">1. Мартчихсан</div>
                      <div className="text-xs text-slate-300 mt-1">
                        Энэ шалгалтын төгсгөлд дахин асууна
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleFlashcardRate('good')}
                      className="p-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-left transition cursor-pointer"
                    >
                      <div className="text-base font-bold text-emerald-300">3. Саналаа</div>
                      <div className="text-xs text-slate-300 mt-1">
                        Дараагийн үг рүү шилжих
                      </div>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <button
                      type="button"
                      onClick={() => handleFlashcardRate('again')}
                      className="p-3.5 rounded-2xl border border-rose-500/40 bg-rose-500/15 hover:bg-rose-500/25 text-left transition cursor-pointer"
                    >
                      <div className="text-sm font-bold text-rose-300">1. Мартсан</div>
                      <div className="text-xs text-slate-300 font-mono mt-1">
                        Маргааш ({formatShortFutureDate(1)})
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleFlashcardRate('hard')}
                      className="p-3.5 rounded-2xl border border-amber-500/40 bg-amber-500/15 hover:bg-amber-500/25 text-left transition cursor-pointer"
                    >
                      <div className="text-sm font-bold text-amber-300">2. Эргэлзсэн</div>
                      <div className="text-xs text-slate-300 font-mono mt-1">
                        {SRS_STAGES[hardStage]?.label} ({formatShortFutureDate(SRS_STAGES[hardStage]?.intervalDays ?? 1)})
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleFlashcardRate('good')}
                      className="p-3.5 rounded-2xl border border-sky-500/40 bg-sky-500/15 hover:bg-sky-500/25 text-left transition cursor-pointer"
                    >
                      <div className="text-sm font-bold text-sky-300">3. Саналаа</div>
                      <div className="text-xs text-slate-300 font-mono mt-1">
                        {SRS_STAGES[goodStage]?.label} ({formatShortFutureDate(SRS_STAGES[goodStage]?.intervalDays ?? 3)})
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleFlashcardRate('easy')}
                      className="p-3.5 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-left transition cursor-pointer"
                    >
                      <div className="text-sm font-bold text-emerald-300">4. Төгс мэднэ</div>
                      <div className="text-xs text-slate-300 font-mono mt-1">
                        {SRS_STAGES[easyStage]?.label} ({formatShortFutureDate(SRS_STAGES[easyStage]?.intervalDays ?? 7)})
                      </div>
                    </button>
                  </div>
                )
              ) : (
                <button
                  type="button"
                  onClick={() => setFlipped(true)}
                  className="w-full py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-base font-bold text-white transition cursor-pointer"
                >
                  Хариултыг харах
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}