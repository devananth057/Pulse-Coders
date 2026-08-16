'use client';

import Link from 'next/link';
import { Users, ArrowUpRight, CircleUserRound } from 'lucide-react';
import { useStore } from '@/lib/store';
import { PageHeader } from '@/components/shared/dashboard-shell';
import { DeptIcon } from '@/components/shared/dept-icon';
import { departments } from '@/lib/mock-data';
import { countByDepartment } from '@/lib/analytics';
import { initials } from '@/lib/format';

export default function AdminDepartments() {
  const { state } = useStore();
  const stats = countByDepartment(state.complaints);

  return (
    <div>
      <PageHeader
        title="Departments"
        description="The four service departments, their heads, and current workload."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        {departments.map((d) => {
          const s = stats.find((x) => x.slug === d.slug)!;
          const head = state.staff.find((m) => m.id === d.headId);
          const pct = s.total === 0 ? 0 : Math.round((s.resolved / s.total) * 100);
          return (
            <div
              key={d.slug}
              className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
            >
              <div className="flex items-start gap-4 border-b border-border p-5">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary/8 text-primary">
                  <DeptIcon slug={d.slug} className="size-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-heading text-lg font-semibold text-foreground">
                    {d.name}
                  </h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {d.description}
                  </p>
                </div>
                <Link
                  href={`/dept/${d.slug}/dashboard`}
                  className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:border-primary/40"
                >
                  View
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-3 divide-x divide-border border-b border-border text-center">
                <Stat label="Total" value={s.total} />
                <Stat label="Open" value={s.open} />
                <Stat label="Resolved" value={`${pct}%`} />
              </div>

              <div className="space-y-4 p-5">
                {/* Head */}
                <div className="flex items-center gap-3">
                  {head ? (
                    <>
                      <span
                        className="flex size-9 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: head.avatarColor }}
                      >
                        {initials(head.fullName)}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {head.fullName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Department Head · {head.email}
                        </p>
                      </div>
                    </>
                  ) : (
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CircleUserRound className="size-5" />
                      No head assigned
                    </p>
                  )}
                </div>

                {/* Field teams */}
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    <Users className="size-3.5" />
                    Field teams
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {d.fieldTeams.map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="py-3">
      <p className="font-heading text-xl font-bold text-foreground">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
