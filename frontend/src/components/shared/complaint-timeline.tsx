import { STATUS_META } from '@/lib/constants';
import { formatDateTime } from '@/lib/format';
import type { ComplaintEvent } from '@/types';

export function ComplaintTimeline({ events }: { events: ComplaintEvent[] }) {
  return (
    <ol className="relative space-y-6 border-l-2 border-border pl-6">
      {events.map((e, i) => {
        const meta = STATUS_META[e.status];
        const isLatest = i === events.length - 1;
        return (
          <li key={e.id} className="relative">
            <span
              className="absolute -left-[1.9rem] top-0.5 flex size-4 items-center justify-center rounded-full ring-4 ring-background"
              style={{ backgroundColor: meta.color }}
              aria-hidden
            >
              {isLatest && (
                <span className="size-4 animate-ping rounded-full opacity-40" style={{ backgroundColor: meta.color }} />
              )}
            </span>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span
                className="text-sm font-semibold"
                style={{ color: meta.color }}
              >
                {meta.label}
              </span>
              <span className="text-xs text-muted-foreground">
                · {formatDateTime(e.at)}
              </span>
            </div>
            <p className="mt-0.5 text-sm text-foreground">{e.note}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">by {e.actor}</p>
          </li>
        );
      })}
    </ol>
  );
}
