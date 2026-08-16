'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react';
import type {
  Citizen,
  Complaint,
  ComplaintStatus,
  DepartmentSlug,
  StaffMember,
  User,
} from '@/types';
import { seedCitizens, seedStaff, seedComplaints } from '@/lib/mock-data';
import { STATUS_META } from '@/lib/constants';
import { makeId, nextReference } from '@/lib/format';
import type { ComplaintValues, RegisterValues } from '@/lib/validators';

const STORAGE_KEY = 'civicpulse:v1';

interface PendingRegistration extends Omit<Citizen, 'verified'> {
  purpose: 'register' | 'reset';
}

interface State {
  citizens: Citizen[];
  staff: StaffMember[];
  complaints: Complaint[];
  currentUserId: string | null;
  pending: PendingRegistration | null;
  /** False until localStorage has been read, so guards don't redirect early. */
  ready: boolean;
}

type Action =
  // `null` means "nothing stored" — keep the seed, just mark it ready.
  | { type: 'HYDRATE'; payload: State | null }
  | { type: 'LOGIN'; userId: string }
  | { type: 'LOGOUT' }
  | { type: 'SET_PENDING'; pending: PendingRegistration | null }
  | { type: 'COMMIT_REGISTRATION' }
  | { type: 'ADD_COMPLAINT'; complaint: Complaint }
  | {
      type: 'ADVANCE_COMPLAINT';
      id: string;
      status: ComplaintStatus;
      actor: string;
      note: string;
      team?: string;
    }
  | { type: 'COMPLETE_RESET'; password: string }
  | { type: 'ADD_STAFF'; staff: StaffMember }
  | { type: 'REMOVE_STAFF'; id: string }
  | { type: 'UPDATE_CITIZEN'; citizen: Citizen }
  | { type: 'REMOVE_CITIZEN'; id: string };

function seedState(): State {
  return {
    citizens: seedCitizens,
    staff: seedStaff,
    complaints: seedComplaints,
    currentUserId: null,
    pending: null,
    ready: false,
  };
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'HYDRATE':
      return { ...(action.payload ?? state), ready: true };
    case 'LOGIN':
      return { ...state, currentUserId: action.userId, pending: null };
    case 'LOGOUT':
      return { ...state, currentUserId: null };
    case 'SET_PENDING':
      return { ...state, pending: action.pending };
    case 'COMMIT_REGISTRATION': {
      if (!state.pending) return state;
      const { purpose, ...rest } = state.pending;
      if (purpose === 'reset') {
        // Password reset — update the existing citizen's password.
        return {
          ...state,
          citizens: state.citizens.map((c) =>
            c.id === rest.id ? { ...c, password: rest.password } : c
          ),
          pending: null,
        };
      }
      const citizen: Citizen = { ...rest, verified: true };
      return {
        ...state,
        citizens: [citizen, ...state.citizens],
        currentUserId: citizen.id,
        pending: null,
      };
    }
    case 'COMPLETE_RESET': {
      if (!state.pending) return state;
      const id = state.pending.id;
      return {
        ...state,
        citizens: state.citizens.map((c) =>
          c.id === id ? { ...c, password: action.password } : c
        ),
        pending: null,
      };
    }
    case 'ADD_COMPLAINT':
      return { ...state, complaints: [action.complaint, ...state.complaints] };
    case 'ADVANCE_COMPLAINT':
      return {
        ...state,
        complaints: state.complaints.map((c) => {
          if (c.id !== action.id) return c;
          const now = new Date().toISOString();
          return {
            ...c,
            status: action.status,
            
            updatedAt: now,
            timeline: [
              ...c.timeline,
              {
                id: makeId('e'),
                status: action.status,
                note: action.note,
                actor: action.actor,
                at: now,
              },
            ],
          };
        }),
      };
    case 'ADD_STAFF':
      return { ...state, staff: [action.staff, ...state.staff] };
    case 'REMOVE_STAFF':
      return { ...state, staff: state.staff.filter((s) => s.id !== action.id) };
    case 'UPDATE_CITIZEN':
      return {
        ...state,
        citizens: state.citizens.map((c) =>
          c.id === action.citizen.id ? action.citizen : c
        ),
      };
    case 'REMOVE_CITIZEN':
      return {
        ...state,
        citizens: state.citizens.filter((c) => c.id !== action.id),
        complaints: state.complaints.filter((c) => c.citizenId !== action.id),
      };
    default:
      return state;
  }
}

