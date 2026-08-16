import Link from 'next/link';
import {
  ArrowRight,
  Droplets,
  FileText,
  Route,
  BadgeCheck,
  ShieldCheck,
  Mic,
  Clock,
} from 'lucide-react';
import { Wordmark } from '@/components/shared/logo';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { StatusPipeline } from '@/components/shared/status-pipeline';
import { departments } from '@/lib/mock-data';
import { DeptIcon } from '@/components/shared/dept-icon';

export default function Home() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Wordmark />
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:text-primary"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5"
            >
              Get started
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="civic-grid absolute inset-0 opacity-60" aria-hidden />
        <div
          className="absolute -left-40 top-10 size-[30rem] rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, color-mix(in srgb, var(--primary) 18%, transparent), transparent 70%)',
          }}
          aria-hidden
        />
        <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-24">
          <div className="animate-in-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
              <ShieldCheck className="size-3.5" aria-hidden />
              Riverside Municipal Body
            </p>
            <h1 className="mt-5 text-balance font-heading text-4xl font-bold leading-[1.05] text-foreground sm:text-5xl lg:text-6xl">
              Your city, <span className="text-primary">answering back.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
              File an electricity, water, sanitation or road complaint in under a
minute — then watch it move from submitted to resolved, in the open.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-transform hover:-translate-y-0.5"
              >
                File a complaint
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary/40"
              >
                Staff sign in
              </Link>
            </div>
            <dl className="mt-10 flex gap-8">
              {[
                { k: '< 1 min', v: 'to file' },
                { k: '4', v: 'departments' },
                { k: '5 stages', v: 'fully tracked' },
              ].map((s) => (
                <div key={s.v}>
                  <dt className="font-heading text-2xl font-bold text-foreground">
                    {s.k}
                  </dt>
                  <dd className="text-xs font-medium text-muted-foreground">
                    {s.v}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Signature: a live-looking tracked complaint card */}
          <div
            className="animate-in-up lg:justify-self-end"
            style={{ animationDelay: '80ms' }}
          >
            <div className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-200 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/30">
                  <Clock className="size-3.5" /> In Progress
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  CP-2026-0002
                </span>
              </div>
              <h3 className="mt-4 font-heading text-lg font-semibold text-foreground">
                Water gushing from a burst pipe
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Gandhi Nagar, Ward 3 · Water Supply
              </p>
              <div className="mt-6 rounded-2xl bg-muted/60 p-4">
                <StatusPipeline status="in_progress" />
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Droplets className="size-4" />
                </span>
                Pipeline Crew is on site — updated 2h ago
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="max-w-xl">
          <h2 className="font-heading text-3xl font-bold text-foreground">
            Filed once. Followed all the way.
          </h2>
          <p className="mt-3 text-muted-foreground">
            No phone queues, no “which office handles this?” Every complaint takes
            the same clear path.
          </p>
        </div>
        <ol className="mt-10 grid gap-5 sm:grid-cols-3">
          {[
            {
              icon: FileText,
              step: 'Report',
              body: 'Describe the issue by text or voice. We route it to the right department automatically.',
            },
            {
              icon: Route,
              step: 'Track',
              body: 'A live status pipeline shows exactly where your complaint stands, at every stage.',
            },
            {
              icon: BadgeCheck,
              step: 'Resolved',
              body: 'The department head verifies the fix on the ground before your complaint is closed.',
            },
          ].map(({ icon: Icon, step, body }, i) => (
            <li
              key={step}
              className="relative rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <span className="absolute right-5 top-5 font-heading text-3xl font-bold text-primary/10">
                0{i + 1}
              </span>
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/8 text-primary">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 font-heading text-lg font-semibold text-foreground">
                {step}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {body}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Departments */}
      <section className="border-y border-border bg-secondary/40">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-heading text-3xl font-bold text-foreground">
                Four departments, one front door
              </h2>
              <p className="mt-3 max-w-lg text-muted-foreground">
                Whatever the issue, it reaches the team responsible for fixing it.
              </p>
            </div>
            <span className="hidden shrink-0 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary sm:inline">
              <Mic className="mr-1 inline size-3.5" />
              Voice complaints supported
            </span>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {departments.map((d) => (
              <div
                key={d.slug}
                className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/8 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <DeptIcon slug={d.slug} className="size-6" />
                </span>
                <h3 className="mt-4 font-heading text-base font-semibold text-foreground">
                  {d.name}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {d.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="relative overflow-hidden rounded-3xl bg-sidebar px-6 py-12 text-center sm:px-12 sm:py-16">
          <div className="civic-grid absolute inset-0 opacity-30" aria-hidden />
          <div className="relative">
            <h2 className="mx-auto max-w-xl font-heading text-3xl font-bold text-white sm:text-4xl">
              Something needs fixing in your area?
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sidebar-foreground/80">
              Create a citizen account in seconds and raise your first complaint
              today.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-sidebar-primary px-6 py-3 text-sm font-semibold text-sidebar-primary-foreground transition-transform hover:-translate-y-0.5"
              >
                Create citizen account
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 sm:flex-row sm:px-6">
          <Wordmark />
          <p className="text-xs text-muted-foreground">
            © 2026 CivicPulse · A public service demo · Riverside Municipal Body
          </p>
        </div>
      </footer>
    </div>
  );
}
