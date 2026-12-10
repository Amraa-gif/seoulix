'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Navbar } from '@/components/Navbar';
import { GoalModal } from '@/components/GoalModal';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isReady, user } = useApp();

  useEffect(() => {
    if (isReady && !user) {
      router.replace('/login');
    }
  }, [isReady, user, router]);

  if (!isReady || !user) {
    return (
      <div className="min-h-screen bg-[#06080d] flex items-center justify-center text-sm text-slate-400">
        Ачаалж байна...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian-grid flex flex-col">
      <Navbar />
      <GoalModal />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">{children}</main>
    </div>
  );
}