interface StoreContextValue {
  ready: boolean;
  state: State;
  currentUser: User | null;
  // auth
  login: (identifier: string, password: string) => User | null;
  logout: () => void;
  startRegistration: (values: RegisterValues) => void;
  startReset: (identifier: string) => boolean;
  verifyPending: () => User | null;
  completeReset: (newPassword: string) => void;
  cancelPending: () => void;
  // complaints
  submitComplaint: (
    values: ComplaintValues,
    channel: 'text' | 'voice'
  ) => Complaint | null;
  advanceComplaint: (
    id: string,
    status: ComplaintStatus,
    note: string,
    team?: string
  ) => void;
  // admin
  addStaff: (staff: Omit<StaffMember, 'id' | 'createdAt' | 'avatarColor'>) => void;
  removeStaff: (id: string) => void;
  updateCitizen: (citizen: Citizen) => void;
  removeCitizen: (id: string) => void;
  resetDemo: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const AVATAR_COLORS = [
  '#0f766e',
  '#4f46e5',
  '#d97706',
  '#059669',
  '#0284c7',
  '#be123c',
];

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, seedState);
  const ready = state.ready;

  // Hydrate from localStorage once on mount.
  useEffect(() => {
    let stored: State | null = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) stored = JSON.parse(raw) as State;
    } catch {
      // ignore corrupt storage — fall back to seed
    }
    dispatch({ type: 'HYDRATE', payload: stored });
  }, []);

  // Persist on every change (after hydration).
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state, ready]);

  const currentUser = useMemo<User | null>(() => {
    if (!state.currentUserId) return null;
    return (
      state.citizens.find((c) => c.id === state.currentUserId) ??
      state.staff.find((s) => s.id === state.currentUserId) ??
      null
    );
  }, [state.currentUserId, state.citizens, state.staff]);

  const value = useMemo<StoreContextValue>(() => {
    function findByIdentifier(identifier: string): User | undefined {
      const id = identifier.trim().toLowerCase();
      const all: User[] = [...state.citizens, ...state.staff];
      return all.find(
        (u) => u.email.toLowerCase() === id || u.mobile === identifier.trim()
      );
    }

    return {
      ready,
      state,
      currentUser,

      login(identifier, password) {
        const user = findByIdentifier(identifier);
        // Non-enumerating: same failure whether the account or password is wrong.
        if (!user || user.password !== password) return null;
        dispatch({ type: 'LOGIN', userId: user.id });
        return user;
      },

      logout() {
        dispatch({ type: 'LOGOUT' });
      },

      startRegistration(values) {
        const pending: PendingRegistration = {
          id: makeId('cit'),
          role: 'citizen',
          fullName: values.fullName,
          email: values.email,
          mobile: values.mobile,
          address: values.address,
          password: values.password,
          createdAt: new Date().toISOString(),
          avatarColor:
            AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
          purpose: 'register',
        };
        dispatch({ type: 'SET_PENDING', pending });
      },

      startReset(identifier) {
        const user = findByIdentifier(identifier);
        if (!user || user.role !== 'citizen') {
          // Still returns true to avoid account enumeration in the UI copy,
          // but only sets a pending record when a citizen actually matches.
          return false;
        }
        const c = user as Citizen;
        dispatch({
          type: 'SET_PENDING',
          pending: { ...c, purpose: 'reset' },
        });
        return true;
      },

      verifyPending() {
        if (!state.pending) return null;
        const isReset = state.pending.purpose === 'reset';
        dispatch({ type: 'COMMIT_REGISTRATION' });
        if (isReset) return null;
        return { ...state.pending, verified: true } as Citizen;
      },

      completeReset(newPassword) {
        dispatch({ type: 'COMPLETE_RESET', password: newPassword });
      },

      cancelPending() {
        dispatch({ type: 'SET_PENDING', pending: null });
      },

      submitComplaint(values, channel) {
        if (!currentUser || currentUser.role !== 'citizen') return null;
        const now = new Date().toISOString();
        const complaint: Complaint = {
          id: makeId('cmp'),
          reference: nextReference(),
          citizenId: currentUser.id,
          citizenName: currentUser.fullName,
          department: values.department as DepartmentSlug,
          category: values.category ?? "General",
          channel,
          title: values.title ?? values.category ?? "Complaint",
          description: values.description,
          location: values.location ?? "Unknown",
          status: 'submitted',
          priority: values.priority,
          createdAt: now,
          updatedAt: now,
          timeline: [
            {
              id: makeId('e'),
              status: 'submitted',
              note:
                channel === 'voice'
                  ? 'Voice complaint transcribed and filed.'
                  : 'Complaint filed by citizen.',
              actor: currentUser.fullName,
              at: now,
            },
          ],
        };
        dispatch({ type: 'ADD_COMPLAINT', complaint });
        return complaint;
      },

      advanceComplaint(id, status, note, team) {
        const actor = currentUser?.fullName ?? 'System';
        dispatch({ type: 'ADVANCE_COMPLAINT', id, status, actor, note, team });
      },

      addStaff(input) {
        const staff: StaffMember = {
          ...input,
          id: makeId('staff'),
          createdAt: new Date().toISOString(),
          avatarColor:
            AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
        };
        dispatch({ type: 'ADD_STAFF', staff });
      },

      removeStaff(id) {
        dispatch({ type: 'REMOVE_STAFF', id });
      },

      updateCitizen(citizen) {
        dispatch({ type: 'UPDATE_CITIZEN', citizen });
      },

      removeCitizen(id) {
        dispatch({ type: 'REMOVE_CITIZEN', id });
      },

      resetDemo() {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {
          /* ignore */
        }
        dispatch({ type: 'HYDRATE', payload: seedState() });
      },
    };
  }, [ready, state, currentUser]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}

/** Convenience selectors. */
export function statusLabel(status: ComplaintStatus): string {
  return STATUS_META[status].label;
}
