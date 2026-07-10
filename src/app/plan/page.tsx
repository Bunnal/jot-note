'use client';

import { useTasks } from '@/hooks/use-tasks';
import { ViewSwitcher } from '@/components/view-switcher';
import { QuickCapture } from '@/components/quick-capture';
import { TaskList } from '@/components/task-list';
import { CollapsibleSection } from '@/components/collapsible-section';
import { toast } from 'sonner';

export default function PlanPage() {
  const {
    thisWeekTasks,
    laterTasks,
    addTask,
    toggleComplete,
    deleteTask,
  } = useTasks();

  function handleAdd(title: string) {
    // Default new plan items to "this_week"
    addTask(title, 'this_week');
  }

  function handleDelete(id: string) {
    deleteTask(id);
    toast('Task deleted', {
      action: {
        label: 'Undo',
        onClick: async () => {
          const { db } = await import('@/lib/db');
          await db.tasks.update(id, { deletedAt: null, syncStatus: 'pending' });
        },
      },
      duration: 5000,
    });
  }

  const safeWeekTasks = thisWeekTasks ?? [];
  const safeLaterTasks = laterTasks ?? [];

  return (
    <div className="flex flex-col gap-5 pt-6">
      {/* View Switcher */}
      <ViewSwitcher />

      {/* Quick Capture — Plan variant */}
      <QuickCapture section="this_week" onSubmit={handleAdd} />

      {/* This Week */}
      <CollapsibleSection title="This Week">
        <TaskList
          tasks={safeWeekTasks}
          onToggle={toggleComplete}
          onDelete={handleDelete}
          emptyMessage="Nothing planned this week."
        />
      </CollapsibleSection>

      {/* Later */}
      <CollapsibleSection title="Later">
        <TaskList
          tasks={safeLaterTasks}
          onToggle={toggleComplete}
          onDelete={handleDelete}
          emptyMessage="Nothing for later."
        />
      </CollapsibleSection>
    </div>
  );
}
