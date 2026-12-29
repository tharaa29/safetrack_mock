import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { createSeedSnapshot } from '../data/seedData';
import {
  clearSafeTraceSnapshot,
  exportSnapshotAsJson,
  loadSafeTraceSnapshot,
  saveSafeTraceSnapshot,
} from '../storage/storage';
import type {
  AppPreferences,
  CreateIncidentInput,
  CreateTripInput,
  IncidentCategory,
  IncidentSeverity,
  IncidentStatus,
  SafeTraceSnapshot,
  SafeTrip,
  SOSTriggerSource,
  TracePoint,
  TracePointKind,
  UpsertContactInput,
  UserProfile,
} from '../types/safetrace';
import { createId } from '../utils/format';
import { deriveOverallSafetyState } from '../utils/safety';
import type { OverallSafetyState } from '../utils/safety';

type Action =
  | { type: 'HYDRATE'; payload: SafeTraceSnapshot }
  | { type: 'COMPLETE_ONBOARDING' }
  | { type: 'RESET_ONBOARDING' }
  | { type: 'UPDATE_PROFILE'; payload: Partial<UserProfile> }
  | { type: 'UPDATE_PREFERENCES'; payload: Partial<AppPreferences> }
  | { type: 'TOGGLE_LIVE_TRACKING' }
  | { type: 'ADD_TRACE_POINT'; payload: TracePoint }
  | { type: 'UPSERT_CONTACT'; payload: UpsertContactInput }
  | { type: 'DELETE_CONTACT'; payload: string }
  | { type: 'MARK_CONTACT_NOTIFIED'; payload: string }
  | { type: 'START_TRIP'; payload: CreateTripInput }
  | { type: 'TRIP_CHECK_IN'; payload: { tripId: string; note?: string } }
  | { type: 'EXTEND_TRIP_ETA'; payload: { tripId: string; extraMinutes: number } }
  | { type: 'END_TRIP'; payload: { tripId: string; status: 'completed' | 'cancelled' } }
  | { type: 'MARK_OVERDUE_TRIPS'; payload: number }
  | { type: 'CREATE_INCIDENT'; payload: { input: CreateIncidentInput; id: string } }
  | {
      type: 'UPDATE_INCIDENT';
      payload: {
        incidentId: string;
        patch: {
          title: string;
          category: IncidentCategory;
          severity: IncidentSeverity;
          locationLabel: string;
          description: string;
          isPrivate: boolean;
        };
      };
    }
  | { type: 'UPDATE_INCIDENT_STATUS'; payload: { incidentId: string; status: IncidentStatus } }
  | { type: 'ADD_INCIDENT_NOTE'; payload: { incidentId: string; text: string } }
  | { type: 'DELETE_INCIDENT'; payload: string }
  | { type: 'START_SOS'; payload: { source: SOSTriggerSource; id: string } }
  | { type: 'ACTIVATE_SOS' }
  | { type: 'TOGGLE_SOS_SIREN' }
  | { type: 'RESOLVE_SOS'; payload: 'resolved' | 'cancelled' }
  | { type: 'RESET_SAMPLE_DATA' }
  | { type: 'CLEAR_ALL_DATA' };

interface StoreState {
  hydrated: boolean;
  snapshot: SafeTraceSnapshot;
}

const SIMULATED_ROUTE_STEPS = [
  { label: 'Indiranagar 100ft Road Junction', dLat: 0.0007, dLon: 0.0032 },
  { label: '12th Main Pedestrian Crossing', dLat: 0.0005, dLon: 0.0029 },
  { label: 'Defence Colony Park Gate', dLat: 0.0004, dLon: 0.0026 },
  { label: 'Indiranagar Main Street', dLat: -0.0003, dLon: 0.0022 },
  { label: 'Near Home Safe Zone', dLat: 0.0006, dLon: -0.0024 },
];

function stampNow(): string {
  return new Date().toISOString();
}

