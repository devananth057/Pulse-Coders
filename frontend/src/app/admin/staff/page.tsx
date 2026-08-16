'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  UserPlus,
  Trash2,
  Mail,
  Phone,
  ShieldCheck,
  User,
  AtSign,
} from 'lucide-react';
import { useStore } from '@/lib/store';
import { PageHeader } from '@/components/shared/dashboard-shell';
import { DeptIcon } from '@/components/shared/dept-icon';
import {
  Field,
  TextField,
  PasswordField,
  SelectField,
} from '@/components/shared/field';
import { PasswordStrength } from '@/components/shared/password-strength';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { departments, departmentBySlug } from '@/lib/mock-data';
import { staffSchema, type StaffValues } from '@/lib/validators';
import { initials } from '@/lib/format';
import type { DepartmentSlug, StaffMember } from '@/types';

export default function AdminStaff() {
  const { state, addStaff, removeStaff } = useStore();
  const [createOpen, setCreateOpen] = useState(false);
  const [target, setTarget] = useState<StaffMember | null>(null);

  const admins = state.staff.filter((s) => s.role === 'admin');
  const heads = state.staff.filter((s) => s.role === 'department');

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<StaffValues>({
    resolver: zodResolver(staffSchema),
    defaultValues: {
      fullName: '',
      email: '',
      mobile: '',
      department: '' as unknown as DepartmentSlug,
      password: '',
    },
  });

  const password = watch('password') ?? '';

  function onCreate(values: StaffValues) {
    const taken = state.staff.some(
      (s) => s.email.toLowerCase() === values.email.toLowerCase()
    );
    if (taken) {
      setError('email', { message: 'A staff account with this email exists' });
      return;
    }
    addStaff({
      role: 'department',
      fullName: values.fullName,
      email: values.email,
      mobile: values.mobile,
      password: values.password,
      department: values.department,
      title: `Head, ${departmentBySlug[values.department].name}`,
    });
    toast.success(`${values.fullName} added as ${departmentBySlug[values.department].shortName} head`);
    reset();
    setCreateOpen(false);
  }

  function confirmRemove() {
    if (!target) return;
    removeStaff(target.id);
    toast.success(`Removed ${target.fullName}`);
    setTarget(null);
  }

  return (
    <div>
      <PageHeader
        title="Staff accounts"
        description="Administrators and department heads. Staff never self-register."
        actions={
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger
              render={
                <Button className="h-10">
                  <UserPlus className="size-4" />
                  Add staff
                </Button>
              }
            />
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Add a department head</DialogTitle>
                <DialogDescription>
                  Create a staff login for a department head. They’ll manage
                  complaints for their department only.
                </DialogDescription>
              </DialogHeader>
              <form
                onSubmit={handleSubmit(onCreate)}
                className="space-y-4"
                noValidate
              >
                <Field
                  label="Full name"
                  htmlFor="s-name"
                  error={errors.fullName?.message}
                  required
                >
                  <TextField
                    id="s-name"
                    icon={User}
                    placeholder="Full name"
                    hasError={!!errors.fullName}
                    {...register('fullName')}
                  />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Email"
                    htmlFor="s-email"
                    error={errors.email?.message}
                    required
                  >
                    <TextField
                      id="s-email"
                      icon={AtSign}
                      type="email"
                      placeholder="name@civicpulse.gov"
                      hasError={!!errors.email}
                      {...register('email')}
                    />
                  </Field>
                  <Field
                    label="Mobile"
                    htmlFor="s-mobile"
                    error={errors.mobile?.message}
                    required
                  >
                    <TextField
                      id="s-mobile"
                      icon={Phone}
                      inputMode="numeric"
                      placeholder="9000000000"
                      hasError={!!errors.mobile}
                      {...register('mobile')}
                    />
                  </Field>
                </div>
                <Field
                  label="Department"
                  htmlFor="s-dept"
                  error={errors.department?.message}
                  required
                >
                  <SelectField
                    id="s-dept"
                    placeholder="Choose a department"
                    hasError={!!errors.department}
                    {...register('department')}
                  >
                    {departments.map((d) => (
                      <option key={d.slug} value={d.slug}>
                        {d.name}
                      </option>
                    ))}
                  </SelectField>
                </Field>
                <Field
                  label="Temporary password"
                  htmlFor="s-pw"
                  error={errors.password?.message}
                  required
                >
                  <PasswordField
                    id="s-pw"
                    placeholder="Set a starting password"
                    hasError={!!errors.password}
                    {...register('password')}
                  />
                </Field>
                <PasswordStrength password={password} />
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setCreateOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting}>
                    <UserPlus className="size-4" />
                    Create account
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      {/* Administrators */}
      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Administrator
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {admins.map((s) => (
            <div
              key={s.id}
              className="rounded-2xl border border-border bg-card p-4 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span
                  className="flex size-11 items-center justify-center rounded-full text-sm font-bold text-white"
                  style={{ backgroundColor: s.avatarColor }}
                >
                  {initials(s.fullName)}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">{s.fullName}</p>
                  <p className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                    <ShieldCheck className="size-3.5" />
                    {s.title}
                  </p>
                </div>
              </div>
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                <p className="flex items-center gap-1.5">
                  <Mail className="size-3.5" /> {s.email}
                </p>
                <p className="flex items-center gap-1.5">
                  <Phone className="size-3.5" /> {s.mobile}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Department heads */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Department heads ({heads.length})
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {heads.map((s) => (
            <div
              key={s.id}
              className="group rounded-2xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span
                    className="flex size-11 items-center justify-center rounded-full text-sm font-bold text-white"
                    style={{ backgroundColor: s.avatarColor }}
                  >
                    {initials(s.fullName)}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{s.fullName}</p>
                    {s.department && (
                      <p className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                        <DeptIcon slug={s.department} className="size-3.5" />
                        {departmentBySlug[s.department].name}
                      </p>
                    )}
                  </div>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  // Visible by default so touch users (no hover) and keyboard
                  // users can reach it; hover-reveal is a desktop-only refinement.
                  className="text-muted-foreground transition-opacity hover:bg-destructive/10 hover:text-destructive focus-visible:opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100"
                  onClick={() => setTarget(s)}
                  aria-label={`Remove ${s.fullName}`}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                <p className="flex items-center gap-1.5">
                  <Mail className="size-3.5" /> {s.email}
                </p>
                <p className="flex items-center gap-1.5">
                  <Phone className="size-3.5" /> {s.mobile}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Confirm remove */}
      <Dialog open={!!target} onOpenChange={(o) => !o && setTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove staff account?</DialogTitle>
            <DialogDescription>
              <span className="font-semibold text-foreground">
                {target?.fullName}
              </span>{' '}
              will lose access to their department dashboard. This can’t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmRemove}>
              <Trash2 className="size-4" />
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
