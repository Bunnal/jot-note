'use client';

import { useRef } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { useDrag } from '@use-gesture/react';
import { Check } from 'lucide-react';
import type { Task } from '@/types';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

const SWIPE_THRESHOLD = 80;

export function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);

  // Background reveal colors based on swipe direction
  const rightBg = useTransform(x, [0, SWIPE_THRESHOLD], ['rgba(16,185,129,0)', 'rgba(16,185,129,0.2)']);
  const leftBg = useTransform(x, [-SWIPE_THRESHOLD, 0], ['rgba(239,68,68,0.2)', 'rgba(239,68,68,0)']);

  const bind = useDrag(
    ({ movement: [mx], last, cancel, direction: [dx] }) => {
      // Don't allow swipe near left edge (browser back gesture zone)
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        if (rect.left < 20 && dx < 0) {
          cancel();
          return;
        }
      }

      if (!last) {
        // Clamp drag within bounds
        const clamped = Math.max(-SWIPE_THRESHOLD * 1.3, Math.min(SWIPE_THRESHOLD * 1.3, mx));
        x.set(clamped);
        return;
      }

      // Handle swipe completion
      if (mx > SWIPE_THRESHOLD) {
        onToggle(task.id);
      } else if (mx < -SWIPE_THRESHOLD) {
        onDelete(task.id);
      }

      // Animate back to center
      x.set(0);
    },
    { axis: 'x', filterTaps: true }
  );

  return (
    <div ref={containerRef} className="relative overflow-hidden">
      {/* Swipe background indicators */}
      <motion.div
        className="absolute inset-0 flex items-center px-4 rounded-xl"
        style={{ backgroundColor: rightBg }}
      >
        <Check className="w-5 h-5 text-emerald-500" />
      </motion.div>
      <motion.div
        className="absolute inset-0 flex items-center justify-end px-4 rounded-xl"
        style={{ backgroundColor: leftBg }}
      >
        <span className="text-sm text-red-400 font-medium">Delete</span>
      </motion.div>

      {/* Task content */}
      <motion.div
        {...(bind() as any)}
        style={{ x, touchAction: 'pan-y' }}
        className="relative flex items-start gap-3 py-3 px-1 bg-background cursor-grab active:cursor-grabbing"
      >
        {/* Custom checkbox */}
        <button
          onClick={() => onToggle(task.id)}
          className={`
            mt-0.5 w-5 h-5 rounded-md border-2 shrink-0
            flex items-center justify-center transition-all duration-200
            ${task.isCompleted
              ? 'bg-[var(--jot-accent)] border-[var(--jot-accent)]'
              : 'border-muted-foreground/40 hover:border-[var(--jot-accent)]'
            }
          `}
          aria-label={task.isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
        >
          {task.isCompleted && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
            >
              <Check className="w-3 h-3 text-white" strokeWidth={3} />
            </motion.div>
          )}
        </button>

        {/* Title and tag */}
        <div className="flex-1 min-w-0">
          <p
            className={`text-sm leading-relaxed transition-all duration-200 ${
              task.isCompleted ? 'task-completed' : 'text-foreground'
            }`}
          >
            {task.title}
          </p>
          {task.tag && (
            <span className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
              <span
                className="inline-block w-2 h-2 rounded-full"
                style={{ backgroundColor: 'var(--jot-accent)' }}
              />
              {task.tag}
            </span>
          )}
        </div>
      </motion.div>

      {/* Bottom separator */}
      <div className="ml-9 border-b border-border" />
    </div>
  );
}
