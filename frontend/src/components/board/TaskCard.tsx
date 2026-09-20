'use client';

import React from 'react';
import { Calendar, MessageSquare, GripVertical, AlertCircle } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export interface TaskType {
  _id: string;
  title: string;
  description: string;
  project: string;
  columnId: string;
  order: number;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  assignee?: {
    _id: string;
    name: string;
    email: string;
    avatar?: string;
  } | null;
  dueDate?: string | null;
  labels?: string[];
  commentCount?: number;
  createdAt: string;
}

interface TaskCardProps {
  task: TaskType;
  index: number;
  onTaskClick: (task: TaskType) => void;
  onDragStart: (e: React.DragEvent, task: TaskType, index: number) => void;
  onDragEnd: (e: React.DragEvent) => void;
  isDragging?: boolean;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  index,
  onTaskClick,
  onDragStart,
  onDragEnd,
  isDragging,
}) => {
  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case 'Urgent':
        return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-900/50';
      case 'High':
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-900/50';
      case 'Medium':
        return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-400 dark:border-blue-900/50';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700';
    }
  };

  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate).getTime() < Date.now() &&
    task.columnId !== 'done';

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task, index)}
      onDragEnd={onDragEnd}
      onClick={() => onTaskClick(task)}
      className={`group relative flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md cursor-grab active:cursor-grabbing dark:border-slate-800 dark:bg-slate-900/90 dark:hover:border-indigo-800/80 select-none ${
        isDragging ? 'opacity-40 scale-95 border-indigo-500 shadow-indigo-500/20' : ''
      }`}
    >
      {/* Top row: Priority & Drag indicator */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${getPriorityStyle(
            task.priority
          )}`}
        >
          {task.priority}
        </span>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400">
          <GripVertical className="h-4 w-4" />
        </div>
      </div>

      {/* Title */}
      <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-snug line-clamp-2">
        {task.title}
      </h4>

      {/* Description Snippet */}
      {task.description && (
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Labels */}
      {task.labels && task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-0.5">
          {task.labels.map((label, idx) => (
            <span
              key={idx}
              className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              {label}
            </span>
          ))}
        </div>
      )}

      {/* Footer: Due date, comments, assignee */}
      <div className="mt-1 flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
        <div className="flex items-center gap-3">
          {task.dueDate && (
            <div
              className={`flex items-center gap-1 font-medium ${
                isOverdue
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
              title={isOverdue ? 'Overdue' : 'Due date'}
            >
              {isOverdue ? (
                <AlertCircle className="h-3.5 w-3.5" />
              ) : (
                <Calendar className="h-3.5 w-3.5" />
              )}
              <span className="text-[11px]">{formatDate(task.dueDate)}</span>
            </div>
          )}

          {(task.commentCount ?? 0) > 0 && (
            <div
              className="flex items-center gap-1 text-slate-500 dark:text-slate-400"
              title={`${task.commentCount} comments`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span className="text-[11px]">{task.commentCount}</span>
            </div>
          )}
        </div>

        {/* Assignee Avatar */}
        {task.assignee ? (
          <div className="relative group/avatar" title={task.assignee.name}>
            {task.assignee.avatar ? (
              <img
                src={task.assignee.avatar}
                alt={task.assignee.name}
                className="h-6 w-6 rounded-full border border-white dark:border-slate-800 object-cover"
              />
            ) : (
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300">
                {task.assignee.name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
        ) : (
          <span className="text-[11px] text-slate-400 italic">Unassigned</span>
        )}
      </div>
    </div>
  );
};
