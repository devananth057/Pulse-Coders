'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import type { Role } from '@/types';
import { Logo } from './logo';

/**
 * Client-side route guard. Waits for the store to hydrate, then redirects
 * unauthenticated users to /login and wrong-role users to their own home.
 */
export function RequireRole({
  role,
  children,
}: {
  role: Role;
  children: React.ReactNode;
}) {
  const { ready, currentUser } = useStore();
  const router = useRouter();

  useEffect(() => {
    if (!ready) return;
    if (!currentUser) {
      router.replace('/login');
      return;
    }
    if (currentUser.role !== role) {
      const home =
        currentUser.role === 'admin'
          ? '/admin/dashboard'
          : currentUser.role === 'department'
            ? `/dept/${currentUser.department}/dashboard`
            : '/citizen/dashboard';
      router.replace(home);
    }
  }, [ready, currentUser, role, router]);

  if (!ready || !currentUser || currentUser.role !== role) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Logo size={40} className="animate-pulse" />
          <p className="text-sm text-muted-foreground">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
