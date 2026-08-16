'use client';

import { useState } from 'react';
import { MapPin, Clock, Settings2, Inbox } from 'lucide-react';
import type { Complaint } from '@/types';
import { departmentBySlug } from '@/lib/mock-data';
import { DeptIcon } from './dept-icon';
import { StatusBadge, PriorityBadge } from './status-badge';
import { StatusPipeline } from './status-pipeline';
import { ManageComplaintDialog } from './manage-complaint-dialog';
import { EmptyState } from './empty-state';
import { Button } from '@/components/ui/button';
import { fromNow } from '@/lib/format';

export function StaffComplaintList({
  complaints,
  showDepartment = false,
  showCitizen = true,
  emptyTitle = 'No complaints here',
  emptyDescription = 'Complaints matching this view will appear here.',
}: {
  complaints: Complaint[];
  showDepartment?: boolean;
  showCitizen?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  const [active, setActive] = useState<Complaint | null>(null);
  const [open, setOpen] = useState(false);

  function manage(c: Complaint) {
    setActive(c);
    setOpen(true);
  }

  if (complaints.length === 0) {
    return (
      <EmptyState icon={Inbox} title={emptyTitle} description={emptyDescription} />
    );
  }

  return (
    <>
      <ul className="space-y-3">
        {complaints.map((c) => {
          const dept = departmentBySlug[c.department] ?? {
  shortName: c.location,
};
          return (
            <li
              key={c.id}
              className="rounded-2xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary">
                    <DeptIcon slug={c.department} className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-mono text-xs font-medium text-muted-foreground">
                        {c.reference}
                      </span>
                      {showDepartment && (
                        <>
                          <span className="text-muted-foreground/40">·</span>
                          <span className="text-xs font-medium text-muted-foreground">
                            {dept.shortName}
                          </span>
                        </>
                      )}
                      <PriorityBadge priority={c.priority} />
                    </div>
                    <h3 className="mt-0.5 truncate font-heading text-sm font-semibold text-foreground">
                      {c.title}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3.5" /> {c.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3.5" /> {fromNow(c.updatedAt)}
                      </span>
                      {showCitizen && (
                        <span className="font-medium text-foreground/70">
                          {c.citizenName}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 lg:shrink-0">
                  <div className="hidden w-56 md:block">
                    <StatusPipeline status={c.status} size="sm" showLabels={false} />
                  </div>
                  <StatusBadge status={c.status} />
                  <Button
                    size="sm"
                    variant="outline"
                    // Comfortable thumb target on phones; stays compact on the
                    // dense desktop queue.
                    className="h-9 shrink-0 sm:h-7"
                    onClick={() => {

  console.log(c);

  manage(c);

}}
                  >
                    <Settings2 className="size-4" />
                    Manage
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <ManageComplaintDialog
  complaint={active as any}
  open={open}
  onOpenChange={setOpen}
/>
    </>
  );
}
