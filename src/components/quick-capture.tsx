'use client';

import { useState, useRef } from 'react';
import { Plus } from 'lucide-react';
import type { TaskSection } from '@/types';

interface QuickCaptureProps {
  section: TaskSection;
  placeholder?: string;
  onSubmit: (title: string) => void;
}

export function QuickCapture({ section, placeholder, onSubmit }: QuickCaptureProps) {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const defaultPlaceholder =
    section === 'today' ? "What's on your mind?" : 'I need to...';

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && value.trim()) {
      e.preventDefault();
      onSubmit(value.trim());
      setValue('');
      // Keep focus for rapid capture
      inputRef.current?.focus();
    }
  }

  return (
    <div className="glass-card flex items-center gap-3 px-4 py-3.5">
      <Plus className="w-5 h-5 text-muted-foreground shrink-0" />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder ?? defaultPlaceholder}
        className="
          flex-1 bg-transparent text-foreground placeholder:text-muted-foreground
          text-sm font-medium focus:outline-none
        "
        autoComplete="off"
        spellCheck={false}
      />
      <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-1 rounded-md bg-muted text-muted-foreground text-[10px] font-mono border border-border">
        ↵ Enter
      </kbd>
    </div>
  );
}
