'use client';

import { useEffect } from 'react';
import { useUIStore } from '@/store/ui-store';
import { applyAccentColor, applyTheme } from '@/lib/theme';
import type { AccentColorKey, ThemeMode } from '@/types';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const setTheme = useUIStore((s) => s.setTheme);
  const setAccentColor = useUIStore((s) => s.setAccentColor);

  useEffect(() => {
    // Restore saved preferences on mount
    const savedTheme = (localStorage.getItem('jot-theme') as ThemeMode) || 'dark';
    const savedAccent = (localStorage.getItem('jot-accent') as AccentColorKey) || 'purple';

    setTheme(savedTheme);
    setAccentColor(savedAccent);
    applyTheme(savedTheme);
    applyAccentColor(savedAccent);
  }, [setTheme, setAccentColor]);

  // Apply dark class immediately via script to prevent flash
  useEffect(() => {
    const savedTheme = localStorage.getItem('jot-theme') || 'dark';
    applyTheme(savedTheme as ThemeMode);
  }, []);

  return <>{children}</>;
}
