import type { Complaint, ComplaintStatus, DepartmentSlug } from '@/types';
import { STATUS_ORDER, STATUS_META } from '@/lib/constants';
import { departments } from '@/lib/mock-data';

export function countByStatus(complaints: Complaint[]) {
  return STATUS_ORDER.map((status) => ({
    status,
    label: STATUS_META[status].label,
    color: STATUS_META[status].color,
    value: complaints.filter((c) => c.status === status).length,
  }));
}

export function countByDepartment(complaints: Complaint[]) {
  return departments.map((d) => {
    const inDept = complaints.filter((c) => c.department === d.slug);
    return {
      slug: d.slug,
      name: d.shortName,
      total: inDept.length,
      open: inDept.filter((c) => c.status !== 'resolved').length,
      resolved: inDept.filter(
        (c) => c.status === 'resolved' 
      ).length,
    };
  });
}

export function resolutionStats(complaints: Complaint[]) {
  const total = complaints.length;
  const closed = complaints.filter(
    (c) => c.status === 'resolved' 
  ).length;
  const open = total - closed;
  const urgent = complaints.filter(
    (c) => c.priority === 'urgent' 
  ).length;
  const rate = total === 0 ? 0 : Math.round((closed / total) * 100);
  return { total, closed, open, urgent, rate };
}

/** Complaints filed per month (last 3 months present in the data). */
export function trendByMonth(complaints: Complaint[]) {
  const buckets = new Map<string, { filed: number; resolved: number }>();
  for (const c of complaints) {
    const key = c.createdAt.slice(0, 7); // YYYY-MM
    const b = buckets.get(key) ?? { filed: 0, resolved: 0 };
    b.filed += 1;
    if (c.status === 'resolved') b.resolved += 1;
    buckets.set(key, b);
  }
  return [...buckets.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, v]) => ({
      month: new Date(key + '-01').toLocaleString('en', { month: 'short' }),
      ...v,
    }));
}

export function statusFilter(
  complaints: Complaint[],
  status: 'all' | ComplaintStatus
) {
  if (status === 'all') return complaints;
  return complaints.filter((c) => c.status === status);
}

export function departmentName(slug: DepartmentSlug) {
  return departments.find((d) => d.slug === slug)?.name ?? slug;
}
