export type TaskSection = 'today' | 'this_week' | 'later';

export interface Task {
  id: string;
  title: string;
  section: TaskSection;
  isCompleted: boolean;
  tag: string | null;
  activityDate: string; // 'YYYY-MM-DD'
  completedAt: number | null;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
  syncStatus: 'pending' | 'synced' | 'conflict';
}

export type AccentColorKey =
  | 'purple'
  | 'blue'
  | 'cyan'
  | 'green'
  | 'yellow'
  | 'orange'
  | 'pink'
  | 'gray';

export interface AccentColor {
  key: AccentColorKey;
  label: string;
  hex: string;
  muted: string;
}

export type ThemeMode = 'dark' | 'light';
