'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, BookOpen, GraduationCap, LayoutDashboard, LogOut, Target } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { StreakBadge } from './StreakBadge';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Хянах самбар', icon: LayoutDashboard },
  { href: '/study', label: 'Хичээл & Давталт', icon: GraduationCap },
  { href: '/vocabulary', label: 'Үгийн сан', icon: BookOpen },
  { href: '/analytics', label: 'Аналитик', icon: BarChart3 },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, logout, setShowGoalModal, dueWords, newWordsToday } = useApp();

  const totalQueue = dueWords.length + newWordsToday.length;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-[#0b0f17]/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-cyan-300 flex items-center justify-center text-slate-950 font-extrabold text-base">
              서
            </div>
            <span className="font-extrabold tracking-tight text-lg text-white hidden sm:inline">
              SEOULIX
            </span>
          </Link>

          <nav className="flex items-center gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                    active
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden md:inline">{item.label}</span>
                  {item.href === '/study' && totalQueue > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-sky-400 text-slate-950 font-mono text-xs font-bold">
                      {totalQueue}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowGoalModal(true)}
            title="Өдөрт цээжлэх үгийн тоог өөрчлөх"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 text-sm font-semibold text-slate-100 transition cursor-pointer"
          >
            <Target className="w-4 h-4 text-sky-400" />
            <span className="font-mono">{user?.dailyGoal ?? 30} үг/өдөр</span>
          </button>

          <StreakBadge />

          <button
            type="button"
            onClick={() => logout()}
            title="Гарах"
            className="p-2.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-rose-500/15 hover:border-rose-500/40 text-slate-300 hover:text-rose-300 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}