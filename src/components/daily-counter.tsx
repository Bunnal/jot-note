'use client';

import { CircleCheckBig } from 'lucide-react';

interface DailyCounterProps {
  count: number;
}

export function DailyCounter({ count }: DailyCounterProps) {
  if (count === 0) return null;

  return (
    <div className="flex items-center justify-center gap-1.5 py-4 text-sm">
      <CircleCheckBig className="w-4 h-4 text-[var(--jot-accent)]" />
      <span className="text-[var(--jot-accent)] font-medium">
        {count} done today
      </span>
    </div>
  );
}
