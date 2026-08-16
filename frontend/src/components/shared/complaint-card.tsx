import Link from 'next/link';
import { MapPin, Clock, ArrowRight } from 'lucide-react';
import type { Complaint } from '@/types';
import { departmentBySlug } from '@/lib/mock-data';
import { DeptIcon } from './dept-icon';
import { StatusBadge, PriorityBadge } from './status-badge';
import { StatusPipeline } from './status-pipeline';
import { fromNow } from '@/lib/format';
import { cn } from '@/lib/utils';

export function ComplaintCard({
  complaint,
  href,
  showCitizen = false,
  className,
}: {
  complaint: Complaint;
  href?: string;
  showCitizen?: boolean;
  className?: string;
}) {
  const dept = departmentBySlug[complaint.department];
  const Wrapper = href ? Link : 'div';
  const wrapperProps = href ? { href } : {};

  return (
    <Wrapper
      {...(wrapperProps as { href: string })}
      className={cn(
        // min-w-0: as a grid item this would otherwise be floored at its
        // min-content width (inflated by the truncating title) and overflow.
        'group block min-w-0 rounded-2xl border border-border bg-card p-4 shadow-sm transition-all sm:p-5',
        href && 'hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary">
            <DeptIcon slug={complaint.department ?? ""} className="size-5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-mono text-xs font-medium text-muted-foreground">
                {complaint.reference}
              </span>
              <span className="text-muted-foreground/50" aria-hidden>
                ·
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                {dept?.shortName ?? "Unknown"}
              </span>
            </div>
            <h3 className="mt-0.5 truncate font-heading text-sm font-semibold text-foreground">
              {complaint.title}
            </h3>
          </div>
        </div>
        <PriorityBadge priority={complaint.priority} />
      </div>

      <div className="mt-4">
        <StatusPipeline status={complaint.status} size="sm" showLabels={false} />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" aria-hidden />
            {complaint.location}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden />
            {fromNow(complaint.updatedAt)}
          </span>
          {showCitizen && (
            <span className="font-medium text-foreground/70">
              {complaint.citizenName}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={complaint.status} />
          {href && (
            <ArrowRight
              className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
              aria-hidden
            />
          )}
        </div>
      </div>
    </Wrapper>
  );
}
