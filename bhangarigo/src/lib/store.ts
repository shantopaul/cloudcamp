'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Lang } from './i18n';

export type Role = 'HOUSEHOLD' | 'COLLECTOR' | 'ADMIN';

export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  role: Role;
  avatarUrl?: string | null;
}

interface AppState {
  lang: Lang;
  role: Role;
  userId: string;
  user: AuthUser | null;
  authenticated: boolean;
  authChecked: boolean;
  darkMode: boolean;
  setLang: (lang: Lang) => void;
  setRole: (role: Role) => void;
  setUserId: (id: string) => void;
  setSessionUser: (user: AuthUser | null) => void;
  setAuthChecked: (checked: boolean) => void;
  toggleDarkMode: () => void;
  setDarkMode: (dark: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      lang: 'en',
      role: 'HOUSEHOLD',
      userId: '',
      user: null,
      authenticated: false,
      authChecked: false,
      darkMode: true,
      setLang: (lang) => set({ lang }),
      setRole: (role) => set({ role }),
      setUserId: (id) => set({ userId: id }),
      setSessionUser: (user) =>
        set({
          user,
          authenticated: Boolean(user),
          authChecked: true,
          userId: user?.id || '',
          role: user?.role || 'HOUSEHOLD',
        }),
      setAuthChecked: (checked) => set({ authChecked: checked }),
      toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),
      setDarkMode: (dark) => set({ darkMode: dark }),
    }),
    {
      name: 'bhangari-store-v1',
      partialize: (state) => ({
        lang: state.lang,
        darkMode: state.darkMode,
      }),
    }
  )
);
