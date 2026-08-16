'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { AtSign, ArrowRight } from 'lucide-react';
import { AuthShell } from '@/components/shared/auth-shell';
import { Field, TextField } from '@/components/shared/field';
import { Button } from '@/components/ui/button';
import { useStore } from '@/lib/store';
import { forgotSchema, type ForgotValues } from '@/lib/validators';

export default function ForgotPasswordPage() {
  const { startReset } = useStore();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { identifier: '' },
  });

  function onSubmit(values: ForgotValues) {
    const matched = startReset(values.identifier);
    // Non-enumerating: identical response whether or not the account exists.
    if (matched) {
      router.push('/verify-otp?flow=reset');
    } else {
      toast.success(
        'If that account exists, a reset code has been sent to it.'
      );
    }
  }

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter the email or mobile on your account and we'll send a one-time code."
      backHref="/login"
      backLabel="Back to sign in"
    >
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

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full text-sm font-semibold"
          disabled={isSubmitting}
        >
          Send reset code
          <ArrowRight className="size-4" />
        </Button>
      </form>

      <p className="mt-6 rounded-xl bg-muted/50 p-3 text-center text-xs text-muted-foreground">
        For this demo, try{' '}
        <span className="font-mono font-semibold text-foreground">
          priya@example.com
        </span>{' '}
        — the passcode is always{' '}
        <span className="font-mono font-semibold text-foreground">123456</span>.
      </p>
    </AuthShell>
  );
}
