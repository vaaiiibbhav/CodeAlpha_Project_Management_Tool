'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { TaskCard, TaskType } from './TaskCard';

export interface ColumnType {
  id: string;
  title: string;
  order: number;
  color?: string;
}

interface KanbanColumnProps {
  column: ColumnType;
  tasks: TaskType[];
  onTaskClick: (task: TaskType) => void;
  onAddTask: (columnId: string) => void;
  onDragStart: (e: React.DragEvent, task: TaskType, index: number) => void;
  onDragEnd: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent, columnId: string) => void;
  onDrop: (e: React.DragEvent, columnId: string) => void;
  draggingTaskId?: string | null;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({
  column,
  tasks,
  onTaskClick,
  onAddTask,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
  draggingTaskId,
}) => {
  const [isOver, setIsOver] = useState(false);

  const getColumnDotColor = (id: string) => {
    switch (id) {
      case 'todo':
        return 'bg-blue-500';
      case 'in-progress':
        return 'bg-amber-500';
      case 'in-review':
        return 'bg-purple-500';
      case 'done':
        return 'bg-emerald-500';
      default:
        return 'bg-indigo-500';
    }
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    setIsOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    // Only turn off if leaving the column element itself
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsOver(false);
    }
  };

  const handleDropWrapper = (e: React.DragEvent) => {
    setIsOver(false);
    onDrop(e, column.id);
  };

  return (
    <div
      onDragOver={(e) => {
        onDragOver(e, column.id);
        setIsOver(true);
      }}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDrop={handleDropWrapper}
      className={`flex flex-col w-80 shrink-0 rounded-2xl bg-slate-50/80 p-3.5 border transition-all duration-200 dark:bg-slate-900/50 ${
        isOver
          ? 'border-indigo-400 bg-indigo-50/30 dark:border-indigo-600 dark:bg-indigo-950/20 shadow-lg shadow-indigo-500/10'
          : 'border-slate-200/80 dark:border-slate-800'
      }`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between px-1 py-1 mb-3">
        <div className="flex items-center gap-2.5">
          <span className={`h-2.5 w-2.5 rounded-full ${getColumnDotColor(column.id)}`} />
          <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-200">
            {column.title}
          </h3>
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-200 px-1.5 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {tasks.length}
          </span>
        </div>

        <button
          onClick={() => onAddTask(column.id)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
          title={`Add task to ${column.title}`}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Cards List / Droppable Area */}
      <div className="flex flex-col gap-2.5 min-h-[450px] overflow-y-auto pr-0.5">
        {tasks.map((task, index) => (
          <TaskCard
            key={task._id}
            task={task}
            index={index}
            onTaskClick={onTaskClick}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            isDragging={draggingTaskId === task._id}
          />
        ))}

        {tasks.length === 0 && (
          <div
            onClick={() => onAddTask(column.id)}
            className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400 hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:hover:border-indigo-800 cursor-pointer transition-colors"
          >
            <Plus className="h-5 w-5 mb-1 opacity-60" />
            <span>Drop cards here or click to add</span>
          </div>
        )}
      </div>
    </div>
  );
};
