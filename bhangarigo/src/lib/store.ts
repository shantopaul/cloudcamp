'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Lang } from './i18n';

type Role = 'HOUSEHOLD' | 'COLLECTOR' | 'ADMIN';

interface AppState {
  lang: Lang;
  role: Role;
  userId: string;
  darkMode: boolean;
  setLang: (lang: Lang) => void;
  setRole: (role: Role) => void;
  setUserId: (id: string) => void;
  toggleDarkMode: () => void;
  setDarkMode: (dark: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      lang: 'en',
      role: 'HOUSEHOLD',
      userId: 'demo-household-id',
      darkMode: false,
      setLang: (lang) => set({ lang }),
      setRole: (role) => set({ role }),
      setUserId: (id) => set({ userId: id }),
      toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),
      setDarkMode: (dark) => set({ darkMode: dark }),
    }),
    { name: 'bhangarigo-store-v2' }
  )
);
