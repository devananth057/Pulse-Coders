'use client';

import Link from 'next/link';
import {
  Inbox,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  ArrowRight,
  Users,
  ShieldCheck,
  BarChart3,
} from 'lucide-react';
import { useStore } from '@/lib/store';
import { PageHeader } from '@/components/shared/dashboard-shell';
import { RoleBadge } from '@/components/shared/role-badge';
import { StatCard } from '@/components/shared/stat-card';
import { StaffComplaintList } from '@/components/shared/staff-complaint-list';
import { DeptIcon } from '@/components/shared/dept-icon';
import { resolutionStats, countByDepartment } from '@/lib/analytics';
import { departmentBySlug } from '@/lib/mock-data';

export default function AdminDashboard() {
  const { currentUser, state } = useStore();
  if (!currentUser) return null;

  const { complaints, citizens, staff } = state;
  const stats = resolutionStats(complaints);
  const byDept = countByDepartment(complaints);

  const attention = [...complaints]
    .filter((c) => c.status !== 'resolved')
    .sort((a, b) => {
      const urgent = (x: typeof a) => (x.priority === 'urgent' ? 1 : 0);
      return urgent(b) - urgent(a) || a.updatedAt.localeCompare(b.updatedAt);
    })
    .slice(0, 5);

  return (
    <div>
      <PageHeader
        title="System overview"
        description="A live pulse on complaints, departments, and accounts across CivicPulse."
        badge={<RoleBadge user={currentUser} />}
        actions={
          <div className="hidden gap-2 sm:flex">
            <QuickLink href="/admin/staff" icon={ShieldCheck} label="Staff" />
            <QuickLink href="/admin/analytics" icon={BarChart3} label="Analytics" />
          </div>
        }
      />

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total complaints" value={stats.total} icon={Inbox} />
        <StatCard
          label="Open"
          value={stats.open}
          icon={Loader2}
          accent="var(--status-progress)"
        />
        <StatCard
          label="Resolution rate"
          value={`${stats.rate}%`}
          icon={CheckCircle2}
          accent="var(--status-resolved)"
          hint={`${stats.closed} closed`}
        />
        <StatCard
          label="Urgent open"
          value={stats.urgent}
          icon={AlertTriangle}
          accent="var(--destructive)"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {/* Needs attention */}
        <section className="min-w-0">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-lg font-semibold text-foreground">
              Needs attention
            </h2>
            <Link
              href="/admin/complaints"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              All complaints
              <ArrowRight className="size-4" />
            </Link>
          </div>
          <StaffComplaintList
            complaints={attention}
            showDepartment
            emptyTitle="All clear"
            emptyDescription="No open complaints need attention right now."
          />
        </section>

        {/* Side column */}
        <aside className="min-w-0 space-y-6">
          {/* Accounts */}
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/admin/citizens"
              className="rounded-2xl border border-border bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30"
            >
              <Users className="size-5 text-primary" />
              <p className="mt-2 font-heading text-2xl font-bold text-foreground">
                {citizens.length}
              </p>
              <p className="text-xs text-muted-foreground">Citizens</p>
            </Link>
            <Link
              href="/admin/staff"
              className="rounded-2xl border border-border bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30"
            >
              <ShieldCheck className="size-5 text-primary" />
              <p className="mt-2 font-heading text-2xl font-bold text-foreground">
                {staff.length}
              </p>
              <p className="text-xs text-muted-foreground">Staff accounts</p>
            </Link>
          </div>

          {/* Departments */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-heading text-base font-semibold text-foreground">
                By department
              </h3>
              <Link
                href="/admin/departments"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Manage
              </Link>
            </div>
            <ul className="space-y-3">
              {byDept.map((d) => {
                const dept = departmentBySlug[d.slug];
                const pct = d.total === 0 ? 0 : Math.round((d.resolved / d.total) * 100);
                return (
                  <li key={d.slug}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="inline-flex items-center gap-2 font-medium text-foreground">
                        <DeptIcon slug={d.slug} className="size-4 text-primary" />
                        {dept.shortName}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {d.resolved}/{d.total} resolved
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

function QuickLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-semibold text-foreground transition-colors hover:border-primary/40"
    >
      <Icon className="size-4 text-primary" />
      {label}
    </Link>
  );
}