function getLatestPoint(snapshot: SafeTraceSnapshot): TracePoint {
  if (snapshot.tracePoints.length > 0) {
    return snapshot.tracePoints[snapshot.tracePoints.length - 1];
  }
  return {
    id: 'tp_fallback',
    latitude: 12.9772,
    longitude: 77.6326,
    accuracyMeters: 6,
    timestamp: stampNow(),
    label: 'CMH Road Signal',
    speedKmh: 0,
    kind: 'checkpoint',
  };
}

function reducer(state: StoreState, action: Action): StoreState {
  const s = state.snapshot;
  const now = stampNow();

  switch (action.type) {
    case 'HYDRATE':
      return { hydrated: true, snapshot: action.payload };

    case 'COMPLETE_ONBOARDING':
      return {
        ...state,
        snapshot: {
          ...s,
          preferences: { ...s.preferences, onboardingCompleted: true },
          lastSyncedAt: now,
        },
      };

    case 'RESET_ONBOARDING':
      return {
        ...state,
        snapshot: {
          ...s,
          preferences: { ...s.preferences, onboardingCompleted: false },
          lastSyncedAt: now,
        },
      };

    case 'UPDATE_PROFILE':
      return {
        ...state,
        snapshot: {
          ...s,
          profile: { ...s.profile, ...action.payload },
          lastSyncedAt: now,
        },
      };

    case 'UPDATE_PREFERENCES':
      return {
        ...state,
        snapshot: {
          ...s,
          preferences: { ...s.preferences, ...action.payload },
          lastSyncedAt: now,
        },
      };

    case 'TOGGLE_LIVE_TRACKING':
      return {
        ...state,
        snapshot: {
          ...s,
          isTrackingLive: !s.isTrackingLive,
          lastSyncedAt: now,
        },
      };

    case 'ADD_TRACE_POINT':
      return {
        ...state,
        snapshot: {
          ...s,
          tracePoints: [...s.tracePoints.slice(-39), action.payload],
          lastSyncedAt: now,
        },
      };

    case 'UPSERT_CONTACT': {
      const input = action.payload;
      const existingIndex = input.id
        ? s.contacts.findIndex((c) => c.id === input.id)
        : -1;

      if (existingIndex >= 0) {
        const nextContacts = [...s.contacts];
        nextContacts[existingIndex] = {
          ...nextContacts[existingIndex],
          ...input,
        };
        return {
          ...state,
          snapshot: { ...s, contacts: nextContacts, lastSyncedAt: now },
        };
      }

      return {
        ...state,
        snapshot: {
          ...s,
          contacts: [
            ...s.contacts,
            {
              id: input.id ?? createId('cnt'),
              name: input.name.trim(),
              relationship: input.relationship.trim() || 'Trusted Contact',
              phone: input.phone.trim(),
              priority: input.priority,
              receiveSosAlerts: input.receiveSosAlerts,
              receiveTripAlerts: input.receiveTripAlerts,
              shareLiveTrace: input.shareLiveTrace,
              lastNotifiedAt: null,
            },
          ],
          lastSyncedAt: now,
        },
      };
    }

    case 'DELETE_CONTACT':
      return {
        ...state,
        snapshot: {
          ...s,
          contacts: s.contacts.filter((c) => c.id !== action.payload),
          trips: s.trips.map((t) => ({
            ...t,
            contactIds: t.contactIds.filter((id) => id !== action.payload),
          })),
          lastSyncedAt: now,
        },
      };

    case 'MARK_CONTACT_NOTIFIED':
      return {
        ...state,
        snapshot: {
          ...s,
          contacts: s.contacts.map((c) =>
            c.id === action.payload ? { ...c, lastNotifiedAt: now } : c
          ),
          lastSyncedAt: now,
        },
      };

    case 'START_TRIP': {
      const input = action.payload;
      const lastPoint = getLatestPoint(s);
      const eta = new Date(Date.now() + input.durationMinutes * 60 * 1000).toISOString();
      const newTrip: SafeTrip = {
        id: createId('trip'),
        title: input.title.trim() || `Trip to ${input.destination.trim()}`,
        origin: input.origin.trim() || lastPoint.label,
        destination: input.destination.trim(),
        status: 'active',
        startedAt: now,
        etaAt: eta,
        completedAt: null,
        checkInIntervalMinutes: input.checkInIntervalMinutes,
        lastCheckInAt: now,
        contactIds: input.contactIds,
        notes: input.notes.trim(),
        checkpoints: [
          {
            id: createId('cp'),
            label: `Started from ${input.origin.trim() || lastPoint.label}`,
            timestamp: now,
            status: 'started',
          },
        ],
      };

      const startPoint: TracePoint = {
        id: createId('tp'),
        latitude: lastPoint.latitude,
        longitude: lastPoint.longitude,
        accuracyMeters: 6,
        timestamp: now,
        label: `Trip Started: ${newTrip.destination}`,
        speedKmh: 0,
        kind: 'trip_start',
      };

      const updatedTrips = s.trips.map((t) =>
        t.status === 'active' || t.status === 'overdue'
          ? { ...t, status: 'completed' as const, completedAt: now }
          : t
      );

      return {
        ...state,
        snapshot: {
          ...s,
          isTrackingLive: true,
          trips: [newTrip, ...updatedTrips],
          tracePoints: [...s.tracePoints.slice(-39), startPoint],
          contacts: s.contacts.map((c) =>
            input.contactIds.includes(c.id) ? { ...c, lastNotifiedAt: now } : c
          ),
          lastSyncedAt: now,
        },
      };
    }

    case 'TRIP_CHECK_IN': {
      const lastPoint = getLatestPoint(s);
      const label = action.payload.note?.trim() || `Safe check-in near ${lastPoint.label}`;
      const newCheckpoint = {
        id: createId('cp'),
        label,
        timestamp: now,
        status: 'safe' as const,
      };
      const point: TracePoint = {
        id: createId('tp'),
        latitude: lastPoint.latitude,
        longitude: lastPoint.longitude,
        accuracyMeters: 5,
        timestamp: now,
        label: `Check-In: ${label}`,
        speedKmh: lastPoint.speedKmh,
        kind: 'checkpoint',
      };

      return {
        ...state,
        snapshot: {
          ...s,
          trips: s.trips.map((t) =>
            t.id === action.payload.tripId
              ? {
                  ...t,
                  status: t.status === 'overdue' ? 'active' : t.status,
                  lastCheckInAt: now,
                  checkpoints: [...t.checkpoints, newCheckpoint],
                }
              : t
          ),
          tracePoints: [...s.tracePoints.slice(-39), point],
          lastSyncedAt: now,
        },
      };
    }

    case 'EXTEND_TRIP_ETA': {
      const { tripId, extraMinutes } = action.payload;
      return {
        ...state,
        snapshot: {
          ...s,
          trips: s.trips.map((t) => {
            if (t.id !== tripId) return t;
            const baseMs = Math.max(Date.now(), new Date(t.etaAt).getTime());
            const nextEta = new Date(baseMs + extraMinutes * 60 * 1000).toISOString();
            return {
              ...t,
              status: 'active',
              etaAt: nextEta,
              checkpoints: [
                ...t.checkpoints,
                {
                  id: createId('cp'),
                  label: `ETA extended by +${extraMinutes} min`,
                  timestamp: now,
                  status: 'extended',
                },
              ],
            };
          }),
          lastSyncedAt: now,
        },
      };
    }

    case 'END_TRIP': {
      const { tripId, status } = action.payload;
      const lastPoint = getLatestPoint(s);
      const endPoint: TracePoint = {
        id: createId('tp'),
        latitude: lastPoint.latitude,
        longitude: lastPoint.longitude,
        accuracyMeters: 5,
        timestamp: now,
        label: status === 'completed' ? 'Arrived Safely — Trip Ended' : 'Trip Cancelled',
        speedKmh: 0,
        kind: 'trip_end',
      };

      return {
        ...state,
        snapshot: {
          ...s,
          trips: s.trips.map((t) =>
            t.id === tripId
              ? {
                  ...t,
                  status,
                  completedAt: now,
                  checkpoints: [
                    ...t.checkpoints,
                    {
                      id: createId('cp'),
                      label: status === 'completed' ? 'Marked arrived safely' : 'Trip cancelled by user',
                      timestamp: now,
                      status: 'completed',
                    },
                  ],
                }
              : t
          ),
          tracePoints: [...s.tracePoints.slice(-39), endPoint],
          lastSyncedAt: now,
        },
      };
    }

    case 'MARK_OVERDUE_TRIPS': {
      const nowMs = action.payload;
      let changed = false;
      const nextTrips = s.trips.map((t) => {
        if (t.status === 'active' && new Date(t.etaAt).getTime() < nowMs) {
          changed = true;
          return { ...t, status: 'overdue' as const };
        }
        return t;
      });
      if (!changed) return state;
      return {
        ...state,
        snapshot: { ...s, trips: nextTrips, lastSyncedAt: now },
      };
    }

    case 'CREATE_INCIDENT': {
      const { input, id } = action.payload;
      const lastPoint = getLatestPoint(s);
      const lat = input.latitude ?? lastPoint.latitude;
      const lon = input.longitude ?? lastPoint.longitude;
      const notifiedIds = input.notifyPrimaryContacts
        ? s.contacts.filter((c) => c.priority === 'primary' || c.receiveSosAlerts).map((c) => c.id)
        : [];

      const report = {
        id,
        title: input.title.trim(),
        category: input.category,
        severity: input.severity,
        status: 'open' as const,
        description: input.description.trim(),
        locationLabel: input.locationLabel.trim() || lastPoint.label,
        latitude: lat,
        longitude: lon,
        createdAt: now,
        updatedAt: now,
        isPrivate: input.isPrivate,
        notifiedContactIds: notifiedIds,
        notes: notifiedIds.length
          ? [
              {
                id: createId('in'),
                text: `Alert snapshot queued for ${notifiedIds.length} trusted contact(s).`,
                createdAt: now,
              },
            ]
          : [],
      };

      const point: TracePoint = {
        id: createId('tp'),
        latitude: lat,
        longitude: lon,
        accuracyMeters: 6,
        timestamp: now,
        label: `Incident: ${report.title}`,
        speedKmh: 0,
        kind: 'incident',
      };

      return {
        ...state,
        snapshot: {
          ...s,
          incidents: [report, ...s.incidents],
          tracePoints: [...s.tracePoints.slice(-39), point],
          contacts: s.contacts.map((c) =>
            notifiedIds.includes(c.id) ? { ...c, lastNotifiedAt: now } : c
          ),
          lastSyncedAt: now,
        },
      };
    }

    case 'UPDATE_INCIDENT': {
      const { incidentId, patch } = action.payload;
      return {
        ...state,
        snapshot: {
          ...s,
          incidents: s.incidents.map((inc) =>
            inc.id === incidentId
              ? {
                  ...inc,
                  title: patch.title.trim() || inc.title,
                  category: patch.category,
                  severity: patch.severity,
                  locationLabel: patch.locationLabel.trim() || inc.locationLabel,
                  description: patch.description.trim() || inc.description,
                  isPrivate: patch.isPrivate,
                  updatedAt: now,
                  notes: [
                    ...inc.notes,
                    {
                      id: createId('in'),
                      text: 'Record details edited by user.',
                      createdAt: now,
                    },
                  ],
                }
              : inc
          ),
          lastSyncedAt: now,
        },
      };
    }

    case 'UPDATE_INCIDENT_STATUS': {
      const { incidentId, status } = action.payload;
      return {
        ...state,
        snapshot: {
          ...s,
          incidents: s.incidents.map((inc) =>
            inc.id === incidentId
              ? {
                  ...inc,
                  status,
                  updatedAt: now,
                  notes: [
                    ...inc.notes,
                    {
                      id: createId('in'),
                      text: `Status changed to ${status.toUpperCase()}.`,
                      createdAt: now,
                    },
                  ],
                }
              : inc
          ),
          lastSyncedAt: now,
        },
      };
    }

    case 'ADD_INCIDENT_NOTE': {
      const { incidentId, text } = action.payload;
      const trimmed = text.trim();
      if (!trimmed) return state;
      return {
        ...state,
        snapshot: {
          ...s,
          incidents: s.incidents.map((inc) =>
            inc.id === incidentId
              ? {
                  ...inc,
                  updatedAt: now,
                  notes: [
                    ...inc.notes,
                    {
                      id: createId('in'),
                      text: trimmed,
                      createdAt: now,
                    },
                  ],
                }
              : inc
          ),
          lastSyncedAt: now,
        },
      };
    }

    case 'DELETE_INCIDENT':
      return {
        ...state,
        snapshot: {
          ...s,
          incidents: s.incidents.filter((inc) => inc.id !== action.payload),
          lastSyncedAt: now,
        },
      };

    case 'START_SOS': {
      const lastPoint = getLatestPoint(s);
      const session = {
        id: action.payload.id,
        startedAt: now,
        activatedAt: null,
        endedAt: null,
        status: 'countdown' as const,
        triggerSource: action.payload.source,
        latitude: lastPoint.latitude,
        longitude: lastPoint.longitude,
        locationLabel: lastPoint.label,
        notifiedContactIds: [],
        linkedIncidentId: null,
        sirenEnabled: !s.preferences.silentSosMode,
      };
      return {
        ...state,
        snapshot: {
          ...s,
          activeSos: session,
          lastSyncedAt: now,
        },
      };
    }

    case 'ACTIVATE_SOS': {
      if (!s.activeSos || s.activeSos.status === 'active') return state;
      const recipientIds = s.contacts.filter((c) => c.receiveSosAlerts).map((c) => c.id);
      const incidentId = createId('inc');
      const sosPoint: TracePoint = {
        id: createId('tp'),
        latitude: s.activeSos.latitude,
        longitude: s.activeSos.longitude,
        accuracyMeters: 5,
        timestamp: now,
        label: 'SOS Beacon Activated',
        speedKmh: 0,
        kind: 'sos',
      };

      const sosIncident = {
        id: incidentId,
        title: 'Emergency SOS Activated',
        category: 'sos_triggered' as const,
        severity: 'critical' as const,
        status: 'open' as const,
        description: `SOS was triggered from ${s.activeSos.triggerSource.toUpperCase()} mode near ${s.activeSos.locationLabel}. Alert broadcast prepared for ${recipientIds.length} Safety Circle contact(s).`,
        locationLabel: s.activeSos.locationLabel,
        latitude: s.activeSos.latitude,
        longitude: s.activeSos.longitude,
        createdAt: now,
        updatedAt: now,
        isPrivate: false,
        notifiedContactIds: recipientIds,
        notes: [
          {
            id: createId('in'),
            text: `Live location beacon started (${s.activeSos.sirenEnabled ? 'Audio alert enabled' : 'Silent mode'}).`,
            createdAt: now,
          },
        ],
      };

      return {
        ...state,
        snapshot: {
          ...s,
          isTrackingLive: true,
          activeSos: {
            ...s.activeSos,
            status: 'active',
            activatedAt: now,
            notifiedContactIds: recipientIds,
            linkedIncidentId: incidentId,
          },
          tracePoints: [...s.tracePoints.slice(-39), sosPoint],
          incidents: [sosIncident, ...s.incidents],
          contacts: s.contacts.map((c) =>
            recipientIds.includes(c.id) ? { ...c, lastNotifiedAt: now } : c
          ),
          trips: s.trips.map((t) =>
            t.status === 'active' || t.status === 'overdue'
              ? {
                  ...t,
                  checkpoints: [
                    ...t.checkpoints,
                    {
                      id: createId('cp'),
                      label: 'Emergency SOS triggered during trip',
                      timestamp: now,
                      status: 'sos',
                    },
                  ],
                }
              : t
          ),
          lastSyncedAt: now,
        },
      };
    }

    case 'TOGGLE_SOS_SIREN':
      if (!s.activeSos) return state;
      return {
        ...state,
        snapshot: {
          ...s,
          activeSos: {
            ...s.activeSos,
            sirenEnabled: !s.activeSos.sirenEnabled,
          },
          lastSyncedAt: now,
        },
      };

    case 'RESOLVE_SOS': {
      if (!s.activeSos) return state;
      const finished = {
        ...s.activeSos,
        status: action.payload,
        endedAt: now,
      };
      const linkedId = finished.linkedIncidentId;

      return {
        ...state,
        snapshot: {
          ...s,
          activeSos: null,
          sosHistory: [finished, ...s.sosHistory.slice(0, 19)],
          incidents: linkedId
            ? s.incidents.map((inc) =>
                inc.id === linkedId
                  ? {
                      ...inc,
                      status: 'resolved',
                      updatedAt: now,
                      notes: [
                        ...inc.notes,
                        {
                          id: createId('in'),
                          text:
                            action.payload === 'resolved'
                              ? 'User confirmed safe and ended SOS beacon.'
                              : 'SOS cancelled during countdown before broadcast.',
                          createdAt: now,
                        },
                      ],
                    }
                  : inc
              )
            : s.incidents,
          lastSyncedAt: now,
        },
      };
    }

    case 'RESET_SAMPLE_DATA': {
      const fresh = createSeedSnapshot();
      fresh.preferences.onboardingCompleted = true;
      return { ...state, snapshot: fresh };
    }

    case 'CLEAR_ALL_DATA': {
      const empty = createSeedSnapshot();
      return {
        ...state,
        snapshot: {
          ...empty,
          contacts: [],
          trips: [],
          incidents: [],
          tracePoints: empty.tracePoints.slice(-1),
          activeSos: null,
          sosHistory: [],
          preferences: {
            ...empty.preferences,
            onboardingCompleted: true,
          },
          lastSyncedAt: now,
        },
      };
    }

    default:
      return state;
  }
}

