'use client';

import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useStore } from '@/lib/store';
import { PageHeader } from '@/components/shared/dashboard-shell';
import { StaffComplaintList } from '@/components/shared/staff-complaint-list';
import { Input } from '@/components/ui/input';
import { SelectField } from '@/components/shared/field';
import { STATUS_ORDER, STATUS_META } from '@/lib/constants';
import { departments } from '@/lib/mock-data';
import { cn } from '@/lib/utils';
import type { ComplaintStatus, DepartmentSlug } from '@/types';

export default function AdminComplaints() {
  const { state } = useStore();
  const [dept, setDept] = useState<'all' | DepartmentSlug>('all');
  const [status, setStatus] = useState<'all' | ComplaintStatus>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...state.complaints]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .filter((c) => {
        if (dept !== 'all' && c.department !== dept) return false;
        if (status !== 'all' && c.status !== status) return false;
        if (
          q &&
          !c.title.toLowerCase().includes(q) &&
          !c.reference.toLowerCase().includes(q) &&
          !c.citizenName.toLowerCase().includes(q) &&
          !c.location.toLowerCase().includes(q)
        )
          return false;
        return true;
      });
  }, [state.complaints, dept, status, query]);

  return (
    <div>
      <PageHeader
        title="All complaints"
        description="Monitor every complaint across all four departments."
      />

      {/* Filters */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title, reference, citizen or location"
            className="h-11 bg-card pl-9"
          />
        </div>
        <SelectField
          aria-label="Filter by department"
          className="sm:w-52"
          value={dept}
          onChange={(e) => setDept(e.target.value as typeof dept)}
        >
          <option value="all">All departments</option>
          {departments.map((d) => (
            <option key={d.slug} value={d.slug}>
              {d.name}
            </option>
          ))}
        </SelectField>
      </div>

      {/* Status chips */}
      <div className="mb-5 flex flex-wrap gap-2">
        <StatusChip
          active={status === 'all'}
          onClick={() => setStatus('all')}
          label="All statuses"
        />
        {STATUS_ORDER.map((s) => (
          <StatusChip
            key={s}
            active={status === s}
            onClick={() => setStatus(s)}
            label={STATUS_META[s].label}
            color={STATUS_META[s].color}
          />
        ))}
      </div>

      <p className="mb-3 text-sm text-muted-foreground">
        Showing <span className="font-semibold text-foreground">{filtered.length}</span>{' '}
        {filtered.length === 1 ? 'complaint' : 'complaints'}
      </p>

      <StaffComplaintList
        complaints={filtered}
        showDepartment
        emptyTitle="No complaints match"
        emptyDescription="Try adjusting the filters or search term."
      />
    </div>
  );
}

function StatusChip({
  active,
  onClick,
  label,
  color,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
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
    </button>
  );
}
