'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { AtSign, KeyRound, User, ShieldCheck, ChevronDown } from 'lucide-react';
import { AuthShell } from '@/components/shared/auth-shell';
import { Field, TextField, PasswordField } from '@/components/shared/field';
import { Button } from '@/components/ui/button';
import { useStore } from '@/lib/store';
import { loginSchema, type LoginValues } from '@/lib/validators';
import { cn } from '@/lib/utils';

type Mode = 'citizen' | 'staff';

const DEMO = {
  citizen: [
    {
      label: 'Citizen',
      email: 'priya@example.com',
      pw: 'Citizen@1',
    },
  ],

  staff: [
    {
      label: 'Administrator',
      email: 'admin@civicpulse.gov',
      pw: 'Admin@2026',
    },

    // Department Heads
    {
      label: 'Electricity Head',
      email: 'elec@civicpulse.gov',
      pw: 'Staff@2026',
    },
    {
      label: 'Water Head',
      email: 'water@civicpulse.gov',
      pw: 'Staff@2026',
    },
    {
      label: 'Sanitation Head',
      email: 'sanitation@civicpulse.gov',
      pw: 'Staff@2026',
    },
    {
      label: 'Roads Head',
      email: 'roads@civicpulse.gov',
      pw: 'Staff@2026',
    },

    // Field Workers
    {
      label: 'Electricity Field Worker',
      email: 'field.elec@civicpulse.gov',
      pw: 'Staff@2026',
    },
    {
      label: 'Water Field Worker',
      email: 'field.water@civicpulse.gov',
      pw: 'Staff@2026',
    },
    {
      label: 'Sanitation Field Worker',
      email: 'field.sanitation@civicpulse.gov',
      pw: 'Staff@2026',
    },
    {
      label: 'Roads Field Worker',
      email: 'field.roads@civicpulse.gov',
      pw: 'Staff@2026',
    },
  ],
};

export default function LoginPage() {
  const { login } = useStore();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('citizen');
  const [showDemo, setShowDemo] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '', remember: true },
  });

  function onSubmit(values: LoginValues) {
    const user = login(values.identifier, values.password);
    const roleOk =
      user &&
      (mode === 'citizen'
        ? user.role === 'citizen'
        : user.role === 'admin' ||
  user.role === 'department' ||
  user.role === 'fieldworker');

    if (!user || !roleOk) {
      // Non-enumerating: never reveal whether the account exists.
      toast.error('Invalid credentials. Please check and try again.');
      return;
    }

    toast.success(`Welcome back, ${user.fullName.split(' ')[0]}`);
    if (user.role === 'admin') {
  router.replace('/admin/dashboard');
} else if (user.role === 'department') {
  router.replace(`/dept/${user.department}/dashboard`);
} else if (user.role === 'fieldworker') {
  router.replace(`/field/${user.department}/dashboard`);
} else {
  router.replace('/citizen/dashboard');
}
  }

  return (
    <AuthShell
      title="Sign in to CivicPulse"
      subtitle="Access your dashboard to file and track civic complaints."
    >
      {/* Role selector */}
      <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl bg-muted p-1">
        {(
          [
            { key: 'citizen', label: 'Citizen', icon: User },
            { key: 'staff', label: 'Staff', icon: ShieldCheck },
          ] as const
        ).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setMode(key)}
            className={cn(
              'flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition-all',
              mode === key
                ? 'bg-card text-primary shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
            aria-pressed={mode === key}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field
          label="Email or mobile number"
          htmlFor="identifier"
          error={errors.identifier?.message}
          required
        >
          <TextField
            id="identifier"
            icon={AtSign}
            placeholder="you@example.com"
            autoComplete="username"
            hasError={!!errors.identifier}
            {...register('identifier')}
          />
        </Field>

        <Field
          label="Password"
          htmlFor="password"
          error={errors.password?.message}
          required
        >
          <PasswordField
            id="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            hasError={!!errors.password}
            {...register('password')}
          />
        </Field>

        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
            <input
              type="checkbox"
              className="size-4 rounded border-input accent-primary"
              {...register('remember')}
            />
            Remember me
          </label>
          <Link
            href="/forgot-password"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full text-sm font-semibold"
          disabled={isSubmitting}
        >
          <KeyRound className="size-4" />
          Sign in
        </Button>
      </form>

      {mode === 'citizen' && (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          New here?{' '}
          <Link
            href="/register"
            className="font-semibold text-primary hover:underline"
          >
            Create a citizen account
          </Link>
        </p>
      )}

      {/* Demo helper */}
      <div className="mt-6 rounded-xl border border-border bg-muted/40">
        <button
          type="button"
          onClick={() => setShowDemo((s) => !s)}
          className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-semibold text-foreground"
          aria-expanded={showDemo}
        >
          Demo accounts
          <ChevronDown
            className={cn(
              'size-4 text-muted-foreground transition-transform',
              showDemo && 'rotate-180'
            )}
          />
        </button>
        {showDemo && (
          <ul className="space-y-1.5 border-t border-border px-4 py-3">
            {DEMO[mode].map((d) => (
              <li key={d.email}>
                <button
                  type="button"
                  onClick={() => {
                    setValue('identifier', d.email);
                    setValue('password', d.pw);
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors hover:bg-card"
                >
                  <span className="font-semibold text-foreground">{d.label}</span>
                  <span className="font-mono text-muted-foreground">{d.email}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AuthShell>
  );
}
