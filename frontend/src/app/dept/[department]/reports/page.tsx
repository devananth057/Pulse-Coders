'use client';

import { useMemo } from 'react';
import { useParams } from 'next/navigation';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { Gauge, Clock, CheckCircle2 } from 'lucide-react';
import { useStore } from '@/lib/store';
import { PageHeader } from '@/components/shared/dashboard-shell';
import { StatCard } from '@/components/shared/stat-card';
import { departmentBySlug } from '@/lib/mock-data';
import { countByStatus, resolutionStats } from '@/lib/analytics';
import { differenceInHours, parseISO } from 'date-fns';
import type { DepartmentSlug } from '@/types';

export default function DepartmentReports() {
  const params = useParams<{ department: string }>();
  const slug = params.department as DepartmentSlug;
  const { state } = useStore();
  const dept = departmentBySlug[slug];

  const complaints = useMemo(
    () => state.complaints.filter((c) => c.department === slug),
    [state.complaints, slug]
  );

  const stats = resolutionStats(complaints);
  const byStatus = countByStatus(complaints).filter((s) => s.value > 0);

  // Field team throughput
  const teamData = dept
    ? dept.fieldTeams.map((t) => ({
        // Full name: a blind character slice chopped "Lighting Crew" to
        // "Lighting Cre". Axis labels are short enough to render in full.
        name: t,
        team: t,
        handled: complaints.filter((c) => c.status !== "submitted").length,
      }))
    : [];

  // Avg resolution time (hours) for closed complaints
  const closedTimes = complaints
    .filter((c) => c.status === 'resolved')
    .map((c) => {
      const resolvedEvent = [...c.timeline]
        .reverse()
        .find((e) => e.status === 'resolved');
      if (!resolvedEvent) return null;
      return differenceInHours(parseISO(resolvedEvent.at), parseISO(c.createdAt));
    })
    .filter((n): n is number => n !== null);
  const avgHours =
    closedTimes.length === 0
      ? 0
      : Math.round(closedTimes.reduce((a, b) => a + b, 0) / closedTimes.length);

  if (!dept) return null;

  return (
    <div>
      <PageHeader
        title={`${dept.name} reports`}
        description="Performance and workload for your department."
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total handled" value={stats.total} icon={Gauge} />
        <StatCard
          label="Resolution rate"
          value={`${stats.rate}%`}
          icon={CheckCircle2}
          accent="var(--status-resolved)"
        />
        <StatCard
          label="Open"
          value={stats.open}
          icon={Clock}
          accent="var(--status-progress)"
        />
        <StatCard
          label="Avg. resolution"
          value={avgHours > 47 ? `${Math.round(avgHours / 24)}d` : `${avgHours}h`}
          icon={Clock}
          accent="var(--chart-3)"
          hint={`${closedTimes.length} closed`}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ChartCard title="Status breakdown">
          {byStatus.length === 0 ? (
            <Empty />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={byStatus}
                  dataKey="value"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={92}
                  paddingAngle={2}
                  stroke="var(--card)"
                  strokeWidth={2}
                >
                  {byStatus.map((s) => (
                    <Cell key={s.status} fill={s.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Complaints handled by team">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart
              data={teamData}
              margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                tickLine={false}
                axisLine={{ stroke: 'var(--border)' }}
              />
              <YAxis
                tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                // Without this the axis padded to 4 for a max value of 1,
                // squashing every bar into the bottom quarter of the card.
                domain={[0, (max: number) => Math.max(1, max)]}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                cursor={{ fill: 'var(--muted)' }}
                labelFormatter={(_, payload) => payload?.[0]?.payload?.team ?? ''}
              />
              <Bar dataKey="handled" name="Handled" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

const tooltipStyle = {
  borderRadius: 12,
  border: '1px solid var(--border)',
  background: 'var(--card)',
  fontSize: 12,
  boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
  color: 'var(--foreground)',
} as const;

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <h2 className="mb-4 font-heading text-base font-semibold text-foreground">
        {title}
      </h2>
      {children}
    </div>
  );
}

function Empty() {
  return (
    <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
      No data to report yet.
    </div>
  );
}
