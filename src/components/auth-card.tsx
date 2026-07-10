'use client';

import { RefreshCw, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

export function AuthCard() {
  function handleAuth() {
    toast('Coming soon', {
      description: 'Your data is safely stored locally on this device.',
    });
  }

  return (
    <div className="glass-card p-5">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 p-2 rounded-lg bg-muted">
          <RefreshCw className="w-5 h-5 text-muted-foreground" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">
            Sign in to sync across devices
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Your tasks will stay in sync on all your devices.
          </p>
        </div>
      </div>
      <button
        onClick={handleAuth}
        className="
          mt-4 w-full flex items-center justify-center gap-2
          px-4 py-2.5 rounded-lg text-sm font-semibold tracking-wide
          bg-[var(--jot-accent-muted)] text-[var(--jot-accent)]
          border border-[var(--jot-accent)]/20
          hover:bg-[var(--jot-accent)]/20 transition-colors
          cursor-pointer uppercase
        "
      >
        Authenticate
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}
