'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  User,
  Flag,
  Trash2,
  Check,
  Columns3,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useSocket } from '@/context/SocketContext';
import { TaskType } from '../board/TaskCard';
import { ColumnType } from '../board/KanbanColumn';
import { CommentSection } from './CommentSection';

interface TaskDetailModalProps {
  task: TaskType | null;
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  columns: ColumnType[];
  members: Array<{ _id: string; name: string; avatar?: string }>;
  onTaskUpdated: (updatedTask: TaskType) => void;
  onTaskDeleted: (taskId: string) => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  task,
  isOpen,
  onClose,
  projectId,
  columns,
  members,
  onTaskUpdated,
  onTaskDeleted,
}) => {
  const { emitTaskUpdate, emitTaskDelete } = useSocket();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [columnId, setColumnId] = useState('todo');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High' | 'Urgent'>('Medium');
  const [assignee, setAssignee] = useState<string>('');
  const [dueDate, setDueDate] = useState<string>('');
  const [labelText, setLabelText] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setColumnId(task.columnId || 'todo');
      setPriority(task.priority || 'Medium');
      setAssignee(task.assignee?._id || '');
      setDueDate(task.dueDate ? task.dueDate.split('T')[0] : '');
      setLabelText(task.labels && task.labels.length > 0 ? task.labels.join(', ') : '');
    }
  }, [task]);

  if (!isOpen || !task) return null;

  const handleSave = async () => {
    setSaving(true);
    try {
      const labels = labelText
        .split(',')
        .map((l) => l.trim())
        .filter(Boolean);

      const res = await api.put(`/tasks/${task._id}`, {
        title: title.trim(),
        description: description.trim(),
        columnId,
        priority,
        assignee: assignee || null,
        dueDate: dueDate || null,
        labels,
      });

      const updated = res.data;
      onTaskUpdated(updated);
      emitTaskUpdate({ projectId, task: updated });

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2000);
    } catch (err) {
      console.error('Failed to update task:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
      await api.delete(`/tasks/${task._id}`);
      onTaskDeleted(task._id);
      emitTaskDelete({ projectId, taskId: task._id });
      onClose();
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative flex flex-col w-full max-w-2xl max-h-[90vh] rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
              Task Details
            </span>
            {savedSuccess && (
              <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 animate-in fade-in">
                <Check className="h-3.5 w-3.5" /> Saved
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDelete}
              className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 transition-colors"
              title="Delete task"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Title input */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-lg font-bold text-slate-900 dark:text-white rounded-xl border border-transparent hover:border-slate-200 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 px-3 py-2 transition-all dark:hover:border-slate-700 bg-transparent"
            />
          </div>

          {/* Properties Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50/80 border border-slate-100 dark:bg-slate-800/40 dark:border-slate-800">
            {/* Status / Column */}
            <div>
              <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                <Columns3 className="h-3 w-3" /> Status
              </span>
              <select
                value={columnId}
                onChange={(e) => setColumnId(e.target.value)}
                className="w-full text-xs font-medium rounded-lg border border-slate-200 bg-white p-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:outline-none"
              >
                {columns.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div>
              <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                <Flag className="h-3 w-3" /> Priority
              </span>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full text-xs font-medium rounded-lg border border-slate-200 bg-white p-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:outline-none"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            {/* Assignee */}
            <div>
              <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                <User className="h-3 w-3" /> Assignee
              </span>
              <select
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                className="w-full text-xs font-medium rounded-lg border border-slate-200 bg-white p-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:outline-none"
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Due Date */}
            <div>
              <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                <Calendar className="h-3 w-3" /> Due Date
              </span>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full text-xs font-medium rounded-lg border border-slate-200 bg-white p-1.5 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:outline-none"
              />
            </div>
          </div>

          {/* Labels */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">
              Labels (comma separated)
            </label>
            <input
              type="text"
              value={labelText}
              onChange={(e) => setLabelText(e.target.value)}
              placeholder="e.g., Design, UI, Backend, High Priority"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add detailed task criteria or notes..."
              className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Discussion / Comment Section */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <CommentSection
              taskId={task._id}
              projectId={projectId}
              onCommentCountChange={(count) => {
                onTaskUpdated({ ...task, commentCount: count });
              }}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 shrink-0">
          <span className="text-xs text-slate-400">
            Created on {new Date(task.createdAt).toLocaleDateString()}
          </span>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
            >
              Close
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
