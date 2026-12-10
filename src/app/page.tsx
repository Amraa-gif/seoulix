'use client';

import Link from 'next/link';
import { ArrowRight, Brain, Flame, Layers, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { SRS_STAGES } from '@/lib/srs';

export default function LandingPage() {
  const { user } = useApp();

  return (
    <div className="min-h-screen bg-obsidian-grid flex flex-col justify-between">
      {/* Top Bar */}
      <header className="border-b border-white/[0.07] bg-[#06080d]/80 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sky-500 to-cyan-300 flex items-center justify-center text-slate-950 font-extrabold text-sm shadow-lg shadow-sky-500/25">
              서
            </div>
            <span className="font-bold tracking-tight text-lg text-white">SEOULIX</span>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition"
              >
                Хянах самбар руу орох
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-slate-950 hover:bg-slate-200 font-semibold text-sm transition"
              >
                Gmail-ээр нэвтрэх
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-6xl mx-auto px-6 py-20 md:py-28">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-7">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-sky-400/25 bg-sky-400/10 text-sky-300 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              Эббингаузын марталтын муруй + Ухаалаг давталт
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12]">
              Солонгос үгийг <br />
              <span className="bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
                мартагдах мөчид нь
              </span>{' '}
              давтаж эзэмш.
            </h1>

            <p className="text-slate-400 text-base sm:text-lg leading-relaxed max-w-xl">
              Нэг өдөр олон үг цээжлээд маргааш нь мартах биш — таны тархи үгийг мартаж эхлэх яг тэр
              мөчид систем автоматаар сануулж, урт хугацааны санах ойд бат бөх суулгана.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href={user ? '/dashboard' : '/login'}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition shadow-lg shadow-sky-500/25"
              >
                {user ? 'Суралцаж эхлэх' : 'Gmail хаягаар эхлэх'}
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] text-slate-200 font-medium text-sm transition"
              >
                Бүртгүүлэх / Нэвтрэх
              </Link>
            </div>
          </div>

          {/* Right: Interactive Visual Curve Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-[#0c101a]/90 backdrop-blur-xl p-6 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-slate-400 font-mono">
                    SPACED REPETITION ENGINE
                  </p>
                  <h2 className="text-lg font-bold text-white mt-0.5">Давталтын 6 шатлал</h2>
                </div>
                <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/25 flex items-center justify-center text-sky-400">
                  <Brain className="w-5 h-5" />
                </div>
              </div>

              <div className="space-y-2.5">
                {SRS_STAGES.slice(1).map((item, idx) => (
                  <div
                    key={item.stage}
                    className="flex items-center justify-between p-3 rounded-xl border border-white/[0.06] bg-white/[0.02]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-md bg-sky-500/15 text-sky-300 font-mono text-xs font-bold flex items-center justify-center">
                        {item.stage}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-slate-100">{item.label} дараа</p>
                        <p className="text-xs text-slate-400">{item.description}</p>
                      </div>
                    </div>
                    <div className="w-20 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 rounded-full"
                        style={{ width: `${Math.min(100, (idx + 1) * 17)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 3 Core Pillars */}
        <div className="grid md:grid-cols-3 gap-5 mt-20">
          <div className="rounded-2xl border border-white/[0.08] bg-[#0b0f18]/80 p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/20 flex items-center justify-center text-amber-400">
              <Flame className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Ухаалаг Streak ба Мөсөн бамбай</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Завгүй үед 1-2 өдөр өнжсөн ч таны цуврал шууд устахгүй — мөсөн бамбай автоматаар хөлдөөж
              хамгаална. Харин 7 хоног тасарвал шинээр эхэлнэ.
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#0b0f18]/80 p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/20 flex items-center justify-center text-sky-400">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Өөрийн үгийн сангаа шууд удирд</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Өдөрт цээжлэх үгийн тоогоо хүссэн үедээ тохируулж, шинэ үг, жишээ өгүүлбэр, хэрэглээний
              тайлбарыг сайтаасаа шууд нэмэх боломжтой.
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#0b0f18]/80 p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/20 flex items-center justify-center text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Нарийн явцын аналитик</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Хэдэн үг урт хугацааны ой санамжид орсон, өдөр тутмын нарийвчлал болон 30 хоногийн
              тууштай байдлаа графикаар хяна.
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-white/[0.06] py-6 px-6 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
        <ShieldCheck className="w-4 h-4 text-sky-400" />
        <span>Хэрэглэгч бүрийн суралцах явц өөрийн бүртгэл дээр тусдаа хадгалагдана.</span>
      </footer>
    </div>
  );
}