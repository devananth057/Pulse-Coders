'use client';

import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { scorePassword } from '@/lib/validators';

const LEVELS = [
  { label: 'Too weak', color: 'var(--destructive)' },
  { label: 'Weak', color: '#e0761e' },
  { label: 'Fair', color: '#d97706' },
  { label: 'Good', color: '#059669' },
  { label: 'Strong', color: 'var(--primary)' },
];

export function PasswordStrength({ password }: { password: string }) {
  const { score, checks } = scorePassword(password);
  const level = LEVELS[score];

  return (
    <div className="space-y-2" aria-live="polite">
      <div className="flex items-center gap-1.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <span
            key={i}
            className="h-1.5 flex-1 rounded-full bg-border transition-colors"
            style={i < score ? { backgroundColor: level.color } : undefined}
          />
        ))}
      </div>
      {password.length > 0 && (
        <div className="flex items-center justify-between">
          <span
            className="text-xs font-semibold"
            style={{ color: level.color }}
          >
            {level.label}
          </span>
        </div>
      )}
      <ul className="grid grid-cols-2 gap-x-3 gap-y-1">
        {checks.map((c) => (
          <li
            key={c.label}
            className={cn(
              'flex items-center gap-1.5 text-xs',
              c.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground'
            )}
          >
            {c.ok ? (
              <Check className="size-3.5 shrink-0" strokeWidth={3} aria-hidden />
            ) : (
              <X className="size-3.5 shrink-0 opacity-50" aria-hidden />
            )}
            {c.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
