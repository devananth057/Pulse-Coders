import { cn } from '@/lib/utils';
import { ShieldCheck, User as UserIcon, Building2 } from 'lucide-react';
import type { User } from '@/types';
import { departmentBySlug } from '@/lib/mock-data';

export function RoleBadge({
  user,
  className,
}: {
  user: User;
  className?: string;
}) {
  let label = 'Citizen';
  let Icon = UserIcon;

  if (user.role === 'admin') {
    label = 'Administrator';
    Icon = ShieldCheck;
  } else if (user.role === 'department') {
    label = user.department
      ? `${departmentBySlug[user.department].shortName} · Dept. Head`
      : 'Department Head';
    Icon = Building2;
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1 text-xs font-semibold text-primary',
        className
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {label}
    </span>
  );
}
