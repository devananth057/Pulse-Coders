import type {
  ComplaintPriority,
  ComplaintStatus,
  DepartmentSlug,
} from '@/types';

export const TEST_OTP = '123456';

/** Ordered lifecycle — order carries meaning and drives the Status Pipeline. */
export const STATUS_ORDER: ComplaintStatus[] = [
  "submitted",
  "in_progress",
  "verification",
  "resolved",
  "reopened",
];

interface StatusMeta {
  label: string;
  /** CSS variable-backed Tailwind color key. */
  color: string;
  /** Tint background class used on badges/chips. */
  tint: string;
  description: string;
}

export const STATUS_META: Record<ComplaintStatus, StatusMeta> = {
  submitted: {
    label: "Submitted",
    color: "var(--status-submitted)",
    tint: "bg-slate-100 text-slate-700 ring-slate-200",
    description: "Complaint submitted.",
  },

  in_progress: {
    label: "In Progress",
    color: "var(--status-progress)",
    tint: "bg-amber-50 text-amber-700 ring-amber-200",
    description: "Work has started.",
  },

verification: {
    label: "Verification",
    color: "var(--status-verified)",
    tint: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    description: "Waiting for citizen verification.",
  },

  resolved: {
    label: "Resolved",
    color: "var(--status-resolved)",
    tint: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    description: "Complaint completed.",
  },

  reopened: {
    label: "Reopened",
    color: "var(--status-submitted)",
    tint: "bg-red-50 text-red-700 ring-red-200",
    description: "Citizen rejected the work.",
  },
};
export const PRIORITY_META: Record<
  ComplaintPriority,
  { label: string; tint: string; rank: number }
> = {
  low: { label: 'Low', tint: 'bg-slate-100 text-slate-600 ring-slate-200', rank: 0 },
  medium: {
    label: 'Medium',
    tint: 'bg-sky-50 text-sky-700 ring-sky-200',
    rank: 1,
  },
  high: {
    label: 'High',
    tint: 'bg-orange-50 text-orange-700 ring-orange-200',
    rank: 2,
  },
  urgent: {
    label: 'Urgent',
    tint: 'bg-red-50 text-red-700 ring-red-200',
    rank: 3,
  },
};

export const DEPARTMENT_CATEGORIES: Record<DepartmentSlug, string[]> = {
  electricity: [
    'Power outage',
    'Damaged / sparking pole',
    'Street light not working',
    'Voltage fluctuation',
    'Exposed / hanging wires',
  ],
  water: [
    'No water supply',
    'Pipe leakage / burst',
    'Contaminated water',
    'Low pressure',
    'Sewer overflow',
  ],
  sanitation: [
    'Garbage not collected',
    'Overflowing bin',
    'Dead animal removal',
    'Public toilet issue',
    'Illegal dumping',
  ],
  roads: [
    'Pothole',
    'Broken footpath',
    'Damaged road sign',
    'Waterlogging',
    'Blocked drain / manhole',
  ],
};

export const PRIORITY_OPTIONS: {
  value: ComplaintPriority;
  label: string;
  hint: string;
}[] = [
  { value: 'low', label: 'Low', hint: 'Minor, no urgency' },
  { value: 'medium', label: 'Medium', hint: 'Should be looked at soon' },
  { value: 'high', label: 'High', hint: 'Affecting daily life' },
  { value: 'urgent', label: 'Urgent', hint: 'Safety risk / emergency' },
];

/** Home route per role after login. */
export const ROLE_HOME: Record<string, string> = {
  citizen: '/citizen/dashboard',
  admin: '/admin/dashboard',
};
