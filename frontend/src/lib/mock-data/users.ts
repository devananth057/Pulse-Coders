import type { Citizen, StaffMember } from '@/types';

// Demo credentials (frontend-only). TODO: backend integration — real auth provider.
//
//   Administrator      admin@civicpulse.gov      Admin@2026
//   Electricity Head   elec@civicpulse.gov       Staff@2026
//   Water Head         water@civicpulse.gov      Staff@2026
//   Sanitation Head    sanitation@civicpulse.gov Staff@2026
//   Roads Head         roads@civicpulse.gov      Staff@2026
//   Citizen (Priya)    priya@example.com         Citizen@1
//   Citizen (Arjun)    arjun@example.com         Citizen@1
//   Electricity Field Worker  field.elec@civicpulse.gov       Staff@2026
//   Water Field Worker        field.water@civicpulse.gov     Staff@2026
//   Sanitation Field Worker   field.sanitation@civicpulse.gov Staff@2026
//   Roads Field Worker        field.roads@civicpulse.gov     Staff@2026

export const seedCitizens: Citizen[] = [
  {
    id: 'cit-priya',
    role: 'citizen',
    fullName: 'Priya Menon',
    email: 'priya@example.com',
    mobile: '9876500011',
    address: '14/B, Lake View Road, Ward 7, Riverside',
    password: 'Citizen@1',
    verified: true,
    createdAt: '2026-05-02T09:12:00.000Z',
    avatarColor: '#0f766e',
  },
  {
    id: 'cit-arjun',
    role: 'citizen',
    fullName: 'Arjun Rao',
    email: 'arjun@example.com',
    mobile: '9876500022',
    address: '221, Gandhi Nagar, Ward 3, Riverside',
    password: 'Citizen@1',
    verified: true,
    createdAt: '2026-05-10T14:40:00.000Z',
    avatarColor: '#4f46e5',
  },
  {
    id: 'cit-fatima',
    role: 'citizen',
    fullName: 'Fatima Sheikh',
    email: 'fatima@example.com',
    mobile: '9876500033',
    address: '8, Rose Lane, Ward 11, Riverside',
    password: 'Citizen@1',
    verified: true,
    createdAt: '2026-06-01T08:05:00.000Z',
    avatarColor: '#d97706',
  },
  {
    id: 'cit-david',
    role: 'citizen',
    fullName: 'David Fernandes',
    email: 'david@example.com',
    mobile: '9876500044',
    address: '73, Hill Street, Ward 5, Riverside',
    password: 'Citizen@1',
    verified: true,
    createdAt: '2026-06-14T18:22:00.000Z',
    avatarColor: '#059669',
  },
];

export const seedStaff: StaffMember[] = [
  {
    id: 'staff-admin',
    role: 'admin',
    fullName: 'Sunita Iyer',
    email: 'admin@civicpulse.gov',
    mobile: '9000000001',
    password: 'Admin@2026',
    title: 'System Administrator',
    createdAt: '2026-01-01T00:00:00.000Z',
    avatarColor: '#0a2540',
  },
  {
    id: 'staff-elec',
    role: 'department',
    fullName: 'Rakesh Nair',
    email: 'elec@civicpulse.gov',
    mobile: '9000000002',
    password: 'Staff@2026',
    department: 'electricity',
    title: 'Head, Electricity',
    createdAt: '2026-01-02T00:00:00.000Z',
    avatarColor: '#d97706',
  },
  {
    id: 'staff-water',
    role: 'department',
    fullName: 'Meera Krishnan',
    email: 'water@civicpulse.gov',
    mobile: '9000000003',
    password: 'Staff@2026',
    department: 'water',
    title: 'Head, Water Supply',
    createdAt: '2026-01-02T00:00:00.000Z',
    avatarColor: '#0284c7',
  },
  {
    id: 'staff-sanit',
    role: 'department',
    fullName: 'Imran Qureshi',
    email: 'sanitation@civicpulse.gov',
    mobile: '9000000004',
    password: 'Staff@2026',
    department: 'sanitation',
    title: 'Head, Sanitation',
    createdAt: '2026-01-02T00:00:00.000Z',
    avatarColor: '#059669',
  },
  {
    id: 'staff-roads',
    role: 'department',
    fullName: 'Lakshmi Pillai',
    email: 'roads@civicpulse.gov',
    mobile: '9000000005',
    password: 'Staff@2026',
    department: 'roads',
    title: 'Head, Roads & Infrastructure',
    createdAt: '2026-01-02T00:00:00.000Z',
    avatarColor: '#4f46e5',
  },
    {
    id: 'staff-elec-field',
    role: 'fieldworker',
    fullName: 'Electricity Field Worker',
    email: 'field.elec@civicpulse.gov',
    mobile: '9000000010',
    password: 'Staff@2026',
    department: 'electricity',
    title: 'Field Worker, Electricity',
    createdAt: '2026-01-03T00:00:00.000Z',
    avatarColor: '#059669',
  },
  {
    id: 'staff-water-field',
    role: 'fieldworker',
    fullName: 'Water Field Worker',
    email: 'field.water@civicpulse.gov',
    mobile: '9000000011',
    password: 'Staff@2026',
    department: 'water',
    title: 'Field Worker, Water Supply',
    createdAt: '2026-01-03T00:00:00.000Z',
    avatarColor: '#0284c7',
  },
  {
    id: 'staff-sanit-field',
    role: 'fieldworker',
    fullName: 'Sanitation Field Worker',
    email: 'field.sanitation@civicpulse.gov',
    mobile: '9000000012',
    password: 'Staff@2026',
    department: 'sanitation',
    title: 'Field Worker, Sanitation',
    createdAt: '2026-01-03T00:00:00.000Z',
    avatarColor: '#059669',
  },
  {
    id: 'staff-roads-field',
    role: 'fieldworker',
    fullName: 'Roads Field Worker',
    email: 'field.roads@civicpulse.gov',
    mobile: '9000000013',
    password: 'Staff@2026',
    department: 'roads',
    title: 'Field Worker, Roads & Infrastructure',
    createdAt: '2026-01-03T00:00:00.000Z',
    avatarColor: '#4f46e5',
  },
];

