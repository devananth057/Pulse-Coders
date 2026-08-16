'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import {
  Inbox,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  TrendingUp,
} from 'lucide-react';
import { useStore } from '@/lib/store';
import { PageHeader } from '@/components/shared/dashboard-shell';
import { StatCard } from '@/components/shared/stat-card';
import {
  countByStatus,
  countByDepartment,
  resolutionStats,
  trendByMonth,
} from '@/lib/analytics';
import { PRIORITY_META } from '@/lib/constants';
import type { ComplaintPriority } from '@/types';

export default function AdminAnalytics() {
  const { state } = useStore();
  const { complaints } = state;

  const stats = resolutionStats(complaints);
  const byStatus = countByStatus(complaints).filter((s) => s.value > 0);
  const byDept = countByDepartment(complaints);
  const trend = trendByMonth(complaints);

  const priorities: ComplaintPriority[] = ['urgent', 'high', 'medium', 'low'];
  const byPriority = priorities.map((p) => ({
    priority: p,
    label: PRIORITY_META[p].label,
    value: complaints.filter((c) => c.priority === p).length,
  }));
  const maxPriority = Math.max(1, ...byPriority.map((p) => p.value));

  return (
    <div>
      <PageHeader
        title="System analytics"
        description="Complaint volume, resolution performance, and departmental load."
      />

      {/* KPIs */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total complaints" value={stats.total} icon={Inbox} />
        <StatCard
          label="Resolution rate"
          value={`${stats.rate}%`}
          icon={CheckCircle2}
          accent="var(--status-resolved)"
          hint={`${stats.closed} of ${stats.total} closed`}
        />
        <StatCard
          label="Currently open"
          value={stats.open}
          icon={Loader2}
          accent="var(--status-progress)"
        />
        <StatCard
          label="Urgent open"
          value={stats.urgent}
          icon={AlertTriangle}
          accent="var(--destructive)"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* By department */}
        <ChartCard title="Complaints by department" subtitle="Total vs. resolved">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={byDept} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                tickLine={false}
                axisLine={{ stroke: 'var(--border)' }}
              />
              <YAxis
                tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                cursor={{ fill: 'var(--muted)' }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="total" name="Total" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="resolved" name="Resolved" fill="var(--chart-4)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* By status */}
        <ChartCard title="Status distribution" subtitle="Across all complaints">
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
        </ChartCard>

        {/* Trend */}
        <ChartCard
          title="Filed vs. resolved over time"
          subtitle="Monthly trend"
          icon={<TrendingUp className="size-4 text-primary" />}
        >
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={trend} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="filed" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="resolved" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--chart-4)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--chart-4)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                tickLine={false}
                axisLine={{ stroke: 'var(--border)' }}
              />
              <YAxis
                tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area
                type="monotone"
                dataKey="filed"
                name="Filed"
                stroke="var(--chart-1)"
                strokeWidth={2.5}
                fill="url(#filed)"
              />
              <Area
                type="monotone"
                dataKey="resolved"
                name="Resolved"
                stroke="var(--chart-4)"
                strokeWidth={2.5}
                fill="url(#resolved)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* By priority */}
        <ChartCard title="By priority" subtitle="Where the pressure is">
          <div className="flex h-[280px] flex-col justify-center gap-4">
            {byPriority.map((p) => (
              <div key={p.priority}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="font-medium text-foreground">{p.label}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {p.value}
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${(p.value / maxPriority) * 100}%`,
                      backgroundColor:
                        p.priority === 'urgent'
                          ? 'var(--destructive)'
                          : p.priority === 'high'
                            ? 'var(--status-progress)'
                            : p.priority === 'medium'
                              ? 'var(--chart-3)'
                              : 'var(--status-submitted)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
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
  subtitle,
  icon,
  children,
}: {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        {icon}
        <div>
          <h2 className="font-heading text-base font-semibold text-foreground">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}
