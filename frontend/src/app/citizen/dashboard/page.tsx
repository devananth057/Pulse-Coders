'use client';

import Link from 'next/link';
import {
  FilePlus2,
  Inbox,
  Loader2,
  CheckCircle2,
  ArrowRight,
  Mic,
  Megaphone,
} from 'lucide-react';
import { useStore } from '@/lib/store';
import { PageHeader } from '@/components/shared/dashboard-shell';
import { RoleBadge } from '@/components/shared/role-badge';
import { StatCard } from '@/components/shared/stat-card';
import { ComplaintCard } from '@/components/shared/complaint-card';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';

export default function CitizenDashboard() {
  const { currentUser, state } = useStore();
  if (!currentUser) return null;

  const mine = state.complaints.filter((c) => c.citizenId === currentUser.id);
  const open = mine.filter((c) => c.status !== 'resolved');
  const inProgress = mine.filter((c) => c.status === 'in_progress');
  const closed = mine.filter(
    (c) => c.status === 'resolved'
  );
  const recent = [...mine]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 4);

  const firstName = currentUser.fullName.split(' ')[0];

  return (
    <div>
      <PageHeader
        title={`Hello, ${firstName}`}
        description="Here's what's happening with your civic complaints."
        badge={<RoleBadge user={currentUser} />}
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

      {/* Quick actions */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Link
          href="/citizen/complaint/new"
          className="group relative overflow-hidden rounded-2xl bg-primary p-5 text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5"
        >
          <div className="civic-grid absolute inset-0 opacity-20" aria-hidden />
          <div className="relative flex items-center justify-between">
            <div>
              <Megaphone className="size-6" />
              <h3 className="mt-3 font-heading text-lg font-semibold">
                Report an issue
              </h3>
              <p className="mt-1 text-sm text-primary-foreground/80">
                File a new complaint in under a minute.
              </p>
            </div>
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
          </div>
        </Link>

        <Link
          href="/citizen/complaint/new?channel=voice"
          className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30"
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="flex size-11 items-center justify-center rounded-xl bg-gold/12 text-gold">
                <Mic className="size-5" />
              </span>
              <h3 className="mt-3 font-heading text-lg font-semibold text-foreground">
                Voice complaint
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Prefer speaking? Record your issue instead.
              </p>
            </div>
            <ArrowRight className="size-5 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
          </div>
        </Link>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total filed" value={mine.length} icon={Inbox} />
        <StatCard
          label="Open"
          value={open.length}
          icon={Megaphone}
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

      {/* Recent */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-heading text-lg font-semibold text-foreground">
          Recent complaints
        </h2>
        {mine.length > 0 && (
          <Link
            href="/citizen/complaint/history"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            View all
            <ArrowRight className="size-4" />
          </Link>
        )}
      </div>

      {recent.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No complaints yet"
          description="When you file a complaint, it'll show up here with a live status you can follow."
          action={
            <Button
              nativeButton={false}
              render={<Link href="/citizen/complaint/new" />}
            >
              <FilePlus2 className="size-4" />
              File your first complaint
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {recent.map((c) => (
            <ComplaintCard
              key={c.id}
              complaint={c}
              href={`/citizen/complaint/${c.id}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
