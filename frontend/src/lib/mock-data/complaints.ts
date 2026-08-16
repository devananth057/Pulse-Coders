import type { Complaint, ComplaintPriority, DepartmentSlug } from '@/types';

const DEPT_HEAD: Record<DepartmentSlug, string> = {
  electricity: 'Rakesh Nair',
  water: 'Meera Krishnan',
  sanitation: 'Imran Qureshi',
  roads: 'Lakshmi Pillai',
};

/**
 * Builds a closed (verified) historical complaint with a full five-stage
 * timeline. Older records are all closed, which is what a real municipal
 * archive looks like — and it gives the analytics trend real shape.
 */
function archived(input: {
  n: number;
  citizenId: string;
  citizenName: string;
  department: DepartmentSlug;
  category: string;
  title: string;
  description: string;
  location: string;
  priority: ComplaintPriority;
  team: string;
  /** Date the complaint was filed, YYYY-MM-DD. */
  filed: string;
  /** Whole days from filing to closure. */
  days: number;
  channel?: 'text' | 'voice';
}): Complaint {
  const head = DEPT_HEAD[input.department];
  const at = (dayOffset: number, hour: number) => {
    const d = new Date(`${input.filed}T00:00:00.000Z`);
    d.setUTCDate(d.getUTCDate() + dayOffset);
    d.setUTCHours(hour, 0, 0, 0);
    return d.toISOString();
  };
  const createdAt = at(0, 9);
  const closedAt = at(input.days, 15);

  return {
    id: `cmp-${String(input.n).padStart(4, '0')}`,
    reference: `CP-2026-${String(input.n).padStart(4, '0')}`,
    citizenId: input.citizenId,
    citizenName: input.citizenName,
    department: input.department,
    category: input.category,
    channel: input.channel ?? 'text',
    title: input.title,
    description: input.description,
    location: input.location,
    status: 'resolved',
    priority: input.priority,
    createdAt,
    updatedAt: closedAt,
    timeline: [
      {
        id: 'e1',
        status: 'submitted',
        note: 'Complaint filed by citizen.',
        actor: input.citizenName,
        at: createdAt,
      },
      {
        id: 'e2',
        status: 'in_progress',
        note: `Routed to the department and assigned to ${input.team}.`,
        actor: head,
        at: at(Math.max(1, Math.round(input.days * 0.2)), 11),
      },
      {
        id: 'e3',
        status: 'in_progress',
        note: 'Field team on site and work underway.',
        actor: input.team,
        at: at(Math.max(1, Math.round(input.days * 0.5)), 13),
      },
      {
        id: 'e4',
        status: 'resolved',
        note: 'Work completed and reported back to the department.',
        actor: input.team,
        at: at(Math.max(2, input.days - 1), 16),
      },
      {
        id: 'e5',
        status: 'resolved',
        note: 'Checked on the ground by the department head. Closing complaint.',
        actor: head,
        at: closedAt,
      },
    ],
  };
}

