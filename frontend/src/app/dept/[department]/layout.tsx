'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { LayoutDashboard, FileBarChart } from 'lucide-react';
import { RequireRole } from '@/components/shared/require-role';
import { DashboardShell, type NavItem } from '@/components/shared/dashboard-shell';
import { useStore } from '@/lib/store';
import { departmentBySlug } from '@/lib/mock-data';
import type { DepartmentSlug } from '@/types';

const VALID: DepartmentSlug[] = ['electricity', 'water', 'sanitation', 'roads'];

export default function DepartmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams<{ department: string }>();
  const slug = params.department as DepartmentSlug;
  const { currentUser, ready } = useStore();
  const router = useRouter();

  // A department head may only view their own department.
  useEffect(() => {
    if (!ready || !currentUser || currentUser.role !== 'department') return;
    if (!VALID.includes(slug) || currentUser.department !== slug) {
      router.replace(`/dept/${currentUser.department}/dashboard`);
    }
  }, [ready, currentUser, slug, router]);

  const dept = departmentBySlug[slug];

  const nav: NavItem[] = [
    {
      label: 'Dashboard',
      href: `/dept/${slug}/dashboard`,
      icon: LayoutDashboard,
    },
    {
      label: 'Reports',
      href: `/dept/${slug}/reports`,
      icon: FileBarChart,
    },
  ];

  return (
    <RequireRole role="department">
      <DashboardShell
        nav={nav}
        contextLabel={dept ? `${dept.shortName} Dept.` : 'Department'}
      >
        {children}
      </DashboardShell>
    </RequireRole>
  );
}
