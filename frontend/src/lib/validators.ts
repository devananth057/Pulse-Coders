import { z } from 'zod';

// Section 4 validation rules — enforced client-side even without a backend.

export const passwordSchema = z
  .string()
  .min(8, 'At least 8 characters')
  .regex(/[A-Z]/, 'Include an uppercase letter')
  .regex(/[0-9]/, 'Include a number')
  .regex(/[^A-Za-z0-9]/, 'Include a symbol');

export const mobileSchema = z
  .string()
  .regex(/^[0-9]{10}$/, 'Enter a valid 10-digit mobile number');

export const emailSchema = z.string().email('Enter a valid email address');

/** Password strength scoring for the meter (0–4). */
export function scorePassword(pw: string): {
  score: number;
  checks: { label: string; ok: boolean }[];
} {
  const checks = [
    { label: '8+ characters', ok: pw.length >= 8 },
    { label: 'Uppercase letter', ok: /[A-Z]/.test(pw) },
    { label: 'Number', ok: /[0-9]/.test(pw) },
    { label: 'Symbol', ok: /[^A-Za-z0-9]/.test(pw) },
  ];
  return { score: checks.filter((c) => c.ok).length, checks };
}

export const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Enter your full name'),
    mobile: mobileSchema,
    email: emailSchema,
    address: z.string().min(6, 'Enter your address'),
    password: passwordSchema,
    confirmPassword: z.string(),
    acceptedTerms: z.literal(true, {
      message: 'You must accept the terms to continue',
    }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type RegisterValues = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  identifier: z.string().min(1, 'Enter your email or mobile number'),
  password: z.string().min(1, 'Enter your password'),
  remember: z.boolean().optional(),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const forgotSchema = z.object({
  identifier: z.string().min(1, 'Enter your email or mobile number'),
});

export type ForgotValues = z.infer<typeof forgotSchema>;

export const resetSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type ResetValues = z.infer<typeof resetSchema>;

export const complaintSchema = z.object({

  department: z
    .enum(['electricity', 'water', 'sanitation', 'roads'])
    .optional(),

  category: z.string().optional(),

  title: z.string().optional(),

  description: z
    .string()
    .min(20, 'Describe the issue in a bit more detail'),

  location: z.string().optional(),

  priority: z.enum(['low', 'medium', 'high', 'urgent']),

});

export type ComplaintValues = z.infer<typeof complaintSchema>;

export const profileSchema = z.object({
  fullName: z.string().min(2, 'Enter your full name'),
  mobile: mobileSchema,
  email: emailSchema,
  address: z.string().min(6, 'Enter your address'),
});

export type ProfileValues = z.infer<typeof profileSchema>;

export const staffSchema = z.object({
  fullName: z.string().min(2, 'Enter the full name'),
  email: emailSchema,
  mobile: mobileSchema,
  department: z.enum(['electricity', 'water', 'sanitation', 'roads']),
  password: passwordSchema,
});

export type StaffValues = z.infer<typeof staffSchema>;