interface SafeTraceContextValue {
  hydrated: boolean;
  snapshot: SafeTraceSnapshot;
  safetyState: OverallSafetyState;
  activeTrip: SafeTrip | null;
  latestPoint: TracePoint;
  primaryContactsCount: number;
  openIncidentsCount: number;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  updatePreferences: (patch: Partial<AppPreferences>) => void;
  toggleLiveTracking: () => void;
  recordCheckpoint: (label?: string, kind?: TracePointKind) => void;
  simulateStepForward: () => void;
  upsertContact: (input: UpsertContactInput) => void;
  deleteContact: (id: string) => void;
  markContactNotified: (id: string) => void;
  startTrip: (input: CreateTripInput) => void;
  checkInTrip: (tripId: string, note?: string) => void;
  extendTripEta: (tripId: string, extraMinutes: number) => void;
  endTrip: (tripId: string, status: 'completed' | 'cancelled') => void;
  createIncident: (input: CreateIncidentInput) => string;
  updateIncident: (
    incidentId: string,
    patch: {
      title: string;
      category: IncidentCategory;
      severity: IncidentSeverity;
      locationLabel: string;
      description: string;
      isPrivate: boolean;
    }
  ) => void;
  updateIncidentStatus: (incidentId: string, status: IncidentStatus) => void;
  addIncidentNote: (incidentId: string, text: string) => void;
  deleteIncident: (incidentId: string) => void;
  startSos: (source: SOSTriggerSource) => string;
  activateSos: () => void;
  toggleSosSiren: () => void;
  resolveSos: (outcome: 'resolved' | 'cancelled') => void;
  resetSampleData: () => Promise<void>;
  clearAllData: () => Promise<void>;
  isVaultLocked: boolean;
  isQuickExitActive: boolean;
  lockVault: () => void;
  unlockVault: () => void;
  triggerQuickExit: () => void;
  dismissQuickExit: () => void;
  getExportJson: () => string;
  triggerHaptic: (kind?: 'light' | 'medium' | 'heavy' | 'success' | 'warning') => void;
}

