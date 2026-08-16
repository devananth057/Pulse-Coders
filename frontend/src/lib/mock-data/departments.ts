import type { Department } from '@/types';

// TODO: backend integration — departments will come from the API / DB.
export const departments: Department[] = [
  {
    slug: 'electricity',
    name: 'Electricity',
    shortName: 'Electricity',
    icon: 'Zap',
    description: 'Power supply, street lighting, and electrical hazards.',
    headId: 'staff-elec',
    fieldTeams: ['Grid Team A', 'Grid Team B', 'Lighting Crew'],
  },
  {
    slug: 'water',
    name: 'Water Supply',
    shortName: 'Water',
    icon: 'Droplets',
    description: 'Drinking water, pipelines, pressure, and sewage lines.',
    headId: 'staff-water',
    fieldTeams: ['Pipeline Crew', 'Quality Team', 'Sewer Unit'],
  },
  {
    slug: 'sanitation',
    name: 'Sanitation',
    shortName: 'Sanitation',
    icon: 'Trash2',
    description: 'Waste collection, public hygiene, and cleanliness.',
    headId: 'staff-sanit',
    fieldTeams: ['Collection Route 1', 'Collection Route 2', 'Rapid Response'],
  },
  {
    slug: 'roads',
    name: 'Roads & Infrastructure',
    shortName: 'Roads',
    icon: 'Construction',
    description: 'Roads, footpaths, drainage, and public signage.',
    headId: 'staff-roads',
    fieldTeams: ['Repair Squad', 'Drainage Team', 'Signage Crew'],
  },
];

export const departmentBySlug = Object.fromEntries(
  departments.map((d) => [d.slug, d])
) as Record<Department['slug'], Department>;
