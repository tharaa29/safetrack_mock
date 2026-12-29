export type ThemeMode = 'system' | 'light' | 'dark';

export type ContactPriority = 'primary' | 'secondary' | 'backup';

export type TripStatus = 'active' | 'overdue' | 'completed' | 'cancelled';

export type TracePointKind =
  | 'auto'
  | 'checkpoint'
  | 'trip_start'
  | 'trip_end'
  | 'incident'
  | 'sos';

export type IncidentCategory =
  | 'suspicious_activity'
  | 'harassment'
  | 'medical'
  | 'accident'
  | 'unsafe_area'
  | 'sos_triggered'
  | 'other';

export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';

export type IncidentStatus = 'open' | 'monitoring' | 'resolved';

export type SOSStatus = 'countdown' | 'active' | 'resolved' | 'cancelled';

export type SOSTriggerSource = 'home' | 'trip' | 'trace';

export interface UserProfile {
  fullName: string;
  phone: string;
  email: string;
  bloodGroup: string;
  medicalNotes: string;
  emergencyAlias: string;
}

export interface AppPreferences {
  themeMode: ThemeMode;
  sosCountdownSeconds: 3 | 5 | 10;
  silentSosMode: boolean;
  defaultCheckInIntervalMinutes: 15 | 30 | 45 | 60;
  shareLiveLocationByDefault: boolean;
  hapticsEnabled: boolean;
  onboardingCompleted: boolean;
  vaultPin?: string | null;
  biometricLockEnabled?: boolean;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  priority: ContactPriority;
  receiveSosAlerts: boolean;
  receiveTripAlerts: boolean;
  shareLiveTrace: boolean;
  lastNotifiedAt: string | null;
}

export interface TracePoint {
  id: string;
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  timestamp: string;
  label: string;
  speedKmh: number;
  kind: TracePointKind;
}

export interface SafeZone {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  kind: 'home' | 'work' | 'hospital' | 'police';
}

export interface TripCheckpoint {
  id: string;
  label: string;
  timestamp: string;
  status: 'safe' | 'missed' | 'started' | 'completed' | 'extended' | 'sos';
}

export interface SafeTrip {
  id: string;
  title: string;
  origin: string;
  destination: string;
  status: TripStatus;
  startedAt: string;
  etaAt: string;
  completedAt: string | null;
  checkInIntervalMinutes: number;
  lastCheckInAt: string;
  contactIds: string[];
  notes: string;
  checkpoints: TripCheckpoint[];
}

export interface IncidentNote {
  id: string;
  text: string;
  createdAt: string;
}

export interface IncidentReport {
  id: string;
  title: string;
  category: IncidentCategory;
  severity: IncidentSeverity;
  status: IncidentStatus;
  description: string;
  locationLabel: string;
  latitude: number;
  longitude: number;
  createdAt: string;
  updatedAt: string;
  isPrivate: boolean;
  notifiedContactIds: string[];
  notes: IncidentNote[];
}

export interface SOSSession {
  id: string;
  startedAt: string;
  activatedAt: string | null;
  endedAt: string | null;
  status: SOSStatus;
  triggerSource: SOSTriggerSource;
  latitude: number;
  longitude: number;
  locationLabel: string;
  notifiedContactIds: string[];
  linkedIncidentId: string | null;
  sirenEnabled: boolean;
}

export interface SafeTraceSnapshot {
  schemaVersion: 1;
  profile: UserProfile;
  preferences: AppPreferences;
  contacts: EmergencyContact[];
  tracePoints: TracePoint[];
  safeZones: SafeZone[];
  trips: SafeTrip[];
  incidents: IncidentReport[];
  activeSos: SOSSession | null;
  sosHistory: SOSSession[];
  isTrackingLive: boolean;
  lastSyncedAt: string;
}

export interface CreateTripInput {
  title: string;
  origin: string;
  destination: string;
  durationMinutes: number;
  checkInIntervalMinutes: number;
  contactIds: string[];
  notes: string;
}

export interface CreateIncidentInput {
  title: string;
  category: IncidentCategory;
  severity: IncidentSeverity;
  description: string;
  locationLabel: string;
  latitude?: number;
  longitude?: number;
  isPrivate: boolean;
  notifyPrimaryContacts: boolean;
}

export interface UpsertContactInput {
  id?: string;
  name: string;
  relationship: string;
  phone: string;
  priority: ContactPriority;
  receiveSosAlerts: boolean;
  receiveTripAlerts: boolean;
  shareLiveTrace: boolean;
}
