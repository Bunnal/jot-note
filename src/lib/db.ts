import Dexie, { type Table } from 'dexie';
import type { Task, ThemeMode, AccentColorKey } from '@/types';

export interface Settings {
  id: 'preferences';
  theme: ThemeMode;
  accentColor: AccentColorKey;
  safariPromptDismissed?: boolean;
}

export class JotDatabase extends Dexie {
  tasks!: Table<Task, string>;
  settings!: Table<Settings, string>;

  constructor() {
    super('JotDB');
    
    this.version(1).stores({
      tasks: 'id, activityDate, section, isCompleted, deletedAt, syncStatus, updatedAt',
      settings: 'id'
    });
  }
}

export const db = new JotDatabase();
