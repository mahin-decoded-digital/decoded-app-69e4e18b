import { create } from 'zustand';
import { Task, RecurringRule } from '@/types';
import { apiUrl } from '@/lib/api';
import { useAuthStore } from './auth';

interface TasksState {
  tasks: Task[];
  loading: boolean;
  loaded: boolean;
  error: string | null;
  fetchTasks: () => Promise<void>;
  clearTasks: () => void;
  addTask: (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'deleted' | 'order'>) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  restoreTask: (id: string) => Promise<void>;
  hardDeleteTask: (id: string) => Promise<void>;
  reorderTasks: (draggedId: string, targetId: string) => Promise<void>;
}

export const useTasksStore = create<TasksState>()((set, get) => ({
  tasks: [],
  loading: false,
  loaded: false,
  error: null,

  clearTasks: () => set({ tasks: [], loaded: false, error: null }),

  fetchTasks: async () => {
    if (get().loading) return;
    const token = useAuthStore.getState().token;
    if (!token) return;

    set({ loading: true, error: null });
    try {
      const res = await fetch(apiUrl('/api/tasks'), {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const tasks = await res.json();
      set({ tasks, loading: false, loaded: true });
    } catch (err) {
      set({ loading: false, error: err instanceof Error ? err.message : 'Failed to load' });
    }
  },

  addTask: async (taskData) => {
    const token = useAuthStore.getState().token;
    if (!token) return;

    try {
      const res = await fetch(apiUrl('/api/tasks'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(taskData)
      });
      if (!res.ok) throw new Error('Failed to create task');
      const created = await res.json();
      set(s => ({ tasks: [...s.tasks, created] }));
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Failed to create' });
    }
  },

  updateTask: async (id, updates) => {
    const token = useAuthStore.getState().token;
    if (!token) return;

    const origTasks = get().tasks;
    set(s => ({
      tasks: s.tasks.map(t => t.id === id ? { ...t, ...updates } : t)
    }));

    try {
      const res = await fetch(apiUrl(`/api/tasks/${id}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(updates)
      });
      if (!res.ok) throw new Error('Failed to update task');
      const data = await res.json();
      
      set(s => {
        let nextTasks = s.tasks;
        if (data.updated) {
          nextTasks = nextTasks.map(t => t.id === id ? data.updated : t);
        }
        if (data.created) {
          nextTasks = [...nextTasks, data.created];
        }
        return { tasks: nextTasks };
      });
    } catch (err) {
      set({ tasks: origTasks, error: err instanceof Error ? err.message : 'Failed to update' });
    }
  },

  deleteTask: async (id) => {
    const token = useAuthStore.getState().token;
    if (!token) return;

    const origTasks = get().tasks;
    set(s => ({
      tasks: s.tasks.map(t => t.id === id ? { ...t, deleted: true, deletedAt: new Date().toISOString() } : t)
    }));

    try {
      const res = await fetch(apiUrl(`/api/tasks/${id}/soft`), {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete task');
      const updated = await res.json();
      set(s => ({
        tasks: s.tasks.map(t => t.id === id ? updated : t)
      }));
    } catch (err) {
      set({ tasks: origTasks, error: err instanceof Error ? err.message : 'Failed to delete' });
    }
  },

  restoreTask: async (id) => {
    const token = useAuthStore.getState().token;
    if (!token) return;

    const origTasks = get().tasks;
    set(s => ({
      tasks: s.tasks.map(t => t.id === id ? { ...t, deleted: false, deletedAt: undefined } : t)
    }));

    try {
      const res = await fetch(apiUrl(`/api/tasks/${id}/restore`), {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to restore task');
      const updated = await res.json();
      set(s => ({
        tasks: s.tasks.map(t => t.id === id ? updated : t)
      }));
    } catch (err) {
      set({ tasks: origTasks, error: err instanceof Error ? err.message : 'Failed to restore' });
    }
  },

  hardDeleteTask: async (id) => {
    const token = useAuthStore.getState().token;
    if (!token) return;

    const origTasks = get().tasks;
    set(s => ({ tasks: s.tasks.filter(t => t.id !== id) }));

    try {
      const res = await fetch(apiUrl(`/api/tasks/${id}`), {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to hard delete task');
    } catch (err) {
      set({ tasks: origTasks, error: err instanceof Error ? err.message : 'Failed to delete' });
    }
  },

  reorderTasks: async (draggedId, targetId) => {
    const token = useAuthStore.getState().token;
    if (!token) return;

    const state = get();
    const tasks = [...state.tasks];
    const draggedIndex = tasks.findIndex(t => t.id === draggedId);
    const targetIndex = tasks.findIndex(t => t.id === targetId);
    if (draggedIndex === -1 || targetIndex === -1) return;

    const draggedOrder = tasks[draggedIndex].order;
    const targetOrder = tasks[targetIndex].order;

    tasks[draggedIndex] = { ...tasks[draggedIndex], order: targetOrder };
    tasks[targetIndex] = { ...tasks[targetIndex], order: draggedOrder };
    set({ tasks });

    try {
      const res = await fetch(apiUrl('/api/tasks/reorder'), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ draggedId, targetId, draggedOrder, targetOrder })
      });
      if (!res.ok) throw new Error('Failed to reorder');
    } catch (err) {
      get().fetchTasks();
    }
  }
}));