const SafeTraceContext = createContext<SafeTraceContextValue | null>(null);

export function SafeTraceProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    hydrated: false,
    snapshot: createSeedSnapshot(),
  });
  const [isVaultLocked, setIsVaultLocked] = useState(false);
  const [isQuickExitActive, setIsQuickExitActive] = useState(false);
  const simStepRef = useRef(0);

  useEffect(() => {
    let active = true;
    loadSafeTraceSnapshot().then((loaded) => {
      if (active) {
        dispatch({ type: 'HYDRATE', payload: loaded });
        if (loaded.preferences.vaultPin || loaded.preferences.biometricLockEnabled) {
          setIsVaultLocked(true);
        }
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    saveSafeTraceSnapshot(state.snapshot);
  }, [state.hydrated, state.snapshot]);

  useEffect(() => {
    if (!state.hydrated) return;
    const interval = setInterval(() => {
      dispatch({ type: 'MARK_OVERDUE_TRIPS', payload: Date.now() });
    }, 30000);
    return () => clearInterval(interval);
  }, [state.hydrated]);

  const triggerHaptic = useCallback(
    (kind: 'light' | 'medium' | 'heavy' | 'success' | 'warning' = 'light') => {
      if (!state.snapshot.preferences.hapticsEnabled || Platform.OS === 'web') return;
      if (kind === 'success') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      } else if (kind === 'warning') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
      } else if (kind === 'heavy') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => undefined);
      } else if (kind === 'medium') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
      }
    },
    [state.snapshot.preferences.hapticsEnabled]
  );

  const simulateStepForward = useCallback(() => {
    const step = SIMULATED_ROUTE_STEPS[simStepRef.current % SIMULATED_ROUTE_STEPS.length];
    simStepRef.current += 1;
    const last = getLatestPoint(state.snapshot);
    const point: TracePoint = {
      id: createId('tp'),
      latitude: Number((last.latitude + step.dLat).toFixed(5)),
      longitude: Number((last.longitude + step.dLon).toFixed(5)),
      accuracyMeters: 4 + (simStepRef.current % 5),
      timestamp: stampNow(),
      label: step.label,
      speedKmh: 12 + (simStepRef.current % 11),
      kind: 'auto',
    };
    dispatch({ type: 'ADD_TRACE_POINT', payload: point });
    triggerHaptic('light');
  }, [state.snapshot, triggerHaptic]);

  const recordCheckpoint = useCallback(
    (label?: string, kind: TracePointKind = 'checkpoint') => {
      const last = getLatestPoint(state.snapshot);
      const point: TracePoint = {
        id: createId('tp'),
        latitude: last.latitude,
        longitude: last.longitude,
        accuracyMeters: 5,
        timestamp: stampNow(),
        label: label?.trim() || `Manual Pin (${last.label})`,
        speedKmh: 0,
        kind,
      };
      dispatch({ type: 'ADD_TRACE_POINT', payload: point });
      triggerHaptic('success');
    },
    [state.snapshot, triggerHaptic]
  );

  const value = useMemo<SafeTraceContextValue>(() => {
    const { state: safetyState, activeTrip } = deriveOverallSafetyState(
      state.snapshot.activeSos,
      state.snapshot.trips
    );
    const latestPoint = getLatestPoint(state.snapshot);
    const primaryContactsCount = state.snapshot.contacts.filter(
      (c) => c.priority === 'primary' || c.receiveSosAlerts
    ).length;
    const openIncidentsCount = state.snapshot.incidents.filter(
      (i) => i.status !== 'resolved'
    ).length;

    return {
      hydrated: state.hydrated,
      snapshot: state.snapshot,
      safetyState,
      activeTrip,
      latestPoint,
      primaryContactsCount,
      openIncidentsCount,
      completeOnboarding: () => dispatch({ type: 'COMPLETE_ONBOARDING' }),
      resetOnboarding: () => dispatch({ type: 'RESET_ONBOARDING' }),
      updateProfile: (patch) => dispatch({ type: 'UPDATE_PROFILE', payload: patch }),
      updatePreferences: (patch) => dispatch({ type: 'UPDATE_PREFERENCES', payload: patch }),
      toggleLiveTracking: () => {
        triggerHaptic('medium');
        dispatch({ type: 'TOGGLE_LIVE_TRACKING' });
      },
      recordCheckpoint,
      simulateStepForward,
      upsertContact: (input) => dispatch({ type: 'UPSERT_CONTACT', payload: input }),
      deleteContact: (id) => dispatch({ type: 'DELETE_CONTACT', payload: id }),
      markContactNotified: (id) => dispatch({ type: 'MARK_CONTACT_NOTIFIED', payload: id }),
      startTrip: (input) => {
        triggerHaptic('success');
        dispatch({ type: 'START_TRIP', payload: input });
      },
      checkInTrip: (tripId, note) => {
        triggerHaptic('success');
        dispatch({ type: 'TRIP_CHECK_IN', payload: { tripId, note } });
      },
      extendTripEta: (tripId, extraMinutes) => {
        triggerHaptic('light');
        dispatch({ type: 'EXTEND_TRIP_ETA', payload: { tripId, extraMinutes } });
      },
      endTrip: (tripId, status) => {
        triggerHaptic(status === 'completed' ? 'success' : 'light');
        dispatch({ type: 'END_TRIP', payload: { tripId, status } });
      },
      createIncident: (input) => {
        const id = createId('inc');
        triggerHaptic(input.severity === 'critical' || input.severity === 'high' ? 'warning' : 'success');
        dispatch({ type: 'CREATE_INCIDENT', payload: { input, id } });
        return id;
      },
      updateIncident: (incidentId, patch) => {
        triggerHaptic('success');
        dispatch({ type: 'UPDATE_INCIDENT', payload: { incidentId, patch } });
      },
      updateIncidentStatus: (incidentId, status) =>
        dispatch({ type: 'UPDATE_INCIDENT_STATUS', payload: { incidentId, status } }),
      addIncidentNote: (incidentId, text) =>
        dispatch({ type: 'ADD_INCIDENT_NOTE', payload: { incidentId, text } }),
      deleteIncident: (incidentId) =>
        dispatch({ type: 'DELETE_INCIDENT', payload: incidentId }),
      startSos: (source) => {
        const id = createId('sos');
        triggerHaptic('heavy');
        dispatch({ type: 'START_SOS', payload: { source, id } });
        return id;
      },
      activateSos: () => {
        triggerHaptic('warning');
        dispatch({ type: 'ACTIVATE_SOS' });
      },
      toggleSosSiren: () => {
        triggerHaptic('medium');
        dispatch({ type: 'TOGGLE_SOS_SIREN' });
      },
      resolveSos: (outcome) => {
        triggerHaptic('success');
        dispatch({ type: 'RESOLVE_SOS', payload: outcome });
      },
      resetSampleData: async () => {
        await clearSafeTraceSnapshot();
        dispatch({ type: 'RESET_SAMPLE_DATA' });
      },
      clearAllData: async () => {
        await clearSafeTraceSnapshot();
        setIsVaultLocked(false);
        setIsQuickExitActive(false);
        dispatch({ type: 'CLEAR_ALL_DATA' });
      },
      isVaultLocked,
      isQuickExitActive,
      lockVault: () => {
        if (
          state.snapshot.preferences.vaultPin ||
          state.snapshot.preferences.biometricLockEnabled
        ) {
          setIsVaultLocked(true);
        }
      },
      unlockVault: () => setIsVaultLocked(false),
      triggerQuickExit: () => {
        if (
          state.snapshot.preferences.vaultPin ||
          state.snapshot.preferences.biometricLockEnabled
        ) {
          setIsVaultLocked(true);
        }
        setIsQuickExitActive(true);
      },
      dismissQuickExit: () => setIsQuickExitActive(false),
      getExportJson: () => exportSnapshotAsJson(state.snapshot),
      triggerHaptic,
    };
  }, [state.hydrated, state.snapshot, isVaultLocked, isQuickExitActive, recordCheckpoint, simulateStepForward, triggerHaptic]);

  return <SafeTraceContext.Provider value={value}>{children}</SafeTraceContext.Provider>;
}

export function useSafeTrace(): SafeTraceContextValue {
  const ctx = useContext(SafeTraceContext);
  if (!ctx) {
    throw new Error('useSafeTrace must be used within SafeTraceProvider');
  }
  return ctx;
}
