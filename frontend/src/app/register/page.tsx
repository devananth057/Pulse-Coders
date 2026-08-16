'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { User, AtSign, Phone, MapPin, ArrowRight } from 'lucide-react';
import { AuthShell } from '@/components/shared/auth-shell';
import { Field, TextField, PasswordField } from '@/components/shared/field';
import { PasswordStrength } from '@/components/shared/password-strength';
import { Button } from '@/components/ui/button';
import { useStore } from '@/lib/store';
import { registerSchema, type RegisterValues } from '@/lib/validators';

export default function RegisterPage() {
  const { state, startRegistration } = useStore();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      mobile: '',
      email: '',
      address: '',
      password: '',
      confirmPassword: '',
      acceptedTerms: false as unknown as true,
    },
  });

  const password = watch('password') ?? '';

  function onSubmit(values: RegisterValues) {
    // Uniqueness — mobile and email must not already exist.
    const emailTaken = [...state.citizens, ...state.staff].some(
      (u) => u.email.toLowerCase() === values.email.toLowerCase()
    );
    const mobileTaken = [...state.citizens, ...state.staff].some(
      (u) => u.mobile === values.mobile
    );
    if (emailTaken) {
      setError('email', { message: 'An account with this email already exists' });
      return;
    }
    if (mobileTaken) {
      setError('mobile', { message: 'This mobile number is already registered' });
      return;
    }

    startRegistration(values);
    toast.success('Account created — verify your mobile to continue');
    router.push('/verify-otp?flow=register');
  }

  return (
    <AuthShell
      title="Create your citizen account"
      subtitle="It takes under a minute. You'll verify with a one-time passcode next."
      backHref="/login"
      backLabel="Back to sign in"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field
          label="Full name"
          htmlFor="fullName"
          error={errors.fullName?.message}
          required
        >
          <TextField
            id="fullName"
            icon={User}
            placeholder="Priya Menon"
            autoComplete="name"
            hasError={!!errors.fullName}
            {...register('fullName')}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Mobile number"
            htmlFor="mobile"
            error={errors.mobile?.message}
            required
          >
            <TextField
              id="mobile"
              icon={Phone}
              inputMode="numeric"
              placeholder="9876500011"
              autoComplete="tel"
              hasError={!!errors.mobile}
              {...register('mobile')}
            />
          </Field>
          <Field
            label="Email"
            htmlFor="email"
            error={errors.email?.message}
            required
          >
            <TextField
              id="email"
              icon={AtSign}
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              hasError={!!errors.email}
              {...register('email')}
            />
          </Field>
        </div>

        <Field
          label="Address"
          htmlFor="address"
          error={errors.address?.message}
          required
        >
          <TextField
            id="address"
            icon={MapPin}
            placeholder="House no., street, ward"
            autoComplete="street-address"
            hasError={!!errors.address}
            {...register('address')}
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
            placeholder="Create a strong password"
            autoComplete="new-password"
            hasError={!!errors.password}
            {...register('password')}
          />
        </Field>
        <PasswordStrength password={password} />

        <Field
          label="Confirm password"
          htmlFor="confirmPassword"
          error={errors.confirmPassword?.message}
          required
        >
          <PasswordField
            id="confirmPassword"
            placeholder="Re-enter your password"
            autoComplete="new-password"
            hasError={!!errors.confirmPassword}
            {...register('confirmPassword')}
          />
        </Field>

        <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-card p-3 text-sm text-muted-foreground">
          <input
            type="checkbox"
            className="mt-0.5 size-4 shrink-0 rounded border-input accent-primary"
            {...register('acceptedTerms')}
          />
          <span>
            I agree to the{' '}
            <span className="font-semibold text-primary">Terms of Service</span> and{' '}
            <span className="font-semibold text-primary">Privacy Policy</span> of the
            Riverside Municipal Body.
          </span>
        </label>
        {errors.acceptedTerms && (
          <p className="-mt-2 text-xs font-medium text-destructive" role="alert">
            {errors.acceptedTerms.message}
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full text-sm font-semibold"
          disabled={isSubmitting}
        >
          Continue to verification
          <ArrowRight className="size-4" />
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
