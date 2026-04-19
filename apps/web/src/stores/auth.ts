import { create } from 'zustand';
import { User } from '@/types';
import { useTasksStore } from './tasks';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
}

const savedToken = localStorage.getItem('auth_token');
const savedUserStr = localStorage.getItem('auth_user');

let initialUser = null;
if (savedUserStr) {
  try {
    initialUser = JSON.parse(savedUserStr);
  } catch (e) {}
}

export const useAuthStore = create<AuthState>()(
  (set) => ({
    user: initialUser,
    token: savedToken,
    isAuthenticated: !!savedToken,
    login: (user, token) => {
      localStorage.setItem('auth_token', token);
      localStorage.setItem('auth_user', JSON.stringify(user));
      set({ user, token, isAuthenticated: true });
    },
    logout: () => {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      set({ user: null, token: null, isAuthenticated: false });
      // Use getState to avoid circular dependency loop if tasks store imported early
      useTasksStore.getState().clearTasks();
    },
  })
);