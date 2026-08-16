# CivicPulse

A civic complaint-management platform connecting **citizens** to their local
municipal body. A citizen reports an issue (electricity, water, sanitation, or
roads) and it routes to the right **department head** for resolution, with an
**administrator** overseeing the whole system.

> **Frontend-only phase.** Every flow works end-to-end on local/mock data — no
> real backend, OTP delivery, or auth provider yet. Points where a real API will
> plug in are marked with `// TODO: backend integration`.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo accounts

The OTP for every verification flow is **`123456`**.

| Role | Email | Password |
|---|---|---|
| Citizen | `priya@example.com` | `Citizen@1` |
| Citizen | `arjun@example.com` | `Citizen@1` |
| Administrator | `admin@civicpulse.gov` | `Admin@2026` |
| Electricity Head | `elec@civicpulse.gov` | `Staff@2026` |
| Water Head | `water@civicpulse.gov` | `Staff@2026` |
| Sanitation Head | `sanitation@civicpulse.gov` | `Staff@2026` |
| Roads Head | `roads@civicpulse.gov` | `Staff@2026` |

On the **Sign in** screen, use the **Citizen / Staff** toggle to match the account
type. The login screen also has a **Demo accounts** panel that fills credentials
for you.

## What's built

**Auth** — login (role selector, show/hide password, remember me), citizen
registration with live password-strength meter and uniqueness checks, OTP
verification (shared component), forgot-password → OTP → reset flow.

**Citizen** — dashboard, file complaint (text **or** voice, department-scoped
categories, priority), complaint history with search/filter, live status-tracking
detail page, editable profile.

**Administrator** — system overview, monitor all complaints, manage citizens,
create/remove staff accounts, department directory, and a full analytics page
(department load, status distribution, filed-vs-resolved trend, priority mix).

**Department head** — one shell reused across all four departments, scoped to the
signed-in head's department: complaint queue with inline management (assign →
in progress → resolved → verify), field-team workload, and department reports.

### Signature: the Status Pipeline

The five-stage complaint lifecycle — **Submitted → In Progress →
Resolved → Verified** — is rendered as a recurring connected-node tracker across
complaint cards, the citizen tracking page, and staff dashboards.

## Tech

- **Next.js** (App Router) + **TypeScript**
- **Tailwind CSS v4** + **shadcn/ui** (Base UI registry)
- **react-hook-form** + **zod** for forms and validation
- **recharts** for analytics
- **date-fns**, **lucide-react**
- State: React Context + `useReducer`, persisted to `localStorage`
  (`src/lib/store.tsx`). Mock data lives in `src/lib/mock-data/`.

## Structure

```
src/
  app/                 routes (auth, citizen, admin, dept/[department])
  components/
    shared/            status-pipeline, dashboard-shell, complaint cards, forms…
    ui/                shadcn/ui primitives
  lib/
    store.tsx          app state (auth + complaints + accounts)
    validators.ts      zod schemas
    mock-data/          seeded citizens, staff, complaints, departments
    analytics.ts       chart aggregations
  types/               domain types (shaped like future API responses)
```

## Resetting the demo

State is kept in `localStorage` under `civicpulse:v1`. Clear site data (or run
`localStorage.removeItem('civicpulse:v1')` in the console) to reset to the seed.
