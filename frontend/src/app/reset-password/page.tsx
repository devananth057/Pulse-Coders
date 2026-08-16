'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { KeyRound } from 'lucide-react';
import { AuthShell } from '@/components/shared/auth-shell';
import { Field, PasswordField } from '@/components/shared/field';
import { PasswordStrength } from '@/components/shared/password-strength';
import { Button } from '@/components/ui/button';
import { useStore } from '@/lib/store';
import { resetSchema, type ResetValues } from '@/lib/validators';

export default function ResetPasswordPage() {
  const { state, ready, completeReset } = useStore();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: '', confirmPassword: '' },
  });

  const password = watch('password') ?? '';

  useEffect(() => {
    if (ready && (!state.pending || state.pending.purpose !== 'reset')) {
      router.replace('/forgot-password');
    }
  }, [ready, state.pending, router]);

  function onSubmit(values: ResetValues) {
    completeReset(values.password);
    toast.success('Password updated — you can sign in now');
    router.replace('/login');
  }

  return (
    <AuthShell
      title="Set a new password"
      subtitle="Choose a strong password you haven't used here before."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field
          label="New password"
          htmlFor="password"
          error={errors.password?.message}
          required
        >
          <PasswordField
            id="password"
            placeholder="Create a new password"
            autoComplete="new-password"
            hasError={!!errors.password}
            {...register('password')}
          />
        </Field>
        <PasswordStrength password={password} />

        <Field
          label="Confirm new password"
          htmlFor="confirmPassword"
          error={errors.confirmPassword?.message}
          required
        >
          <PasswordField
            id="confirmPassword"
            placeholder="Re-enter your new password"
            autoComplete="new-password"
            hasError={!!errors.confirmPassword}
            {...register('confirmPassword')}
          />
        </Field>

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full text-sm font-semibold"
          disabled={isSubmitting}
        >
          <KeyRound className="size-4" />
          Update password
        </Button>
      </form>
    </AuthShell>
  );
}
