'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { User, AtSign, Phone, MapPin, Save, BadgeCheck } from 'lucide-react';
import { useStore } from '@/lib/store';
import { PageHeader } from '@/components/shared/dashboard-shell';
import { RoleBadge } from '@/components/shared/role-badge';
import { Field, TextField } from '@/components/shared/field';
import { Button } from '@/components/ui/button';
import { profileSchema, type ProfileValues } from '@/lib/validators';
import { initials, formatDate } from '@/lib/format';
import type { Citizen } from '@/types';

export default function CitizenProfile() {
  const { currentUser, state, updateCitizen } = useStore();
  const citizen = currentUser as Citizen | null;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    values: citizen
      ? {
          fullName: citizen.fullName,
          mobile: citizen.mobile,
          email: citizen.email,
          address: citizen.address,
        }
      : undefined,
  });

  if (!citizen) return null;

  function onSubmit(values: ProfileValues) {
    if (!citizen) return;
    const emailTaken = [...state.citizens, ...state.staff].some(
      (u) => u.id !== citizen.id && u.email.toLowerCase() === values.email.toLowerCase()
    );
    const mobileTaken = [...state.citizens, ...state.staff].some(
      (u) => u.id !== citizen.id && u.mobile === values.mobile
    );
    if (emailTaken) {
      setError('email', { message: 'Another account already uses this email' });
      return;
    }
    if (mobileTaken) {
      setError('mobile', { message: 'Another account already uses this number' });
      return;
    }
    updateCitizen({ ...citizen, ...values });
    toast.success('Profile updated');
    // TODO: backend integration — PATCH /citizens/:id
  }

  return (
    <div>
      <PageHeader
        title="Your profile"
        description="Keep your contact details up to date so we can reach you about complaints."
        badge={<RoleBadge user={citizen} />}
      />

      <div className="grid gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]">
        {/* Identity card */}
        <aside>
          <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
            <span
              className="mx-auto flex size-20 items-center justify-center rounded-full text-2xl font-bold text-white"
              style={{ backgroundColor: citizen.avatarColor }}
            >
              {initials(citizen.fullName)}
            </span>
            <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
              {citizen.fullName}
            </h2>
            <p className="text-sm text-muted-foreground">{citizen.email}</p>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/30">
              <BadgeCheck className="size-3.5" />
              Verified account
            </div>
            <p className="mt-4 border-t border-border pt-4 text-xs text-muted-foreground">
              Member since {formatDate(citizen.createdAt)}
            </p>
          </div>
        </aside>

        {/* Edit form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6"
          noValidate
        >
          <Field
            label="Full name"
            htmlFor="fullName"
            error={errors.fullName?.message}
            required
          >
            <TextField
              id="fullName"
              icon={User}
              hasError={!!errors.fullName}
              {...register('fullName')}
            />
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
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
              hasError={!!errors.address}
              {...register('address')}
            />
          </Field>

          <div className="flex justify-end border-t border-border pt-5">
            <Button type="submit" disabled={isSubmitting || !isDirty}>
              <Save className="size-4" />
              Save changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