// TODO: backend integration — complaints will be fetched from the API.
export const seedComplaints: Complaint[] = [
  {
    id: 'cmp-0001',
    reference: 'CP-2026-0001',
    citizenId: 'cit-priya',
    citizenName: 'Priya Menon',
    department: 'electricity',
    category: 'Street light not working',
    channel: 'text',
    title: 'Three street lights dark on Lake View Road',
    description:
      'The stretch between the temple and the bus stop has been pitch dark for a week. It feels unsafe walking home after 8pm.',
    location: 'Lake View Road, Ward 7',
    status: 'resolved',
    priority: 'high',
    
    createdAt: '2026-06-20T18:30:00.000Z',
    updatedAt: '2026-06-24T11:00:00.000Z',
    timeline: [
      { id: 'e1', status: 'submitted', note: 'Complaint filed by citizen.', actor: 'Priya Menon', at: '2026-06-20T18:30:00.000Z' },
      { id: 'e2', status: 'in_progress', note: 'Routed to Electricity, assigned to Lighting Crew.', actor: 'Rakesh Nair', at: '2026-06-21T09:15:00.000Z' },
      { id: 'e3', status: 'in_progress', note: 'Crew dispatched to inspect the feeder line.', actor: 'Lighting Crew', at: '2026-06-22T10:00:00.000Z' },
      { id: 'e4', status: 'resolved', note: 'Three fixtures replaced, tested working.', actor: 'Lighting Crew', at: '2026-06-23T16:40:00.000Z' },
      { id: 'e5', status: 'resolved', note: 'Site re-checked at night. Closing complaint.', actor: 'Rakesh Nair', at: '2026-06-24T11:00:00.000Z' },
    ],
  },
  {
    id: 'cmp-0002',
    reference: 'CP-2026-0002',
    citizenId: 'cit-arjun',
    citizenName: 'Arjun Rao',
    department: 'water',
    category: 'Pipe leakage / burst',
    channel: 'text',
    title: 'Water gushing from a burst pipe near Gandhi Nagar gate',
    description:
      'A main line burst this morning. Drinking water is being wasted and the road is flooding fast.',
    location: 'Gandhi Nagar, Ward 3',
    status: 'in_progress',
    priority: 'urgent',
    
    createdAt: '2026-07-13T07:10:00.000Z',
    updatedAt: '2026-07-14T09:30:00.000Z',
    timeline: [
      { id: 'e1', status: 'submitted', note: 'Complaint filed by citizen.', actor: 'Arjun Rao', at: '2026-07-13T07:10:00.000Z' },
      { id: 'e2', status: 'in_progress', note: 'Emergency assignment to Pipeline Crew.', actor: 'Meera Krishnan', at: '2026-07-13T07:45:00.000Z' },
      { id: 'e3', status: 'in_progress', note: 'Main valve shut, excavation started.', actor: 'Pipeline Crew', at: '2026-07-14T09:30:00.000Z' },
    ],
  },
  {
    id: 'cmp-0003',
    reference: 'CP-2026-0003',
    citizenId: 'cit-fatima',
    citizenName: 'Fatima Sheikh',
    department: 'sanitation',
    category: 'Garbage not collected',
    channel: 'voice',
    title: 'Garbage uncollected for 4 days on Rose Lane',
    description:
      'The collection truck has skipped our lane all week. Bins are overflowing and stray dogs are scattering waste.',
    location: 'Rose Lane, Ward 11',
    status: 'in_progress',
    priority: 'medium',
    
    createdAt: '2026-07-12T06:50:00.000Z',
    updatedAt: '2026-07-13T10:20:00.000Z',
    timeline: [
      { id: 'e1', status: 'submitted', note: 'Voice complaint transcribed and filed.', actor: 'Fatima Sheikh', at: '2026-07-12T06:50:00.000Z' },
      { id: 'e2', status: 'in_progress', note: 'Assigned to Collection Route 2 for next-day pickup.', actor: 'Imran Qureshi', at: '2026-07-13T10:20:00.000Z' },
    ],
  },
  {
    id: 'cmp-0004',
    reference: 'CP-2026-0004',
    citizenId: 'cit-david',
    citizenName: 'David Fernandes',
    department: 'roads',
    category: 'Pothole',
    channel: 'text',
    title: 'Deep pothole causing two-wheeler skids on Hill Street',
    description:
      'A large pothole near the school gate has already caused a couple of falls. Needs urgent filling before monsoon worsens it.',
    location: 'Hill Street, Ward 5',
    status: 'resolved',
    priority: 'high',
    
    createdAt: '2026-07-02T08:00:00.000Z',
    updatedAt: '2026-07-11T15:10:00.000Z',
    timeline: [
      { id: 'e1', status: 'submitted', note: 'Complaint filed by citizen.', actor: 'David Fernandes', at: '2026-07-02T08:00:00.000Z' },
      { id: 'e2', status: 'in_progress', note: 'Assigned to Repair Squad.', actor: 'Lakshmi Pillai', at: '2026-07-03T09:00:00.000Z' },
      { id: 'e3', status: 'in_progress', note: 'Material arranged, work scheduled.', actor: 'Repair Squad', at: '2026-07-08T11:20:00.000Z' },
      { id: 'e4', status: 'resolved', note: 'Pothole filled and levelled.', actor: 'Repair Squad', at: '2026-07-11T15:10:00.000Z' },
    ],
  },
  {
    id: 'cmp-0005',
    reference: 'CP-2026-0005',
    citizenId: 'cit-priya',
    citizenName: 'Priya Menon',
    department: 'sanitation',
    category: 'Overflowing bin',
    channel: 'text',
    title: 'Community bin overflowing near the market',
    description:
      'The shared bin at the Ward 7 market entrance is overflowing and smells terrible in the heat.',
    location: 'Ward 7 Market',
    status: 'submitted',
    priority: 'medium',
    createdAt: '2026-07-14T17:05:00.000Z',
    updatedAt: '2026-07-14T17:05:00.000Z',
    timeline: [
      { id: 'e1', status: 'submitted', note: 'Complaint filed by citizen.', actor: 'Priya Menon', at: '2026-07-14T17:05:00.000Z' },
    ],
  },
  {
    id: 'cmp-0006',
    reference: 'CP-2026-0006',
    citizenId: 'cit-arjun',
    citizenName: 'Arjun Rao',
    department: 'electricity',
    category: 'Voltage fluctuation',
    channel: 'text',
    title: 'Frequent voltage dips damaging appliances',
    description:
      'Over the last few evenings the voltage keeps dropping and surging. A neighbour already lost a fridge to it.',
    location: 'Gandhi Nagar, Ward 3',
    status: 'in_progress',
    priority: 'medium',
    
    createdAt: '2026-07-09T19:20:00.000Z',
    updatedAt: '2026-07-13T12:00:00.000Z',
    timeline: [
      { id: 'e1', status: 'submitted', note: 'Complaint filed by citizen.', actor: 'Arjun Rao', at: '2026-07-09T19:20:00.000Z' },
      { id: 'e2', status: 'in_progress', note: 'Assigned to Grid Team A for load inspection.', actor: 'Rakesh Nair', at: '2026-07-10T09:40:00.000Z' },
      { id: 'e3', status: 'in_progress', note: 'Transformer load being measured across the day.', actor: 'Grid Team A', at: '2026-07-13T12:00:00.000Z' },
    ],
  },
  {
    id: 'cmp-0007',
    reference: 'CP-2026-0007',
    citizenId: 'cit-david',
    citizenName: 'David Fernandes',
    department: 'water',
    category: 'Contaminated water',
    channel: 'text',
    title: 'Tap water smells and looks muddy',
    description:
      'Since yesterday the tap water is brownish and has an odd smell. We have stopped drinking it and are buying cans.',
    location: 'Hill Street, Ward 5',
    status: 'resolved',
    priority: 'high',
    
    createdAt: '2026-06-28T07:30:00.000Z',
    updatedAt: '2026-07-03T14:00:00.000Z',
    timeline: [
      { id: 'e1', status: 'submitted', note: 'Complaint filed by citizen.', actor: 'David Fernandes', at: '2026-06-28T07:30:00.000Z' },
      { id: 'e2', status: 'in_progress', note: 'Assigned to Quality Team for sampling.', actor: 'Meera Krishnan', at: '2026-06-28T10:00:00.000Z' },
      { id: 'e3', status: 'in_progress', note: 'Samples collected, line flushed.', actor: 'Quality Team', at: '2026-06-30T11:00:00.000Z' },
      { id: 'e4', status: 'resolved', note: 'Contamination cleared, tests within safe limits.', actor: 'Quality Team', at: '2026-07-02T16:30:00.000Z' },
      { id: 'e5', status: 'resolved', note: 'Follow-up sample confirmed safe. Closed.', actor: 'Meera Krishnan', at: '2026-07-03T14:00:00.000Z' },
    ],
  },
  {
    id: 'cmp-0008',
    reference: 'CP-2026-0008',
    citizenId: 'cit-fatima',
    citizenName: 'Fatima Sheikh',
    department: 'roads',
    category: 'Blocked drain / manhole',
    channel: 'voice',
    title: 'Open manhole on the footpath outside the clinic',
    description:
      'The manhole cover is missing and the drain is blocked. It is a serious hazard, especially at night.',
    location: 'Rose Lane, Ward 11',
    status: 'submitted',
    priority: 'urgent',
    createdAt: '2026-07-14T20:15:00.000Z',
    updatedAt: '2026-07-14T20:15:00.000Z',
    timeline: [
      { id: 'e1', status: 'submitted', note: 'Voice complaint transcribed and filed.', actor: 'Fatima Sheikh', at: '2026-07-14T20:15:00.000Z' },
    ],
  },
  {
    id: 'cmp-0009',
    reference: 'CP-2026-0009',
    citizenId: 'cit-priya',
    citizenName: 'Priya Menon',
    department: 'water',
    category: 'Low pressure',
    channel: 'text',
    title: 'Very low water pressure on upper floors',
    description:
      'Water barely reaches the second floor in the mornings. It has been getting worse over the past two weeks.',
    location: 'Lake View Road, Ward 7',
    status: 'in_progress',
    priority: 'low',
    
    createdAt: '2026-07-11T06:30:00.000Z',
    updatedAt: '2026-07-12T09:00:00.000Z',
    timeline: [
      { id: 'e1', status: 'submitted', note: 'Complaint filed by citizen.', actor: 'Priya Menon', at: '2026-07-11T06:30:00.000Z' },
      { id: 'e2', status: 'in_progress', note: 'Assigned to Pipeline Crew for pressure survey.', actor: 'Meera Krishnan', at: '2026-07-12T09:00:00.000Z' },
    ],
  },
  {
    id: 'cmp-0010',
    reference: 'CP-2026-0010',
    citizenId: 'cit-arjun',
    citizenName: 'Arjun Rao',
    department: 'roads',
    category: 'Waterlogging',
    channel: 'text',
    title: 'Junction floods after every heavy shower',
    description:
      'The Ward 3 junction turns into a pond after 10 minutes of rain because the side drain never drains properly.',
    location: 'Gandhi Nagar Junction, Ward 3',
    status: 'in_progress',
    priority: 'medium',
    
    createdAt: '2026-07-05T13:00:00.000Z',
    updatedAt: '2026-07-13T08:30:00.000Z',
    timeline: [
      { id: 'e1', status: 'submitted', note: 'Complaint filed by citizen.', actor: 'Arjun Rao', at: '2026-07-05T13:00:00.000Z' },
      { id: 'e2', status: 'in_progress', note: 'Assigned to Drainage Team.', actor: 'Lakshmi Pillai', at: '2026-07-06T10:00:00.000Z' },
      { id: 'e3', status: 'in_progress', note: 'De-silting of the side drain underway.', actor: 'Drainage Team', at: '2026-07-13T08:30:00.000Z' },
    ],
  },
  {
    id: 'cmp-0011',
    reference: 'CP-2026-0011',
    citizenId: 'cit-david',
    citizenName: 'David Fernandes',
    department: 'electricity',
    category: 'Exposed / hanging wires',
    channel: 'text',
    title: 'Low-hanging live wire over the parking lane',
    description:
      'A cable has come loose and hangs low enough to touch a truck roof. Genuinely dangerous.',
    location: 'Hill Street, Ward 5',
    status: 'in_progress',
    priority: 'urgent',
    
    createdAt: '2026-07-13T15:45:00.000Z',
    updatedAt: '2026-07-14T08:00:00.000Z',
    timeline: [
      { id: 'e1', status: 'submitted', note: 'Complaint filed by citizen.', actor: 'David Fernandes', at: '2026-07-13T15:45:00.000Z' },
      { id: 'e2', status: 'in_progress', note: 'Priority assignment to Grid Team B.', actor: 'Rakesh Nair', at: '2026-07-14T08:00:00.000Z' },
    ],
  },
  {
    id: 'cmp-0012',
    reference: 'CP-2026-0012',
    citizenId: 'cit-fatima',
    citizenName: 'Fatima Sheikh',
    department: 'sanitation',
    category: 'Illegal dumping',
    channel: 'text',
    title: 'Construction debris dumped on the empty plot',
    description:
      'Someone is dumping construction waste on the corner plot every few nights. It is attracting more litter.',
    location: 'Rose Lane, Ward 11',
    status: 'resolved',
    priority: 'low',
    
    createdAt: '2026-06-30T09:00:00.000Z',
    updatedAt: '2026-07-06T12:00:00.000Z',
    timeline: [
      { id: 'e1', status: 'submitted', note: 'Complaint filed by citizen.', actor: 'Fatima Sheikh', at: '2026-06-30T09:00:00.000Z' },
      { id: 'e2', status: 'in_progress', note: 'Assigned to Rapid Response.', actor: 'Imran Qureshi', at: '2026-07-01T10:00:00.000Z' },
      { id: 'e3', status: 'in_progress', note: 'Debris cleared, warning board placed.', actor: 'Rapid Response', at: '2026-07-04T11:30:00.000Z' },
      { id: 'e4', status: 'resolved', note: 'Plot cleaned; monitoring for repeat dumping.', actor: 'Rapid Response', at: '2026-07-06T12:00:00.000Z' },
    ],
  },

  // ---------------------------------------------------------------------
  // Closed archive (Feb–Jun 2026). Gives analytics a real multi-month trend
  // and a believable resolution rate instead of a two-point straight line.
  // ---------------------------------------------------------------------
  archived({
    n: 13, citizenId: 'cit-priya', citizenName: 'Priya Menon',
    department: 'roads', category: 'Pothole',
    title: 'Deep pothole at the Lake View Road junction',
    description: 'Two-wheelers swerve around it every morning. Someone will be hit.',
    location: 'Lake View Road, Ward 7', priority: 'high',
    team: 'Repair Squad', filed: '2026-02-06', days: 9,
  }),
  archived({
    n: 14, citizenId: 'cit-david', citizenName: 'David Fernandes',
    department: 'sanitation', category: 'Garbage not collected',
    title: 'Bins on Church Street missed for four days',
    description: 'The collection van has skipped our lane since Monday. It is starting to smell.',
    location: 'Church Street, Ward 2', priority: 'medium',
    team: 'Collection Route 1', filed: '2026-02-19', days: 5,
  }),
  archived({
    n: 15, citizenId: 'cit-arjun', citizenName: 'Arjun Rao',
    department: 'water', category: 'Low pressure',
    title: 'Barely a trickle on the third floor',
    description: 'Pressure drops to nothing between 7am and 10am, exactly when everyone needs it.',
    location: 'Gandhi Nagar, Ward 3', priority: 'medium',
    team: 'Quality Team', filed: '2026-03-03', days: 12,
  }),
  archived({
    n: 16, citizenId: 'cit-fatima', citizenName: 'Fatima Sheikh',
    department: 'electricity', category: 'Power outage',
    title: 'Repeated evening outages in Rose Colony',
    description: 'Power cuts out around 8pm most days and returns after an hour. Happening all week.',
    location: 'Rose Colony, Ward 5', priority: 'high',
    team: 'Grid Team A', filed: '2026-03-14', days: 7,
  }),
  archived({
    n: 17, citizenId: 'cit-priya', citizenName: 'Priya Menon',
    department: 'roads', category: 'Blocked drain / manhole',
    title: 'Storm drain blocked before the monsoon',
    description: 'The drain outside the school is choked with silt. It flooded badly last year.',
    location: 'School Road, Ward 7', priority: 'medium',
    team: 'Drainage Team', filed: '2026-03-27', days: 11,
  }),
  archived({
    n: 18, citizenId: 'cit-david', citizenName: 'David Fernandes',
    department: 'electricity', category: 'Street light not working',
    title: 'Market lane completely unlit after dusk',
    description: 'Six lights along the market stretch are out. Shoppers are walking in the dark.',
    location: 'Market Lane, Ward 2', priority: 'medium',
    team: 'Lighting Crew', filed: '2026-04-05', days: 6, channel: 'voice',
  }),
  archived({
    n: 19, citizenId: 'cit-arjun', citizenName: 'Arjun Rao',
    department: 'sanitation', category: 'Overflowing bin',
    title: 'Community bin overflowing near the bus stop',
    description: 'Waste is spilling onto the footpath and stray dogs are pulling it apart.',
    location: 'Gandhi Nagar, Ward 3', priority: 'medium',
    team: 'Rapid Response', filed: '2026-04-16', days: 4,
  }),
  archived({
    n: 20, citizenId: 'cit-fatima', citizenName: 'Fatima Sheikh',
    department: 'water', category: 'Sewer overflow',
    title: 'Sewage backing up into the lane',
    description: 'A manhole near the corner shop has been overflowing since yesterday evening.',
    location: 'Rose Colony, Ward 5', priority: 'urgent',
    team: 'Sewer Unit', filed: '2026-04-24', days: 3,
  }),
  archived({
    n: 21, citizenId: 'cit-priya', citizenName: 'Priya Menon',
    department: 'electricity', category: 'Exposed / hanging wires',
    title: 'Low-hanging cable across the footpath',
    description: 'A cable has come loose from the pole and hangs at head height over the walkway.',
    location: 'Temple Street, Ward 7', priority: 'urgent',
    team: 'Grid Team B', filed: '2026-05-04', days: 2,
  }),
  archived({
    n: 22, citizenId: 'cit-david', citizenName: 'David Fernandes',
    department: 'roads', category: 'Broken footpath',
    title: 'Cracked footpath slabs outside the clinic',
    description: 'Several slabs have lifted. An elderly neighbour tripped on them last week.',
    location: 'Church Street, Ward 2', priority: 'high',
    team: 'Repair Squad', filed: '2026-05-12', days: 10,
  }),
  archived({
    n: 23, citizenId: 'cit-arjun', citizenName: 'Arjun Rao',
    department: 'water', category: 'Contaminated water',
    title: 'Tap water running cloudy since Tuesday',
    description: 'Water from the kitchen tap is murky with a faint smell. We have stopped drinking it.',
    location: 'Gandhi Nagar, Ward 3', priority: 'urgent',
    team: 'Quality Team', filed: '2026-05-21', days: 5,
  }),
  archived({
    n: 24, citizenId: 'cit-fatima', citizenName: 'Fatima Sheikh',
    department: 'sanitation', category: 'Public toilet issue',
    title: 'Public toilet at the park has no water',
    description: 'The facility has been unusable for a week. It is the only one in the park.',
    location: 'Rose Colony Park, Ward 5', priority: 'medium',
    team: 'Collection Route 2', filed: '2026-05-29', days: 8,
  }),
  archived({
    n: 25, citizenId: 'cit-priya', citizenName: 'Priya Menon',
    department: 'roads', category: 'Damaged road sign',
    title: 'Stop sign knocked down at the crossing',
    description: 'The sign at the school crossing was hit and is lying flat in the grass.',
    location: 'School Road, Ward 7', priority: 'high',
    team: 'Signage Crew', filed: '2026-06-03', days: 4,
  }),
  archived({
    n: 26, citizenId: 'cit-david', citizenName: 'David Fernandes',
    department: 'water', category: 'Pipe leakage / burst',
    title: 'Constant leak from the roadside pipe',
    description: 'Clean water has been running down the gutter for days. It seems like a waste.',
    location: 'Church Street, Ward 2', priority: 'medium',
    team: 'Pipeline Crew', filed: '2026-06-09', days: 6, channel: 'voice',
  }),
  archived({
    n: 27, citizenId: 'cit-arjun', citizenName: 'Arjun Rao',
    department: 'electricity', category: 'Voltage fluctuation',
    title: 'Voltage swings damaged the fridge',
    description: 'Lights dim and surge through the evening. Our refrigerator stopped working after it.',
    location: 'Gandhi Nagar, Ward 3', priority: 'high',
    team: 'Grid Team A', filed: '2026-06-14', days: 9,
  }),
  archived({
    n: 28, citizenId: 'cit-fatima', citizenName: 'Fatima Sheikh',
    department: 'sanitation', category: 'Illegal dumping',
    title: 'Construction debris dumped on the empty plot',
    description: 'A truck unloaded rubble overnight on the plot behind our building.',
    location: 'Rose Colony, Ward 5', priority: 'low',
    team: 'Rapid Response', filed: '2026-06-22', days: 7,
  }),
  // Roads and Electricity carry heavier historical load than the other two —
  // an even split across all four departments reads as fabricated.
  archived({
    n: 29, citizenId: 'cit-arjun', citizenName: 'Arjun Rao',
    department: 'roads', category: 'Waterlogging',
    title: 'Junction floods after every heavy shower',
    description: 'Water stands knee-deep at the turning and takes half a day to drain.',
    location: 'Gandhi Nagar, Ward 3', priority: 'high',
    team: 'Drainage Team', filed: '2026-03-19', days: 14,
  }),
  archived({
    n: 30, citizenId: 'cit-david', citizenName: 'David Fernandes',
    department: 'roads', category: 'Pothole',
    title: 'Potholes along the Church Street bend',
    description: 'A cluster of potholes on the bend. Autos slow to a crawl and traffic backs up.',
    location: 'Church Street, Ward 2', priority: 'medium',
    team: 'Repair Squad', filed: '2026-05-16', days: 8,
  }),
  archived({
    n: 31, citizenId: 'cit-priya', citizenName: 'Priya Menon',
    department: 'electricity', category: 'Damaged / sparking pole',
    title: 'Pole sparking during the evening rain',
    description: 'The pole outside our gate sparked repeatedly last night. Neighbours are worried.',
    location: 'Lake View Road, Ward 7', priority: 'urgent',
    team: 'Grid Team B', filed: '2026-04-11', days: 3,
  }),
];
