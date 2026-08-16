'use client';

import { LayoutDashboard, FilePlus2, History, UserRound } from 'lucide-react';
import { RequireRole } from '@/components/shared/require-role';
import { DashboardShell, type NavItem } from '@/components/shared/dashboard-shell';

const nav: NavItem[] = [
  { label: 'Dashboard', href: '/citizen/dashboard', icon: LayoutDashboard },
  { label: 'New Complaint', href: '/citizen/complaint/new', icon: FilePlus2 },
  { label: 'My Complaints', href: '/citizen/complaint/history', icon: History },
  { label: 'Profile', href: '/citizen/profile', icon: UserRound },
];

export default function CitizenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireRole role="citizen">
      <DashboardShell nav={nav} contextLabel="Citizen">
        {children}
      </DashboardShell>
    </RequireRole>
  );
}
