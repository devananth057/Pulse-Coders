import { format, formatDistanceToNow, parseISO } from 'date-fns';
import { seedComplaints } from '@/lib/mock-data/complaints';

export function formatDate(iso: string): string {
  return format(parseISO(iso), 'd MMM yyyy');
}

export function formatDateTime(iso: string): string {
  return format(parseISO(iso), "d MMM yyyy 'at' h:mm a");
}

export function fromNow(iso: string): string {
  return formatDistanceToNow(parseISO(iso), { addSuffix: true });
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

let refCounter = seedRefCounter();

function seedRefCounter(): number {
  // Derived, not hardcoded: a fixed number silently starts colliding the
  // moment a record is added to the seed set.
  const highest = seedComplaints.reduce((max, c) => {
    const n = Number(c.reference.split('-').pop());
    return Number.isFinite(n) && n > max ? n : max;
  }, 0);
  return highest + 1;
}

export function nextReference(): string {
  const n = refCounter++;
  return `CP-2026-${String(n).padStart(4, '0')}`;
}

export function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now()
    .toString(36)
    .slice(-3)}`;
}
