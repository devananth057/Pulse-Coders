// CivicPulse domain types.
// Shaped as a near-1:1 match of what future API responses will look like,
// so backend integration is a swap, not a rewrite.

export type Role = 'citizen' | 'admin' | 'department' | 'fieldworker';

export type DepartmentSlug =
  | 'electricity'
  | 'water'
  | 'sanitation'
  | 'roads';

export type ComplaintStatus =
  | 'submitted'
  | 'in_progress'
  | 'verification'
  | 'resolved'
  | 'reopened';

export type ComplaintPriority =
  | "low"
  | "medium"
  | "high"
  | "urgent";

export type ComplaintChannel = 'text' | 'voice';

export interface Department {
  slug: DepartmentSlug;
  name: string;
  shortName: string;
  /** Lucide icon key resolved in the UI layer. */
  icon: string;
  description: string;
  /** id of the StaffMember who heads this department. */
  headId: string;
  fieldTeams: string[];
}

export interface Citizen {
  id: string;
  role: 'citizen';
  fullName: string;
  email: string;
  mobile: string;
  address: string;
  /** Plaintext only because this is a frontend-only mock. TODO: backend integration. */
  password: string;
  verified: boolean;
  createdAt: string;
  avatarColor: string;
}

export interface StaffMember {
  id: string;
  role: 'admin' | 'department' | 'fieldworker';
  fullName: string;
  email: string;
  mobile: string;
  password: string;
  /** Only set for department heads. */
  department?: DepartmentSlug;
  title: string;
  createdAt: string;
  avatarColor: string;
}

export type User = Citizen | StaffMember;

export interface ComplaintEvent {
  id: string;
  status: ComplaintStatus;
  note: string;
  actor: string;
  at: string;
}

export interface Complaint {
  id: string;
  /** Human-facing reference, e.g. CP-2026-0042. */
  reference: string;
  citizenId: string;
  citizenName: string;
  department: DepartmentSlug;
  category: string;
  channel: ComplaintChannel;
  title: string;
  description: string;
  location: string;
  status: ComplaintStatus;
  priority: ComplaintPriority;
  resolutionImage?: string;

resolutionRemarks?: string;

verifiedAt?: string;

reopenReason?: string;
  createdAt: string;
  updatedAt: string;
  timeline: ComplaintEvent[];
}
