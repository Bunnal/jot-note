'use client';

import { useTasks } from '@/hooks/use-tasks';
import { ViewSwitcher } from '@/components/view-switcher';
import { QuickCapture } from '@/components/quick-capture';
import { TaskList } from '@/components/task-list';
import { DailyCounter } from '@/components/daily-counter';
import { toast } from 'sonner';

export default function TodayPage() {
  const {
    todayTasks,
    completedTodayTasks: completedTasks,
    completedTodayCount: completedCount,
    addTask,
    toggleComplete,
    deleteTask,
  } = useTasks();

  function handleAdd(title: string) {
    addTask(title, 'today');
  }

  function handleDelete(id: string) {
    deleteTask(id);
    toast('Task deleted', {
      action: {
        label: 'Undo',
        onClick: async () => {
          // Phase 3 proper undo: remove deletedAt flag
          const { db } = await import('@/lib/db');
          await db.tasks.update(id, { deletedAt: null, syncStatus: 'pending' });
        },
      },
      duration: 5000,
    });
  }

  const today = new Date();
  const dateString = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  // Handle potential undefined from useLiveQuery during initial render
  const safeTodayTasks = todayTasks ?? [];
  const safeCompletedTasks = completedTasks ?? [];
  const safeCompletedCount = completedCount ?? 0;

  return (
    <div className="flex flex-col gap-5 pt-6">
      {/* View Switcher */}
      <ViewSwitcher />

      {/* Date Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Today</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{dateString}</p>
      </div>

      {/* Quick Capture Input */}
      <QuickCapture section="today" onSubmit={handleAdd} />

      {/* Active Tasks */}
      <TaskList
        tasks={safeTodayTasks}
        onToggle={toggleComplete}
        onDelete={handleDelete}
        emptyMessage="No tasks yet. Type above and press Enter."
      />

      {/* Completed Tasks (faded section) */}
      {safeCompletedTasks.length > 0 && (
        <div className="opacity-60">
          <TaskList
            tasks={safeCompletedTasks}
            onToggle={toggleComplete}
            onDelete={handleDelete}
          />
        </div>
      )}

      {/* Daily Counter */}
      <DailyCounter count={completedCount} />
    </div>
  );
}
