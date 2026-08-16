import { cn } from '@/lib/utils';
import { STATUS_META, PRIORITY_META } from '@/lib/constants';
import type { ComplaintPriority, ComplaintStatus } from '@/types';

export function StatusBadge({
  status,
  className,
  withDot = true,
}: {
  status: ComplaintStatus;
  className?: string;
  withDot?: boolean;
}) {
  console.log("StatusBadge received:", status);
console.log("Available:", Object.keys(STATUS_META));

const meta = STATUS_META[status];

if (!meta) {
  console.error("Invalid status:", status);
  return null;
}
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset',
        meta.tint,
        className
      )}
    >
      {withDot && (
        <span
          className="size-1.5 rounded-full"
          style={{ backgroundColor: meta.color }}
          aria-hidden
        />
      )}
      {meta.label}
    </span>
  );
}

export function PriorityBadge({
  priority,
  className,
}: {
  priority: ComplaintPriority;
  className?: string;
}) {
  const meta = PRIORITY_META[priority];
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset',
        meta.tint,
        className
      )}
    >
      {meta.label}
    </span>
  );
}
