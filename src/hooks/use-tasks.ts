'use client';

import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import type { Task, TaskSection } from '@/types';

function uuid(): string {
  return crypto.randomUUID();
}

function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function useTasks() {
  const today = todayISO();

  // Queries
  const todayTasks = useLiveQuery(
    () =>
      db.tasks
        .where('activityDate')
        .equals(today)
        .filter((t) => t.section === 'today' && !t.isCompleted && t.deletedAt === null)
        .reverse()
        .sortBy('createdAt'),
    [],
    []
  );

  const completedTodayTasks = useLiveQuery(
    () =>
      db.tasks
        .where('activityDate')
        .equals(today)
        .filter((t) => t.section === 'today' && t.isCompleted && t.deletedAt === null)
        .reverse()
        .sortBy('completedAt'),
    [],
    []
  );

  const thisWeekTasks = useLiveQuery(
    () =>
      db.tasks
        .filter((t) => t.section === 'this_week' && !t.isCompleted && t.deletedAt === null)
        .reverse()
        .sortBy('createdAt'),
    [],
    []
  );

  const laterTasks = useLiveQuery(
    () =>
      db.tasks
        .filter((t) => t.section === 'later' && !t.isCompleted && t.deletedAt === null)
        .reverse()
        .sortBy('createdAt'),
    [],
    []
  );

  const completedTodayCount = useLiveQuery(
    async () => {
      const count = await db.tasks
        .where('activityDate')
        .equals(today)
        .filter((t) => t.isCompleted && t.deletedAt === null)
        .count();
      return count;
    },
    [],
    0
  );

  // Mutations
  const addTask = async (title: string, section: TaskSection, tag: string | null = null) => {
    const now = Date.now();
    const newTask: Task = {
      id: uuid(),
      title,
      section,
      isCompleted: false,
      tag,
      activityDate: todayISO(),
      completedAt: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
      syncStatus: 'pending',
    };
    await db.tasks.add(newTask);
  };

  const toggleComplete = async (id: string) => {
    const task = await db.tasks.get(id);
    if (!task) return;

    await db.tasks.update(id, {
      isCompleted: !task.isCompleted,
      completedAt: !task.isCompleted ? Date.now() : null,
      updatedAt: Date.now(),
      syncStatus: 'pending',
    });
  };

  const deleteTask = async (id: string) => {
    // Soft delete
    await db.tasks.update(id, {
      deletedAt: Date.now(),
      updatedAt: Date.now(),
      syncStatus: 'pending',
    });
  };

  return {
    todayTasks,
    completedTodayTasks,
    thisWeekTasks,
    laterTasks,
    completedTodayCount,
    addTask,
    toggleComplete,
    deleteTask,
  };
}
