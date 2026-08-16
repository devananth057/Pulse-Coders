'use client';

import {
  LayoutDashboard,
  Inbox,
  Users,
  ShieldCheck,
  Building2,
  BarChart3,
} from 'lucide-react';
import { RequireRole } from '@/components/shared/require-role';
import { DashboardShell, type NavItem } from '@/components/shared/dashboard-shell';

const nav: NavItem[] = [
  { label: 'Overview', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'All Complaints', href: '/admin/complaints', icon: Inbox },
  { label: 'Citizens', href: '/admin/citizens', icon: Users },
  { label: 'Staff Accounts', href: '/admin/staff', icon: ShieldCheck },
  { label: 'Departments', href: '/admin/departments', icon: Building2 },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
];

const primaryNav: NavItem[] = [
  { label: 'Overview', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Complaints', href: '/admin/complaints', icon: Inbox },
  { label: 'Staff', href: '/admin/staff', icon: ShieldCheck },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireRole role="admin">
      <DashboardShell nav={nav} primaryNav={primaryNav} contextLabel="Administration">
        {children}
      </DashboardShell>
    </RequireRole>
  );
}
