'use client';

import { usePathname, useRouter } from 'next/navigation';
import { Plus, LayoutGrid, Settings } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', icon: Plus, label: 'Today' },
  { href: '/plan', icon: LayoutGrid, label: 'Plan' },
  { href: '/settings', icon: Settings, label: 'Settings' },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 pb-safe">
      <div className="mx-auto max-w-lg border-t border-border bg-background/80 backdrop-blur-xl">
        <div className="flex items-center justify-around py-2">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            const isCenter = item.href === '/plan';

            return (
              <button
                key={item.href}
                onClick={() => router.push(item.href)}
                className={`
                  flex flex-col items-center gap-0.5 transition-colors duration-200
                  ${isCenter ? 'relative -mt-4' : ''}
                  ${isActive ? 'text-[var(--jot-accent)]' : 'text-muted-foreground hover:text-foreground'}
                `}
                aria-label={item.label}
                aria-current={isActive ? 'page' : undefined}
              >
                {isCenter ? (
                  <div
                    className={`
                      flex items-center justify-center w-12 h-12 rounded-full
                      transition-all duration-200
                      ${isActive
                        ? 'bg-[var(--jot-accent)] text-white shadow-lg shadow-[var(--jot-accent-muted)]'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80'
                      }
                    `}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                ) : (
                  <>
                    <Icon className="w-5 h-5" />
                    <span className="text-[10px] font-medium">{item.label}</span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
