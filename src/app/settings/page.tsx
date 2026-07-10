'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, Sun, Moon, Download, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AccentPicker } from '@/components/accent-picker';
import { AuthCard } from '@/components/auth-card';
import { useUIStore } from '@/store/ui-store';
import { applyTheme } from '@/lib/theme';
import type { ThemeMode } from '@/types';

export default function SettingsPage() {
  const router = useRouter();
  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);

  function handleThemeChange(mode: ThemeMode) {
    setTheme(mode);
    applyTheme(mode);
  }

  async function handleExport() {
    try {
      const { db } = await import('@/lib/db');
      const allTasks = await db.tasks.toArray();
      const dataStr = JSON.stringify(allTasks, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
      
      const exportFileDefaultName = `jot-backup-${new Date().toISOString().split('T')[0]}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
      
      toast.success('Data exported successfully');
    } catch (e) {
      toast.error('Failed to export data');
    }
  }

  async function handleClearData() {
    if (confirm('Are you sure you want to delete all local data? This cannot be undone.')) {
      try {
        const { db } = await import('@/lib/db');
        await db.tasks.clear();
        toast.success('All local data cleared');
      } catch (e) {
        toast.error('Failed to clear data');
      }
    }
  }

  return (
    <div className="flex flex-col gap-6 pt-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="p-1.5 -ml-1.5 rounded-lg hover:bg-muted transition-colors cursor-pointer"
          aria-label="Go back"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold">Settings</h1>
      </div>

      {/* Appearance */}
      <section>
        <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mb-3">
          Appearance
        </h2>
        <div className="glass-card flex p-1">
          <button
            onClick={() => handleThemeChange('light')}
            className={`
              flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg
              text-sm font-medium transition-all duration-200 cursor-pointer
              ${theme === 'light'
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground hover:text-foreground'
              }
            `}
          >
            <Sun className="w-4 h-4" />
            Light
          </button>
          <button
            onClick={() => handleThemeChange('dark')}
            className={`
              flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg
              text-sm font-medium transition-all duration-200 cursor-pointer
              ${theme === 'dark'
                ? 'bg-muted text-foreground'
                : 'text-muted-foreground hover:text-foreground'
              }
            `}
          >
            <Moon className="w-4 h-4" />
            Dark
          </button>
        </div>
      </section>

      {/* Accent Color */}
      <section>
        <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mb-3">
          Accent Color Picker
        </h2>
        <AccentPicker />
      </section>

      {/* Account */}
      <section>
        <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mb-3">
          Account
        </h2>
        <AuthCard />
      </section>

      {/* Data */}
      <section>
        <h2 className="text-xs font-semibold tracking-widest text-muted-foreground uppercase mb-3">
          Data
        </h2>
        <div className="flex flex-col">
          <button
            onClick={handleExport}
            className="
              flex items-center justify-between py-3.5 px-1
              text-sm text-foreground hover:text-[var(--jot-accent)]
              transition-colors cursor-pointer border-b border-border
            "
          >
            Export Data
            <Download className="w-4 h-4 text-muted-foreground" />
          </button>
          <button
            onClick={handleClearData}
            className="
              flex items-center justify-between py-3.5 px-1
              text-sm text-destructive hover:opacity-80
              transition-colors cursor-pointer
            "
          >
            Clear All Data
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Privacy Policy Link */}
      <div className="pt-2 pb-4 text-center">
        <a
          href="/privacy"
          className="text-xs text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4"
        >
          Privacy Policy
        </a>
      </div>
    </div>
  );
}
