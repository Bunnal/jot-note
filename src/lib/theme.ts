import type { AccentColor, AccentColorKey } from '@/types';

export const ACCENT_COLORS: AccentColor[] = [
  { key: 'purple', label: 'Electric Purple', hex: '#8B5CF6', muted: 'rgba(139, 92, 246, 0.15)' },
  { key: 'blue', label: 'Ocean Blue', hex: '#3B82F6', muted: 'rgba(59, 130, 246, 0.15)' },
  { key: 'cyan', label: 'Cyan Breeze', hex: '#06B6D4', muted: 'rgba(6, 182, 212, 0.15)' },
  { key: 'green', label: 'Neon Emerald', hex: '#10B981', muted: 'rgba(16, 185, 129, 0.15)' },
  { key: 'yellow', label: 'Solar Yellow', hex: '#EAB308', muted: 'rgba(234, 179, 8, 0.15)' },
  { key: 'orange', label: 'Sunset Orange', hex: '#F97316', muted: 'rgba(249, 115, 22, 0.15)' },
  { key: 'pink', label: 'Hot Pink', hex: '#EC4899', muted: 'rgba(236, 72, 153, 0.15)' },
  { key: 'gray', label: 'Slate Gray', hex: '#64748B', muted: 'rgba(100, 116, 139, 0.15)' },
];

export const DEFAULT_ACCENT: AccentColorKey = 'purple';

/**
 * Applies accent color CSS custom properties to the document root.
 * Call this on mount and whenever the user changes their accent preference.
 */
export function applyAccentColor(key: AccentColorKey): void {
  const color = ACCENT_COLORS.find((c) => c.key === key);
  if (!color) return;

  const root = document.documentElement;
  root.style.setProperty('--jot-accent', color.hex);
  root.style.setProperty('--jot-accent-muted', color.muted);
}

/**
 * Applies theme mode (dark/light) to the document root.
 */
export function applyTheme(mode: 'dark' | 'light'): void {
  const root = document.documentElement;
  if (mode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}
