'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff, KeyRound, Mail, User, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { createClient } from '@/lib/supabase/client';

type AuthMode = 'login' | 'register' | 'forgot';

export default function LoginPage() {
  const router = useRouter();
  const { user } = useApp();

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlError = params.get('error_description') || params.get('error');
    if (urlError) {
      setErrorMsg(decodeURIComponent(urlError));
    }
  }, []);

  useEffect(() => {
    if (user) {
      router.replace('/dashboard');
    }
  }, [user, router]);

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        setErrorMsg(`Google нэвтрэлтийн алдаа: ${error.message}`);
        setLoading(false);
        return;
      }

      if (data?.url) {
        window.location.assign(data.url);
      } else {
        setErrorMsg('Google нэвтрэх холбоос үүссэнгүй. Supabase дээр Google Provider асаалттай эсэхийг шалгана уу.');
        setLoading(false);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Тодорхойгүй алдаа гарлаа.';
      setErrorMsg(msg);
      setLoading(false);
    }
  };

  const handleStandardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);

    try {
      const supabase = createClient();

      if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
        });
        setLoading(false);
        if (error) {
          setErrorMsg(error.message);
        } else {
          setInfoMsg('Нууц үг сэргээх холбоосыг таны имэйл рүү илгээлээ. Имэйлээ шалгана уу.');
        }
        return;
      }

      if (password.length < 6) {
        setLoading(false);
        setErrorMsg('Нууц үг хамгийн багадаа 6 тэмдэгт байх ёстой.');
        return;
      }

      if (mode === 'register') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: name.trim() || email.split('@')[0] },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        setLoading(false);
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        if (data.session) {
          router.push('/dashboard');
        } else {
          setInfoMsg('Бүртгэл үүслээ! Таны имэйл рүү баталгаажуулах холбоос илгээсэн тул имэйлээ орж баталгаажуулна уу.');
        }
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      setLoading(false);
      if (error) {
        setErrorMsg('Имэйл эсвэл нууц үг буруу, эсвэл имэйлээ баталгаажуулаагүй байна.');
        return;
      }
      router.push('/dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Алдаа гарлаа.';
      setErrorMsg(msg);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian-grid flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Нүүр хуудас руу буцах
        </Link>

        <div className="rounded-3xl border border-slate-800 bg-[#111724] p-7 sm:p-8 shadow-2xl space-y-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-cyan-300 flex items-center justify-center text-slate-950 font-extrabold text-base">
                서
              </div>
              <span className="font-extrabold text-white text-xl">SEOULIX</span>
            </div>
            <h1 className="text-2xl font-bold text-white pt-2">
              {mode === 'login' && 'Өөрийн бүртгэлээр нэвтрэх'}
              {mode === 'register' && 'Шинэ бүртгэл үүсгэх'}
              {mode === 'forgot' && 'Нууц үг сэргээх'}
            </h1>
            <p className="text-sm text-slate-300">
              Таны цээжилсэн үг, давталтын хуваарь болон streak үүлэн санд хадгалагдана.
            </p>
          </div>

          {mode !== 'forgot' && (
            <div className="space-y-3">
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleLogin}
                className="w-full py-3.5 px-4 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-60 text-slate-900 font-bold text-sm flex items-center justify-center gap-3 transition shadow-md cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.5 12.3c0-.8-.1-1.7-.2-2.5H12v4.8h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.3 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.6 7.4C.6 9.4 0 11.6 0 14s.6 4.6 1.6 6.6l3.7-2.8z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 21.4 7.4 24 12 24z"
                  />
                </svg>
                {loading ? 'Холбогдож байна...' : 'Gmail хаягаар шууд нэвтрэх'}
              </button>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-slate-800" />
                <span className="flex-shrink mx-3 text-xs uppercase tracking-wider text-slate-400">
                  Эсвэл имэйлээр
                </span>
                <div className="flex-grow border-t border-slate-800" />
              </div>
            </div>
          )}

          <form onSubmit={handleStandardSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-1.5">Таны нэр</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Жишээ: Амараа"
                    className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-[#0b0f17] border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-400"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1.5">Имэйл хаяг</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@gmail.com"
                  className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-[#0b0f17] border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-400"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-medium text-slate-200">Нууц үг</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setErrorMsg('');
                        setInfoMsg('');
                      }}
                      className="text-xs text-sky-400 hover:text-sky-300 cursor-pointer"
                    >
                      Нууц үгээ мартсан уу?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#0b0f17] border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Нууц үг нуух' : 'Нууц үг харах'}
                    className="absolute right-3 top-2.5 p-1 rounded-md text-slate-400 hover:text-white transition cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {errorMsg && (
              <p className="text-xs text-rose-300 bg-rose-500/15 border border-rose-500/30 rounded-xl px-3.5 py-2.5">
                {errorMsg}
              </p>
            )}

            {infoMsg && (
              <div className="text-xs text-emerald-200 bg-emerald-500/15 border border-emerald-500/30 rounded-xl p-3.5 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{infoMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-bold text-sm transition shadow-lg shadow-sky-500/20 cursor-pointer"
            >
              {loading
                ? 'Түр хүлээнэ үү...'
                : mode === 'login'
                ? 'Нэвтрэх'
                : mode === 'register'
                ? 'Бүртгүүлэх'
                : 'Сэргээх холбоос илгээх'}
            </button>
          </form>

          <div className="pt-3 border-t border-slate-800 text-center text-sm text-slate-300">
            {mode === 'login' && (
              <>
                Бүртгэлгүй юу?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMsg('');
                    setInfoMsg('');
                  }}
                  className="text-sky-400 hover:text-sky-300 font-bold cursor-pointer"
                >
                  Шинээр бүртгүүлэх
                </button>
              </>
            )}
            {(mode === 'register' || mode === 'forgot') && (
              <>
                Аль хэдийн бүртгэлтэй юу?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg('');
                    setInfoMsg('');
                  }}
                  className="text-sky-400 hover:text-sky-300 font-bold cursor-pointer"
                >
                  Нэвтрэх хэсэг рүү буцах
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}