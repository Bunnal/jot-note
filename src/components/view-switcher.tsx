'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Calendar, ClipboardList } from 'lucide-react';

const VIEWS = [
  { href: '/', label: 'Today', icon: Calendar },
  { href: '/plan', label: 'Plan', icon: ClipboardList },
] as const;

export function ViewSwitcher() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="flex gap-1 p-1 rounded-xl bg-muted/50 w-fit">
      {VIEWS.map((view) => {
        const isActive =
          view.href === '/'
            ? pathname === '/'
            : pathname.startsWith(view.href);
        const Icon = view.icon;

        return (
          <button
            key={view.href}
            onClick={() => router.push(view.href)}
            className={`
              flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium
              transition-all duration-200 cursor-pointer
              ${isActive
                ? 'bg-[var(--jot-accent)] text-white shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }
            `}
            aria-current={isActive ? 'page' : undefined}
          >
            <Icon className="w-4 h-4" />
            {view.label}
          </button>
        );
      })}
    </div>
  );
}
