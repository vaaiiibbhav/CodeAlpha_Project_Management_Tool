'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  Kanban,
  Zap,
  Users,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  MessageSquare,
  CheckCircle2,
} from 'lucide-react';

export default function HomePage() {
  const { user, loading, quickLoginAs } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-white selection:bg-indigo-500 selection:text-white relative overflow-hidden">
      {/* Subtle Background Glows */}
      <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-indigo-600/20 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 -right-40 h-96 w-96 rounded-full bg-cyan-600/20 blur-[120px] pointer-events-none" />

      {/* Top Navigation */}
      <header className="relative z-10 mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 via-blue-500 to-cyan-400 text-white shadow-lg shadow-indigo-500/25">
            <Kanban className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">
            TaskFlow
          </span>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/30 hover:bg-indigo-500 transition-colors"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 mx-auto flex max-w-5xl flex-1 flex-col items-center justify-center px-6 text-center pt-12 pb-20">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-950/40 px-3.5 py-1 text-xs font-semibold text-indigo-300 shadow-inner backdrop-blur-md mb-8">
          <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
          <span>Next-Generation Real-Time Project Management</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight max-w-3xl">
          Coordinate sprints and ship faster with{' '}
          <span className="bg-gradient-to-r from-indigo-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent">
            live syncing
          </span>
          .
        </h1>

        <p className="mt-6 max-w-2xl text-base sm:text-lg text-slate-400 leading-relaxed">
          Inspired by Trello & Asana. Experience fluid drag-and-drop Kanban boards,
          nested task discussions, team assignments, and instant bi-directional
          updates powered by Socket.io and Next.js.
        </p>

        {/* Action Buttons */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/register"
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-indigo-600/30 hover:from-indigo-500 hover:to-blue-500 transition-all hover:scale-105"
          >
            <span>Create Workspace Free</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href="/login"
            className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/80 px-6 py-3.5 text-sm font-bold text-slate-200 hover:border-slate-700 hover:bg-slate-800 transition-colors"
          >
            <span>Explore Demo Boards</span>
          </Link>
        </div>

        {/* 1-Click Demo Sandbox Pill */}
        <div className="mt-8 flex flex-col items-center gap-2">
          <span className="text-xs text-slate-500">Quick Test Credentials (1-Click):</span>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={() => quickLoginAs('alex@taskflow.dev')}
              className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-indigo-500 hover:text-white transition-colors"
            >
              👤 Alex Rivera (Lead)
            </button>
            <button
              onClick={() => quickLoginAs('sarah@taskflow.dev')}
              className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-cyan-500 hover:text-white transition-colors"
            >
              👩 Sarah Chen (Design)
            </button>
            <button
              onClick={() => quickLoginAs('marcus@taskflow.dev')}
              className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-purple-500 hover:text-white transition-colors"
            >
              👨 Marcus Vance (Dev)
            </button>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 text-left w-full">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-950 text-indigo-400 mb-4 border border-indigo-900/50">
              <Zap className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">
              Instant Socket.io Sync
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              When a card is dragged or a comment is posted, state updates
              seamlessly across all browser sessions without refreshing.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-950 text-blue-400 mb-4 border border-blue-900/50">
              <Kanban className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">
              Fluid Kanban Experience
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Move tasks across custom stages: To Do, In Progress, In Review, and Done with smooth drag interactions and visual drop indicators.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-950 text-cyan-400 mb-4 border border-cyan-900/50">
              <MessageSquare className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-white mb-2">
              Task Discussions & Audits
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Communicate inside cards, assign collaborators, set deadlines, and track
              a real-time activity log of all project movements.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
