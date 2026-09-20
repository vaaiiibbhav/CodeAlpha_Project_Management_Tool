import { create } from 'zustand';
import { api } from '@/lib/api';
import { TaskType } from '@/components/board/TaskCard';
import { ColumnType } from '@/components/board/KanbanColumn';

interface BoardState {
  tasks: TaskType[];
  columns: ColumnType[];
  loading: boolean;
  searchQuery: string;
  priorityFilter: string;
  selectedTask: TaskType | null;
  isDetailOpen: boolean;
  isAddModalOpen: boolean;
  activeColumnForAdd: string;

  // Actions
  setColumns: (columns: ColumnType[]) => void;
  setTasks: (tasks: TaskType[]) => void;
  fetchTasks: (projectId: string) => Promise<void>;
  addTask: (task: TaskType) => void;
  updateTask: (task: TaskType) => void;
  removeTask: (taskId: string) => void;
  moveTaskOptimistic: (taskId: string, destColumn: string, newOrder: number) => void;
  
  // UI Actions
  setSearchQuery: (query: string) => void;
  setPriorityFilter: (priority: string) => void;
  setSelectedTask: (task: TaskType | null) => void;
  setIsDetailOpen: (open: boolean) => void;
  setIsAddModalOpen: (open: boolean) => void;
  setActiveColumnForAdd: (colId: string) => void;

  // Remote Socket Sync Handlers
  syncRemoteMove: (payload: { taskId: string; destColumn: string; destIndex: number }) => void;
  syncRemoteCreate: (task: TaskType) => void;
  syncRemoteUpdate: (task: TaskType) => void;
  syncRemoteDelete: (taskId: string) => void;
}

export const useBoardStore = create<BoardState>((set, get) => ({
  tasks: [],
  columns: [],
  loading: false,
  searchQuery: '',
  priorityFilter: 'All',
  selectedTask: null,
  isDetailOpen: false,
  isAddModalOpen: false,
  activeColumnForAdd: 'todo',

  setColumns: (columns) => set({ columns }),
  setTasks: (tasks) => set({ tasks }),

  fetchTasks: async (projectId: string) => {
    set({ loading: true });
    try {
      const res = await api.get(`/projects/${projectId}/tasks`);
      set({ tasks: res.data, loading: false });
    } catch (err) {
      console.error('Failed to fetch tasks in store:', err);
      set({ loading: false });
    }
  },

  addTask: (task) =>
    set((state) => {
      if (state.tasks.some((t) => t._id === task._id)) return state;
      return { tasks: [...state.tasks, task] };
    }),

  updateTask: (task) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t._id === task._id ? task : t)),
      selectedTask: state.selectedTask?._id === task._id ? task : state.selectedTask,
    })),

  removeTask: (taskId) =>
    set((state) => ({
      tasks: state.tasks.filter((t) => t._id !== taskId),
      selectedTask: state.selectedTask?._id === taskId ? null : state.selectedTask,
      isDetailOpen: state.selectedTask?._id === taskId ? false : state.isDetailOpen,
    })),

  moveTaskOptimistic: (taskId, destColumn, newOrder) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t._id === taskId ? { ...t, columnId: destColumn, order: newOrder } : t
      ),
    })),

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setPriorityFilter: (priorityFilter) => set({ priorityFilter }),
  setSelectedTask: (selectedTask) => set({ selectedTask }),
  setIsDetailOpen: (isDetailOpen) => set({ isDetailOpen }),
  setIsAddModalOpen: (isAddModalOpen) => set({ isAddModalOpen }),
  setActiveColumnForAdd: (activeColumnForAdd) => set({ activeColumnForAdd }),

  // Remote Sync Handlers
  syncRemoteMove: ({ taskId, destColumn, destIndex }) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t._id === taskId ? { ...t, columnId: destColumn, order: destIndex } : t
      ),
    })),

  syncRemoteCreate: (task) =>
    set((state) => {
      if (state.tasks.some((t) => t._id === task._id)) return state;
      return { tasks: [...state.tasks, task] };
    }),

  syncRemoteUpdate: (task) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t._id === task._id ? task : t)),
      selectedTask: state.selectedTask?._id === task._id ? task : state.selectedTask,
    })),

  syncRemoteDelete: (taskId) =>
    set((state) => ({
      tasks: state.tasks.filter((t) => t._id !== taskId),
      selectedTask: state.selectedTask?._id === taskId ? null : state.selectedTask,
      isDetailOpen: state.selectedTask?._id === taskId ? false : state.isDetailOpen,
    })),
}));
