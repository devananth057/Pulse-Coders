'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { FilePlus2, Search, Inbox } from 'lucide-react';
import { toast } from "sonner";
import { PageHeader } from '@/components/shared/dashboard-shell';
import { ComplaintCard } from '@/components/shared/complaint-card';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { STATUS_ORDER, STATUS_META } from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { ComplaintStatus } from '@/types';

type Filter = 'all' | ComplaintStatus;

export default function CitizenHistory() {
  
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [complaints, setComplaints] = useState<any[]>([]);

const [loading, setLoading] = useState(true);

  const mine = useMemo(() => {

    return complaints.sort(

        (a, b) =>

            new Date(b.createdAt).getTime() -

            new Date(a.createdAt).getTime()

    );

}, [complaints]);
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

            else {

                toast.error(data.message);

            }

        }

        catch (error) {

            console.error(error);

            toast.error("Unable to load complaints.");

        }

        finally {

            setLoading(false);

        }

    }

    loadComplaints();

}, []);
  const counts = useMemo(() => {
    const map: Record<string, number> = { all: mine.length };
    for (const s of STATUS_ORDER) map[s] = mine.filter((c) => c.status === s).length;
    return map;
  }, [mine]);

  const filtered = mine.filter((c) => {

  const matchesFilter =
    filter === "all" ||
    c.status?.toLowerCase() === filter;

  const q = query.trim().toLowerCase();

  const matchesQuery =
    !q ||
    c.complaintType?.toLowerCase().includes(q) ||
    c.department?.toLowerCase().includes(q) ||
    c.description?.toLowerCase().includes(q);

  return matchesFilter && matchesQuery;

});

  return (
    <div>
      <PageHeader
        title="My complaints"
        description="Every complaint you've filed, with its live status."
        actions={
          <Button
            className="h-10"
            nativeButton={false}
            render={<Link href="/citizen/complaint/new" />}
          >
            <FilePlus2 className="size-4" />
            New complaint
          </Button>
        }
      />

      {/* Filters */}
      <div className="mb-5 space-y-3">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by complaint type, department or description"
            className="h-11 bg-card pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <FilterChip
            active={filter === 'all'}
            onClick={() => setFilter('all')}
            label="All"
            count={counts.all}
          />
          {STATUS_ORDER.map((s) => (
            <FilterChip
              key={s}
              active={filter === s}
              onClick={() => setFilter(s)}
              label={STATUS_META[s].label}
              count={counts[s]}
              color={STATUS_META[s].color}
            />
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={mine.length === 0 ? 'No complaints yet' : 'Nothing matches'}
          description={
            mine.length === 0
              ? 'File your first complaint to start tracking it here.'
              : 'Try a different filter or search term.'
          }
          action={
            mine.length === 0 ? (
              <Button
                nativeButton={false}
                render={<Link href="/citizen/complaint/new" />}
              >
                <FilePlus2 className="size-4" />
                File a complaint
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((c) => (
  <ComplaintCard
    key={c._id}
    complaint={{
  id: c._id,

  reference: c._id.slice(-6).toUpperCase(),

  title: c.complaintType,

  location: c.department,
department:
  c.department === "Electricity"
    ? "electricity"
    : c.department === "Water"
    ? "water"
    : c.department === "Sanitation"
    ? "sanitation"
    : c.department === "Roads"
    ? "roads"
    : "roads",
  

  priority: c.priority.toLowerCase(),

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

  updatedAt: c.updatedAt,

  citizenName: "",

} as any}
    href={`/citizen/complaint/${c._id}`}
  />
))}
        </div>
      )}
    </div>
  );
}

function FilterChip({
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
