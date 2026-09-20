'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { Search, Filter, Plus, UserPlus, History, RefreshCw } from 'lucide-react';
import { KanbanColumn, ColumnType } from './KanbanColumn';
import { TaskType } from './TaskCard';
import { AddTaskModal } from './AddTaskModal';
import { TaskDetailModal } from '../task/TaskDetailModal';
import { api } from '@/lib/api';
import { useSocket } from '@/context/SocketContext';
import { useBoardStore } from '@/store/boardStore';

interface KanbanBoardProps {
  projectId: string;
  initialColumns: ColumnType[];
  members: Array<{ _id: string; name: string; email: string; avatar?: string }>;
  onOpenInvite: () => void;
  onToggleActivity: () => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  projectId,
  initialColumns,
  members,
  onOpenInvite,
  onToggleActivity,
}) => {
  const { socket, joinProjectRoom, leaveProjectRoom, emitTaskMove } = useSocket();

  // Zustand Store
  const {
    tasks,
    loading,
    searchQuery,
    priorityFilter,
    selectedTask,
    isDetailOpen,
    isAddModalOpen,
    activeColumnForAdd,
    setColumns,
    fetchTasks,
    addTask,
    updateTask,
    removeTask,
    moveTaskOptimistic,
    setSearchQuery,
    setPriorityFilter,
    setSelectedTask,
    setIsDetailOpen,
    setIsAddModalOpen,
    setActiveColumnForAdd,
    syncRemoteMove,
    syncRemoteCreate,
    syncRemoteUpdate,
    syncRemoteDelete,
  } = useBoardStore();

  // Drag and drop tracking
  const draggedTaskRef = useRef<TaskType | null>(null);
  const [draggingTaskId, setDraggingTaskId] = React.useState<string | null>(null);

  // Initialize board and join room
  useEffect(() => {
    setColumns(initialColumns);
    joinProjectRoom(projectId);
    fetchTasks(projectId);

    return () => {
      leaveProjectRoom(projectId);
    };
  }, [projectId, initialColumns, setColumns, joinProjectRoom, leaveProjectRoom, fetchTasks]);

  // Listen to remote Socket.io events and dispatch to Zustand store
  useEffect(() => {
    if (!socket) return;

    const handleRemoteTaskMove = (data: {
      taskId: string;
      destColumn: string;
      destIndex: number;
    }) => {
      syncRemoteMove(data);
    };

    const handleRemoteTaskCreate = (data: { task: TaskType }) => {
      syncRemoteCreate(data.task);
    };

    const handleRemoteTaskUpdate = (data: { task: TaskType }) => {
      syncRemoteUpdate(data.task);
    };

    const handleRemoteTaskDelete = (data: { taskId: string }) => {
      syncRemoteDelete(data.taskId);
    };

    socket.on('task-moved', handleRemoteTaskMove);
    socket.on('task-created', handleRemoteTaskCreate);
    socket.on('task-updated', handleRemoteTaskUpdate);
    socket.on('task-deleted', handleRemoteTaskDelete);

    return () => {
      socket.off('task-moved', handleRemoteTaskMove);
      socket.off('task-created', handleRemoteTaskCreate);
      socket.off('task-updated', handleRemoteTaskUpdate);
      socket.off('task-deleted', handleRemoteTaskDelete);
    };
  }, [socket, syncRemoteMove, syncRemoteCreate, syncRemoteUpdate, syncRemoteDelete]);

  // Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, task: TaskType) => {
    draggedTaskRef.current = task;
    setDraggingTaskId(task._id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', task._id);
  };

  const handleDragEnd = () => {
    draggedTaskRef.current = null;
    setDraggingTaskId(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e: React.DragEvent, destColumnId: string) => {
    e.preventDefault();
    const task = draggedTaskRef.current;
    if (!task) return;

    // Only process if moved to different column
    if (task.columnId === destColumnId) {
      setDraggingTaskId(null);
      draggedTaskRef.current = null;
      return;
    }

    const sourceColumn = task.columnId;
    const destColumn = destColumnId;

    // Calculate new order (bottom of destination column)
    const destTasks = tasks.filter((t) => t.columnId === destColumn);
    const newOrder = destTasks.length;

    // Optimistic local state update in Zustand store
    moveTaskOptimistic(task._id, destColumn, newOrder);

    // Broadcast through WebSocket immediately
    emitTaskMove({
      projectId,
      taskId: task._id,
      sourceColumn,
      destColumn,
      sourceIndex: task.order,
      destIndex: newOrder,
      task: { ...task, columnId: destColumn, order: newOrder },
    });

    // Reset drag ref
    draggedTaskRef.current = null;
    setDraggingTaskId(null);

    // Persist to backend database
    try {
      await api.patch(`/tasks/${task._id}/move`, {
        destinationColumnId: destColumn,
        newOrder,
      });
    } catch (err) {
      console.error('Failed to persist task move:', err);
      // Re-sync with server state on failure
      fetchTasks(projectId);
    }
  };

  // Modal action handlers
  const handleTaskClick = (task: TaskType) => {
    setSelectedTask(task);
    setIsDetailOpen(true);
  };

  const handleOpenAddModal = (colId: string) => {
    setActiveColumnForAdd(colId);
    setIsAddModalOpen(true);
  };

  // Filter tasks based on search & priority
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.labels?.some((l) => l.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesPriority =
        priorityFilter === 'All' || task.priority === priorityFilter;

      return matchesSearch && matchesPriority;
    });
  }, [tasks, searchQuery, priorityFilter]);

  return (
    <div className="flex flex-1 flex-col h-full overflow-hidden">
      {/* Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white/70 px-6 py-3.5 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/70">
        {/* Search & Priority Filter */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search cards, labels..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 w-60 sm:w-72 rounded-xl border border-slate-200 bg-slate-50/50 pl-9 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 focus:outline-none"
            >
              <option value="All">All Priorities</option>
              <option value="Urgent">Urgent</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => fetchTasks(projectId)}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
            title="Refresh board"
          >
            <RefreshCw className="h-4 w-4" />
          </button>

          <button
            onClick={onOpenInvite}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <UserPlus className="h-4 w-4 text-indigo-500" />
            <span>Invite Team</span>
          </button>

          <button
            onClick={onToggleActivity}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors"
          >
            <History className="h-4 w-4 text-slate-400" />
            <span>Activity</span>
          </button>

          <button
            onClick={() => handleOpenAddModal('todo')}
            className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 hover:bg-indigo-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Card</span>
          </button>
        </div>
      </div>

      {/* Board Scrollable Column Canvas */}
      <div className="flex-1 overflow-x-auto p-6">
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="flex flex-col items-center gap-2">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
              <p className="text-xs text-slate-400 font-medium">Loading board state...</p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-5 pb-6">
            {initialColumns.map((col) => {
              const columnTasks = filteredTasks.filter(
                (task) => task.columnId === col.id
              );
              return (
                <KanbanColumn
                  key={col.id}
                  column={col}
                  tasks={columnTasks}
                  onTaskClick={handleTaskClick}
                  onAddTask={handleOpenAddModal}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  draggingTaskId={draggingTaskId}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Modals */}
      <AddTaskModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        projectId={projectId}
        columnId={activeColumnForAdd}
        members={members}
        onTaskCreated={(newTask) => addTask(newTask)}
      />

      <TaskDetailModal
        task={selectedTask}
        isOpen={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false);
          setSelectedTask(null);
        }}
        projectId={projectId}
        columns={initialColumns}
        members={members}
        onTaskUpdated={(updatedTask) => updateTask(updatedTask)}
        onTaskDeleted={(taskId) => removeTask(taskId)}
      />
    </div>
  );
};
