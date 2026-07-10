'use client';

import { Check } from 'lucide-react';
import { ACCENT_COLORS, applyAccentColor } from '@/lib/theme';
import { useUIStore } from '@/store/ui-store';
import type { AccentColorKey } from '@/types';

export function AccentPicker() {
  const accentColor = useUIStore((s) => s.accentColor);
  const setAccentColor = useUIStore((s) => s.setAccentColor);

  function handleSelect(key: AccentColorKey) {
    setAccentColor(key);
    applyAccentColor(key);
  }

  return (
    <div className="glass-card p-4">
      <div className="flex items-center justify-center gap-3 flex-wrap">
        {ACCENT_COLORS.map((color) => {
          const isActive = accentColor === color.key;
          return (
            <button
              key={color.key}
              onClick={() => handleSelect(color.key)}
              className="
                relative w-9 h-9 rounded-full transition-transform duration-200
                hover:scale-110 active:scale-95 cursor-pointer
              "
              style={{ backgroundColor: color.hex }}
              aria-label={color.label}
              aria-pressed={isActive}
            >
              {isActive && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Check className="w-4 h-4 text-white drop-shadow-md" strokeWidth={3} />
                </div>
              )}
              {isActive && (
                <div
                  className="absolute -inset-1 rounded-full border-2"
                  style={{ borderColor: color.hex }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
