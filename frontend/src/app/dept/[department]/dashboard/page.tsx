'use client';


import { useParams } from 'next/navigation';
import {
  Inbox,
  Loader2,
  CheckCircle2,
  ClipboardList,
  Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '@/components/shared/dashboard-shell';
import { RoleBadge } from '@/components/shared/role-badge';
import { DeptIcon } from '@/components/shared/dept-icon';
import { StatCard } from '@/components/shared/stat-card';
import { StaffComplaintList } from '@/components/shared/staff-complaint-list';
import { departmentBySlug } from '@/lib/mock-data';
import { STATUS_ORDER, STATUS_META } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { ComplaintStatus, DepartmentSlug } from '@/types';

export default function DepartmentDashboard() {
  const params = useParams<{ department: string }>();
  const slug = params.department as DepartmentSlug;
  const currentUser = {
  fullName: "Department Head",
};

const [complaints, setComplaints] = useState<any[]>([]);

const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | ComplaintStatus>('all');

  const dept = departmentBySlug[slug];
  useEffect(() => {

    async function loadComplaints() {

        try {

            const response = await fetch(
                "http://localhost:5000/api/complaints"
            );

            const data = await response.json();

            if (data.success) {

                setComplaints(data.complaints);

            }

        }

        catch (err) {

            console.error(err);

        }

        finally {

            setLoading(false);

        }

    }

    loadComplaints();

}, []);

  const deptComplaints = useMemo(() => {

    return complaints

        .filter((c) => {

            const backendDept =
                c.department
                    .toLowerCase()
                    .replace(/\s+/g, "-");

            return backendDept === slug;

        })

        .sort(

            (a, b) =>

                new Date(b.updatedAt).getTime()

                -

                new Date(a.updatedAt).getTime()

        );

}, [complaints, slug]);

  if (loading) {

  return <div className="p-6">Loading...</div>;

}

if (!dept) return null;

  const inProgress = deptComplaints.filter(
  c => c.status === "in_progress"
);

const closed = deptComplaints.filter(
  c => c.status === "resolved"
);

const unassigned = deptComplaints.filter(
  c => c.status === "submitted"
);

  const counts: Record<string, number> = { all: deptComplaints.length };
  for (const s of STATUS_ORDER)
    counts[s] = deptComplaints.filter((c) => {
  const status =
    c.status === "Pending"
      ? "submitted"
      : c.status === "In Progress"
      ? "in_progress"
      : c.status === "Verification"
      ? "verification"
      : c.status === "Resolved"
      ? "resolved"
      : c.status === "Reopened"
      ? "reopened"
      : c.status;

  return status === s;
}).length;

  const filtered =
  filter === "all"
    ? deptComplaints
    : deptComplaints.filter((c) => {
        const status =
          c.status === "Pending"
            ? "submitted"
            : c.status === "In Progress"
            ? "in_progress"
            : c.status === "Verification"
            ? "verification"
            : c.status === "Resolved"
            ? "resolved"
            : c.status === "Reopened"
            ? "reopened"
            : c.status;

        return status === filter;
      });

  const teamLoad = [

  {

    team: "Department",

    active: inProgress.length,

  },

];

  return (
    <div>
      <PageHeader
        title={`${dept.name} desk`}
        description={`Manage complaints assigned to ${dept.name}, ${currentUser.fullName.split(' ')[0]}.`}
        badge={null}
        actions={
          <span className="hidden items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 sm:flex">
            <DeptIcon slug={slug} className="size-5 text-primary" />
            <span className="text-sm font-semibold text-foreground">
              {dept.shortName}
            </span>
          </span>
        }
      />

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total" value={deptComplaints.length} icon={Inbox} />
        <StatCard
          label="Awaiting assignment"
          value={unassigned.length}
          icon={ClipboardList}
          accent="var(--status-submitted)"
        />
        <StatCard
          label="In progress"
          value={inProgress.length}
          icon={Loader2}
          accent="var(--status-progress)"
        />
        <StatCard
          label="Resolved"
          value={closed.length}
          icon={CheckCircle2}
          accent="var(--status-resolved)"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        {/* Queue */}
        <section className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-lg font-semibold text-foreground">
              Complaint queue
            </h2>
          </div>

          <div className="mb-4 flex flex-wrap gap-2">
            <Chip
              active={filter === 'all'}
              onClick={() => setFilter('all')}
              label="All"
              count={counts.all}
            />
            {STATUS_ORDER.map((s) => (
              <Chip
                key={s}
                active={filter === s}
                onClick={() => setFilter(s)}
                label={STATUS_META[s].label}
                count={counts[s]}
                color={STATUS_META[s].color}
              />
            ))}
          </div>

          <StaffComplaintList
  complaints={filtered.map((c) => ({

    id: c._id,

    reference: c._id.slice(-6).toUpperCase(),

    title: c.complaintType,

    citizenName: "Citizen",

    location: c.department,

    category: c.complaintType,

    description: c.description,

    createdAt: c.createdAt,

    updatedAt: c.updatedAt,

    department: c.department
      .toLowerCase()
      .replace(/\s+/g, "-"),

    priority:
      c.priority === "High"
        ? "high"
        : c.priority === "Medium"
        ? "medium"
        : "low",

    status:
  c.status === "Pending"
    ? "submitted"
    : c.status === "In Progress"
    ? "in_progress"
    : c.status === "Verification"
    ? "verification"
    : c.status === "Resolved"
    ? "resolved"
    : c.status === "Reopened"
    ? "reopened"
    : "submitted",

    resolutionImage: c.resolutionImage,

    resolutionRemarks: c.resolutionRemarks,

    reopenReason: c.reopenReason,

  })) as any}

  showCitizen

  emptyTitle="Queue is clear"

  emptyDescription="No complaints in this view right now."
/>
        </section>

        {/* Field teams */}
        <aside className="min-w-0 space-y-6">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <h3 className="mb-4 flex items-center gap-2 font-heading text-base font-semibold text-foreground">
              <Users className="size-4 text-primary" />
              Field team load
            </h3>
            <ul className="space-y-3">
              {teamLoad.map((t) => (
                <li key={t.team} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">
                    {t.team}
                  </span>
                  <span
                    className={cn(
                      'inline-flex min-w-7 justify-center rounded-full px-2 py-0.5 text-xs font-semibold',
                      t.active > 0
                        ? 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/30'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {t.active}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
              Active = assigned or in-progress complaints.
            </p>
          </div>

          {unassigned.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-400/30 dark:bg-amber-400/10">
              <p className="text-sm font-semibold text-amber-800 dark:text-amber-200">
                {unassigned.length} awaiting assignment
              </p>
              <p className="mt-1 text-xs text-amber-700 dark:text-amber-300/90">
                New complaints need a field team. Open one and assign it to get
                work moving.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  label,
  count,
  color,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
  color?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors',
        active
          ? 'border-primary bg-primary text-primary-foreground'
          : 'border-border bg-card text-muted-foreground hover:border-primary/30 hover:text-foreground'
      )}
    >
      {color && !active && (
        <span
          className="size-2 rounded-full"
          style={{ backgroundColor: color }}
          aria-hidden
        />
      )}
      {label}
      <span
        className={cn(
          'rounded-full px-1.5 text-xs font-semibold',
          active ? 'bg-white/20' : 'bg-muted'
        )}
      >
        {count}
      </span>
    </button>
  );
}
