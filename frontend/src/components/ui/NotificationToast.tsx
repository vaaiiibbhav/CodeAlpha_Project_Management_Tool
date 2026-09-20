'use client';

import React from 'react';
import { useSocket } from '@/context/SocketContext';
import { Bell, X } from 'lucide-react';

export const NotificationToast: React.FC = () => {
  const { notification, clearNotification } = useSocket();

  if (!notification) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5 duration-300">
      <div className="flex items-center gap-3 rounded-xl border border-indigo-200 bg-white/95 px-4 py-3 shadow-xl shadow-indigo-500/10 backdrop-blur-md dark:border-indigo-900/60 dark:bg-slate-900/95 max-w-sm">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
          <Bell className="h-4 w-4" />
        </div>
        <p className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-snug">
          {notification.message}
        </p>
        <button
          onClick={clearNotification}
          className="ml-auto rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
