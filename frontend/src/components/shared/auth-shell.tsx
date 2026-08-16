import Link from 'next/link';
import { ArrowLeft, ShieldCheck, Zap, Droplets, Trash2, Construction } from 'lucide-react';
import { Wordmark } from './logo';
import { ThemeToggle } from './theme-toggle';

/**
 * Split-screen auth layout: a civic "brand" rail on the left (desktop) and the
 * form on the right. On mobile the brand rail collapses to a compact header.
 */
export function AuthShell({
  children,
  title,
  subtitle,
  backHref,
  backLabel,
}: {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1.05fr_minmax(0,1fr)]">
      {/* Brand rail */}
      <aside className="relative hidden overflow-hidden bg-sidebar text-sidebar-foreground lg:flex lg:flex-col">
        <div className="civic-grid absolute inset-0 opacity-40" aria-hidden />
        <div
          className="absolute -right-24 -top-24 size-[26rem] rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(45,212,191,0.25), transparent 70%)' }}
          aria-hidden
        />
        <div className="relative z-10 flex h-full flex-col p-10 xl:p-14">
          <Link href="/" className="w-fit">
            <Wordmark tone="light" />
          </Link>

          <div className="my-auto max-w-md">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium">
              <ShieldCheck className="size-3.5 text-sidebar-primary" />
              Public service platform
            </p>
            <h2 className="mt-5 font-heading text-3xl font-bold leading-tight text-white xl:text-4xl">
              Report civic issues. Track every step in the open.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-sidebar-foreground/80">
              One place to raise electricity, water, sanitation and road issues —
              routed to the right department, visible from filing to fix.
            </p>

            <ul className="mt-8 space-y-3">
              {[
                { icon: Zap, label: 'Electricity' },
                { icon: Droplets, label: 'Water Supply' },
                { icon: Trash2, label: 'Sanitation' },
                { icon: Construction, label: 'Roads & Infrastructure' },
              ].map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-3 text-sm">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-white/8 text-sidebar-primary ring-1 ring-white/10">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className="font-medium text-white/90">{label}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="relative z-10 text-xs text-sidebar-foreground/60">
            © 2026 CivicPulse · Riverside Municipal Body
          </p>
        </div>
      </aside>

      {/* Form panel */}
      <main className="flex flex-col px-5 py-8 sm:px-8 sm:py-10">
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
          <div className="flex items-center justify-between">
            <Link href="/" className="lg:hidden">
              <Wordmark />
            </Link>
            <ThemeToggle className="ml-auto" />
          </div>

          {backHref && (
            <Link
              href={backHref}
              className="mt-6 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary lg:mt-2"
            >
              <ArrowLeft className="size-4" aria-hidden />
              {backLabel ?? 'Back'}
            </Link>
          )}

          <div className="my-auto py-8">
            <div className="animate-in-up">
              <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
              )}
              <div className="mt-7">{children}</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
