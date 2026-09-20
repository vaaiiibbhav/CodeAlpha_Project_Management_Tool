'use client';

import React, { useEffect, useState } from 'react';
import { X, History, Activity as ActivityIcon } from 'lucide-react';
import { api } from '@/lib/api';
import { useSocket } from '@/context/SocketContext';
import { formatRelativeTime } from '@/lib/utils';

interface ActivityItem {
  _id: string;
  action: string;
  user: {
    _id: string;
    name: string;
    avatar?: string;
  };
  taskId?: {
    _id: string;
    title: string;
  } | null;
  createdAt: string;
}

interface ActivityDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
}

export const ActivityDrawer: React.FC<ActivityDrawerProps> = ({
  isOpen,
  onClose,
  projectId,
}) => {
  const { socket } = useSocket();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchActivities();
    }
  }, [isOpen, projectId]);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/projects/${projectId}/activities`);
      setActivities(res.data);
    } catch (err) {
      console.error('Failed to load project activities:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!socket) return;

    const handleLoggedActivity = (data: ActivityItem) => {
      setActivities((prev) => [data, ...prev]);
    };

    socket.on('activity-logged', handleLoggedActivity);

    return () => {
      socket.off('activity-logged', handleLoggedActivity);
    };
  }, [socket]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-sm transform bg-white p-6 shadow-2xl transition-all dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                <History className="h-4 w-4" />
              </div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Live Activity Log
              </h2>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Activity Stream */}
          <div className="flex-1 overflow-y-auto py-4 space-y-4">
            {loading ? (
              <p className="text-xs text-slate-400 text-center py-6">Loading stream...</p>
            ) : activities.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6 italic">
                No recent activity recorded yet.
              </p>
            ) : (
              activities.map((item, idx) => (
                <div
                  key={item._id || idx}
                  className="flex items-start gap-3 text-xs leading-relaxed"
                >
                  {item.user?.avatar ? (
                    <img
                      src={item.user.avatar}
                      alt={item.user?.name}
                      className="h-7 w-7 rounded-full object-cover shrink-0 mt-0.5"
                    />
                  ) : (
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-700 font-bold shrink-0 mt-0.5">
                      {item.user?.name?.charAt(0) || 'U'}
                    </div>
                  )}

                  <div className="flex flex-col gap-0.5">
                    <p className="text-slate-800 dark:text-slate-200">
                      <strong className="font-semibold text-slate-900 dark:text-white">
                        {item.user?.name}
                      </strong>{' '}
                      {item.action}
                    </p>
                    <span className="text-[11px] text-slate-400">
                      {formatRelativeTime(item.createdAt)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
