import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';
import { STATUS_ORDER, STATUS_META } from '@/lib/constants';
import type { ComplaintStatus } from '@/types';

/**
 * The signature CivicPulse motif: the five-stage complaint lifecycle rendered
 * as a connected-node tracker. Order carries real meaning here, so the visual
 * sequence encodes exactly where a complaint stands.
 */
export function StatusPipeline({
  status,
  className,
  size = 'md',
  showLabels = true,
}: {
  status: ComplaintStatus;
  className?: string;
  size?: 'sm' | 'md';
  showLabels?: boolean;
}) {console.log("Pipeline received status:", status);

console.log("Available STATUS_META keys:", Object.keys(STATUS_META));

const activeIndex = STATUS_ORDER.indexOf(status);
  const node = size === 'sm' ? 'size-5' : 'size-8';
  const icon = size === 'sm' ? 'size-3' : 'size-4';

  if (!STATUS_META[status]) {

  console.error("Unknown status:", status);

  return (
    <div className="text-red-500 text-xs">
      Unknown status: {String(status)}
    </div>
  );

}

  return (
    <ol
      className={cn('flex w-full items-start', className)}
      aria-label={`Status: ${STATUS_META[status].label}`}
    >
      {STATUS_ORDER.map((s, i) => {
        const done = i < activeIndex;
        const current = i === activeIndex;
        const meta = STATUS_META[s];
        const color = meta.color;
        const isLast = i === STATUS_ORDER.length - 1;

        return (
          <li
            key={s}
            className={cn(
              'relative flex min-w-0 flex-col items-center',
              !isLast && 'flex-1'
            )}
          >
            <div className="flex w-full items-center">
              {/* Node */}
              <span
                className={cn(
                  'z-10 flex shrink-0 items-center justify-center rounded-full border-2 font-semibold transition-colors',
                  node,
                  done && 'text-white',
                  current && 'text-white shadow-sm',
                  !done && !current && 'border-border bg-card text-muted-foreground'
                )}
                style={
                  done || current
                    ? { backgroundColor: color, borderColor: color }
                    : undefined
                }
                aria-current={current ? 'step' : undefined}
              >
                {done ? (
                  <Check className={icon} strokeWidth={3} aria-hidden />
                ) : current ? (
                  <span
                    className={cn(
                      'rounded-full bg-white',
                      size === 'sm' ? 'size-1.5' : 'size-2'
                    )}
                  />
                ) : (
                  <span className="text-[10px]">{i + 1}</span>
                )}
              </span>

              {/* Connector */}
              {!isLast && (
                <span
                  className="h-0.5 flex-1 rounded-full"
                  style={{
                    backgroundColor: i < activeIndex ? color : 'var(--border)',
                  }}
                  aria-hidden
                />
              )}
            </div>

            {showLabels && (
              <span
                className={cn(
                  'mt-1.5 max-w-[4.5rem] text-center text-[10px] font-medium leading-tight sm:max-w-none sm:text-xs',
                  current
                    ? 'text-foreground'
                    : done
                      ? 'text-foreground/70'
                      : 'text-muted-foreground'
                )}
              >
                {meta.label}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
