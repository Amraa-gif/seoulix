import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Noto_Sans_KR, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/context/AppContext';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  weight: ['400', '500', '600', '700', '800'],
});

const notoKr = Noto_Sans_KR({
  subsets: ['latin'],
  variable: '--font-noto-kr',
  weight: ['400', '500', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  weight: ['500', '700'],
});

export const metadata: Metadata = {
  title: 'SEOULIX — Ухаалаг Давталтын Солонгос Хэлний Систем',
  description: 'Эббингаузын марталтын муруй дээр суурилсан солонгос үг цээжлэх, урт хугацааны ой тогтоолтын платформ.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="mn"
      suppressHydrationWarning
      className={`${jakarta.variable} ${notoKr.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#0b0f17] text-slate-100 antialiased selection:bg-sky-500/30 selection:text-sky-200"
      >
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}