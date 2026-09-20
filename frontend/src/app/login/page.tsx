'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Kanban, ArrowRight, Lock, Mail, Sparkles, UserCheck } from 'lucide-react';

export default function LoginPage() {
  const { login, quickLoginAs } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setError(null);

    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (targetEmail: string) => {
    setLoading(true);
    setError(null);
    try {
      await quickLoginAs(targetEmail);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Quick login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 py-12 text-white relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute -top-32 -left-32 h-80 w-80 rounded-full bg-indigo-600/20 blur-[100px] pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-cyan-600/20 blur-[100px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-md">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <Link href="/" className="flex items-center gap-2.5 mb-4 group">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-500 via-blue-600 to-cyan-400 text-white shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform">
              <Kanban className="h-6 w-6" />
            </div>
            <span className="text-2xl font-black tracking-tight text-white">
              TaskFlow
            </span>
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Sign in to access your team&apos;s real-time boards
          </p>
        </div>

        {/* 1-Click Test User Card */}
        <div className="mb-6 rounded-2xl border border-indigo-900/50 bg-indigo-950/30 p-4 backdrop-blur-md">
          <div className="flex items-center gap-2 mb-2.5">
            <Sparkles className="h-4 w-4 text-indigo-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-300">
              Demo Test Accounts (1-Click)
            </h3>
          </div>
          <p className="text-[11px] text-slate-400 mb-3 leading-relaxed">
            Test multi-user collaboration immediately without manual signup:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickLogin('alex@taskflow.dev')}
              className="flex flex-col items-center justify-center rounded-xl border border-indigo-800/60 bg-indigo-900/40 p-2.5 text-center hover:bg-indigo-800/60 hover:border-indigo-500 transition-colors"
            >
              <span className="text-xs font-bold text-white">Alex Rivera</span>
              <span className="text-[10px] text-indigo-300">Project Lead</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('sarah@taskflow.dev')}
              className="flex flex-col items-center justify-center rounded-xl border border-indigo-800/60 bg-indigo-900/40 p-2.5 text-center hover:bg-indigo-800/60 hover:border-indigo-500 transition-colors"
            >
              <span className="text-xs font-bold text-white">Sarah Chen</span>
              <span className="text-[10px] text-indigo-300">Product Design</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('marcus@taskflow.dev')}
              className="flex flex-col items-center justify-center rounded-xl border border-indigo-800/60 bg-indigo-900/40 p-2.5 text-center hover:bg-indigo-800/60 hover:border-indigo-500 transition-colors"
            >
              <span className="text-xs font-bold text-white">Marcus Vance</span>
              <span className="text-[10px] text-indigo-300">Engineering</span>
            </button>
          </div>
        </div>

        {/* Login Form Container */}
        <div className="rounded-3xl border border-slate-800/80 bg-slate-900/70 p-7 shadow-2xl backdrop-blur-xl">
          {error && (
            <div className="mb-5 rounded-xl border border-rose-900/60 bg-rose-950/40 p-3 text-xs font-semibold text-rose-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@taskflow.dev"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/60 pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/60 pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-slate-600 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-600/30 hover:from-indigo-500 hover:to-blue-500 disabled:opacity-50 transition-all"
            >
              {loading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-400">
            Don&apos;t have an account yet?{' '}
            <Link
              href="/register"
              className="font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Create one now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
