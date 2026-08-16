'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, LogOut, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useStore } from '@/lib/store';
import { Wordmark, Logo } from './logo';
import { ThemeToggle } from './theme-toggle';
import { RoleBadge } from './role-badge';
import { initials } from '@/lib/format';
import { toast } from 'sonner';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export function DashboardShell({
  nav,
  primaryNav,
  contextLabel,
  children,
}: {
  nav: NavItem[];
  /** Up to 4 items surfaced in the mobile bottom bar. */
  primaryNav?: NavItem[];
  contextLabel?: string;
  children: React.ReactNode;
}) {
  const { currentUser, logout } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!currentUser) return null;
  const bottomNav = (primaryNav ?? nav).slice(0, 4);

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(href + '/');
  }

  function handleLogout() {
    logout();
    toast.success('Signed out');
    router.replace('/login');
  }

  const sidebarNav = (
    <nav className="flex flex-1 flex-col gap-1 px-3">
      {nav.map((item) => {
        const active = isActive(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMenuOpen(false)}
            className={cn(
              'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
              active
                ? 'bg-sidebar-accent text-white'
                : 'text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-white'
            )}
            aria-current={active ? 'page' : undefined}
          >
            <Icon
              className={cn(
                'size-4.5 shrink-0',
                active ? 'text-sidebar-primary' : 'text-sidebar-foreground/60 group-hover:text-sidebar-primary'
              )}
              aria-hidden
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const userCard = (
    <div className="mx-3 mb-3 rounded-xl bg-sidebar-accent/50 p-3">
      <div className="flex items-center gap-3">
        <span
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
          style={{ backgroundColor: currentUser.avatarColor }}
        >
          {initials(currentUser.fullName)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">
            {currentUser.fullName}
          </p>
          <p className="truncate text-xs text-sidebar-foreground/60">
            {currentUser.email}
          </p>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <button
          onClick={handleLogout}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-sidebar-border bg-sidebar/40 px-3 py-2 text-xs font-semibold text-sidebar-foreground/90 transition-colors hover:bg-destructive hover:text-white"
        >
          <LogOut className="size-3.5" aria-hidden />
          Sign out
        </button>
        <ThemeToggle tone="light" className="shrink-0" />
      </div>
    </div>
  );

  return (
    <div className="min-h-svh bg-background lg:grid lg:grid-cols-[17rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-svh flex-col bg-sidebar lg:flex">
        <div className="flex h-16 items-center px-5">
          <Link href="/">
            <Wordmark tone="light" />
          </Link>
        </div>
        {contextLabel && (
          <p className="px-5 pb-3 text-[11px] font-semibold uppercase tracking-wider text-sidebar-foreground/45">
            {contextLabel}
          </p>
        )}
        {sidebarNav}
        {userCard}
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-sidebar px-4 lg:hidden">
        <Link href="/">
          <Wordmark tone="light" />
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle tone="light" />
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex size-9 items-center justify-center rounded-lg text-sidebar-foreground hover:bg-sidebar-accent"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-over menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            className="absolute inset-0 bg-black/50"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          />
          <div className="absolute right-0 top-0 flex h-full w-72 flex-col bg-sidebar pt-4 shadow-2xl animate-in-up">
            <div className="flex items-center justify-between px-5 pb-4">
              <Logo tone="light" size={30} />
              <button
                onClick={() => setMenuOpen(false)}
                className="flex size-9 items-center justify-center rounded-lg text-sidebar-foreground hover:bg-sidebar-accent"
                aria-label="Close menu"
              >
                <X className="size-5" />
              </button>
            </div>
            {sidebarNav}
            {userCard}
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex min-w-0 flex-col pb-20 lg:pb-0">
        <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
          {children}
        </div>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-stretch border-t border-border bg-card/95 backdrop-blur lg:hidden">
        {bottomNav.map((item) => {
          const active = isActive(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium',
                active ? 'text-primary' : 'text-muted-foreground'
              )}
              aria-current={active ? 'page' : undefined}
            >
              <Icon className="size-5" aria-hidden />
              <span className="max-w-[4.5rem] truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

/** Page header used at the top of each dashboard route. */
export function PageHeader({
  title,
  description,
  badge,
  actions,
}: {
  title: string;
  description?: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        {badge && <div className="mb-2">{badge}</div>}
        <h1 className="font-heading text-2xl font-bold text-foreground sm:text-[28px]">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}

export { RoleBadge };
