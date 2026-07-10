import { create } from 'zustand';
import type { AccentColorKey, ThemeMode } from '@/types';

interface UIState {
  theme: ThemeMode;
  accentColor: AccentColorKey;
  setTheme: (mode: ThemeMode) => void;
  setAccentColor: (color: AccentColorKey) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  theme: 'dark',
  accentColor: 'purple',

  setTheme: async (mode) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('jot-theme', mode);
      const { db } = await import('@/lib/db');
      await db.settings.put({ id: 'preferences', theme: mode, accentColor: get().accentColor }).catch(() => {});
    }
    set({ theme: mode });
  },

  setAccentColor: async (color) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('jot-accent', color);
      const { db } = await import('@/lib/db');
      await db.settings.put({ id: 'preferences', theme: get().theme, accentColor: color }).catch(() => {});
    }
    set({ accentColor: color });
  },
}));
