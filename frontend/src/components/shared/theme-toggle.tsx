'use client';

import { useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Hydration status never changes after mount, so nothing to subscribe to. */
const subscribe = () => () => {};

/**
 * Light/dark switch. `tone="light"` is for placement on the dark sidebar,
 * where the surrounding text is already light-on-dark.
 */
export function ThemeToggle({
  tone = 'default',
  className,
}: {
  tone?: 'default' | 'light';
  className?: string;
}) {
  const { resolvedTheme, setTheme } = useTheme();

  // The server cannot know the resolved theme, so render a stable placeholder
  // until after hydration rather than flashing the wrong icon. This returns
  // false while server-rendering and hydrating, then true on the client.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  // Every theme-dependent attribute must stay neutral until mounted, or the
  // server HTML and the first client render disagree and React reports a
  // hydration mismatch.
  const isDark = mounted && resolvedTheme === 'dark';
  const label = !mounted
    ? 'Toggle theme'
    : isDark
      ? 'Switch to light theme'
      : 'Switch to dark theme';

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex size-9 items-center justify-center rounded-lg border transition-colors',
        'focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
        tone === 'light'
          ? 'border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent'
          : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground',
        className
      )}
    >
      {!mounted ? (
        <span className="size-4" aria-hidden />
      ) : isDark ? (
        <Sun className="size-4" aria-hidden />
      ) : (
        <Moon className="size-4" aria-hidden />
      )}
    </button>
  );
}
