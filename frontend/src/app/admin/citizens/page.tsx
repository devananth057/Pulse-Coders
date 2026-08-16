'use client';

import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Search, Trash2, Mail, Phone, MapPin, Users } from 'lucide-react';
import { useStore } from '@/lib/store';
import { PageHeader } from '@/components/shared/dashboard-shell';
import { EmptyState } from '@/components/shared/empty-state';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { initials, formatDate } from '@/lib/format';
import type { Citizen } from '@/types';

export default function AdminCitizens() {
  const { state, removeCitizen } = useStore();
  const [query, setQuery] = useState('');
  const [target, setTarget] = useState<Citizen | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.citizens
      .map((c) => ({
        citizen: c,
        count: state.complaints.filter((x) => x.citizenId === c.id).length,
      }))
      .filter(
        ({ citizen }) =>
          !q ||
          citizen.fullName.toLowerCase().includes(q) ||
          citizen.email.toLowerCase().includes(q) ||
          citizen.mobile.includes(q)
      );
  }, [state.citizens, state.complaints, query]);

  function confirmRemove() {
    if (!target) return;
    removeCitizen(target.id);
    toast.success(`Removed ${target.fullName}`);
    setTarget(null);
  }

  return (
    <div>
      <PageHeader
        title="Manage citizens"
        description="View registered citizens and the complaints they've filed."
      />

      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search citizens"
            className="h-11 bg-card pl-9"
          />
        </div>
        <span className="hidden rounded-full bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary sm:inline">
          {state.citizens.length} citizens
        </span>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No citizens found"
          description="No registered citizens match your search."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          {/* Desktop table */}
          <table className="hidden w-full text-sm md:table">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-5 py-3 font-semibold">Citizen</th>
                <th className="px-5 py-3 font-semibold">Contact</th>
                <th className="px-5 py-3 font-semibold">Joined</th>
                <th className="px-5 py-3 text-center font-semibold">Complaints</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ citizen, count }) => (
                <tr
                  key={citizen.id}
                  className="border-b border-border last:border-0 hover:bg-muted/40"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="flex size-9 items-center justify-center rounded-full text-xs font-bold text-white"
                        style={{ backgroundColor: citizen.avatarColor }}
                      >
                        {initials(citizen.fullName)}
                      </span>
                      <div>
                        <p className="font-semibold text-foreground">
                          {citizen.fullName}
                        </p>
                        <p className="flex items-center gap-1 text-xs text-muted-foreground">
                          <MapPin className="size-3" />
                          {citizen.address}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">
                    <p className="flex items-center gap-1.5">
                      <Mail className="size-3.5" /> {citizen.email}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Phone className="size-3.5" /> {citizen.mobile}
                    </p>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {formatDate(citizen.createdAt)}
                  </td>
                  <td className="px-5 py-3 text-center">
                    <span className="inline-flex min-w-8 justify-center rounded-full bg-muted px-2 py-1 text-xs font-semibold text-foreground">
                      {count}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => setTarget(citizen)}
                    >
                      <Trash2 className="size-4" />
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Mobile cards */}
          <ul className="divide-y divide-border md:hidden">
            {rows.map(({ citizen, count }) => (
              <li key={citizen.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span
                      className="flex size-9 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: citizen.avatarColor }}
                    >
                      {initials(citizen.fullName)}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground">
                        {citizen.fullName}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {citizen.email}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {citizen.mobile} · {count} complaints
                      </p>
                    </div>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-destructive"
                    onClick={() => setTarget(citizen)}
                    aria-label={`Remove ${citizen.fullName}`}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Confirm remove */}
      <Dialog open={!!target} onOpenChange={(o) => !o && setTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove citizen?</DialogTitle>
            <DialogDescription>
              This removes{' '}
              <span className="font-semibold text-foreground">
                {target?.fullName}
              </span>{' '}
              and all of their complaints from the system. This can’t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmRemove}>
              <Trash2 className="size-4" />
              Remove citizen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
