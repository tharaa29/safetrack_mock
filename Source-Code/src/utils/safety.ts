import type {
  IncidentCategory,
  IncidentReport,
  IncidentSeverity,
  IncidentStatus,
  SafeTrip,
  SOSSession,
} from '../types/safetrace';
import { formatCoordinates, formatDateTime } from './format';

export const INCIDENT_CATEGORY_LABELS: Record<IncidentCategory, string> = {
  suspicious_activity: 'Suspicious Activity',
  harassment: 'Harassment',
  medical: 'Medical Emergency',
  accident: 'Road / Transit Accident',
  unsafe_area: 'Unsafe / Unlit Area',
  sos_triggered: 'SOS Triggered',
  other: 'Other Safety Event',
};

export const INCIDENT_SEVERITY_LABELS: Record<IncidentSeverity, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

export const INCIDENT_STATUS_LABELS: Record<IncidentStatus, string> = {
  open: 'Open',
  monitoring: 'Monitoring',
  resolved: 'Resolved',
};

export const SEVERITY_RANK: Record<IncidentSeverity, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

export type OverallSafetyState = 'safe' | 'trip_active' | 'overdue' | 'sos_active';

export function deriveOverallSafetyState(
  activeSos: SOSSession | null,
  trips: SafeTrip[],
  nowMs: number = Date.now()
): { state: OverallSafetyState; activeTrip: SafeTrip | null } {
  if (activeSos && (activeSos.status === 'active' || activeSos.status === 'countdown')) {
    const activeTrip = trips.find((t) => t.status === 'active' || t.status === 'overdue') ?? null;
    return { state: 'sos_active', activeTrip };
  }

  const currentTrip = trips.find((t) => t.status === 'active' || t.status === 'overdue') ?? null;
  if (currentTrip) {
    const isOverdue =
      currentTrip.status === 'overdue' || new Date(currentTrip.etaAt).getTime() < nowMs;
    return {
      state: isOverdue ? 'overdue' : 'trip_active',
      activeTrip: currentTrip,
    };
  }

  return { state: 'safe', activeTrip: null };
}

export function isTripOverdue(trip: SafeTrip, nowMs: number = Date.now()): boolean {
  if (trip.status === 'completed' || trip.status === 'cancelled') return false;
  return trip.status === 'overdue' || new Date(trip.etaAt).getTime() < nowMs;
}

export function filterIncidents(
  incidents: IncidentReport[],
  options: {
    query?: string;
    severity?: IncidentSeverity | 'all';
    status?: IncidentStatus | 'all';
  }
): IncidentReport[] {
  const normalizedQuery = (options.query ?? '').trim().toLowerCase();

  return [...incidents]
    .filter((item) => {
      if (options.severity && options.severity !== 'all' && item.severity !== options.severity) {
        return false;
      }
      if (options.status && options.status !== 'all' && item.status !== options.status) {
        return false;
      }
      if (normalizedQuery.length > 0) {
        const haystack = [
          item.title,
          item.description,
          item.locationLabel,
          INCIDENT_CATEGORY_LABELS[item.category],
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(normalizedQuery);
      }
      return true;
    })
    .sort((a, b) => {
      const timeDiff = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (timeDiff !== 0) return timeDiff;
      return SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity];
    });
}

export function buildIncidentShareText(incident: IncidentReport): string {
  const lines = [
    `SafeTrace Incident Report — ${incident.title}`,
    `Severity: ${INCIDENT_SEVERITY_LABELS[incident.severity]} | Status: ${INCIDENT_STATUS_LABELS[incident.status]}`,
    `Category: ${INCIDENT_CATEGORY_LABELS[incident.category]}`,
    `Time: ${formatDateTime(incident.createdAt)}`,
    `Location: ${incident.locationLabel} (${formatCoordinates(incident.latitude, incident.longitude)})`,
    '',
    incident.description,
  ];
  if (incident.notes.length > 0) {
    lines.push('', 'Updates:');
    for (const note of incident.notes) {
      lines.push(`- [${formatDateTime(note.createdAt)}] ${note.text}`);
    }
  }
  return lines.join('\n');
}

export function buildSosBroadcastMessage(
  userName: string,
  locationLabel: string,
  latitude: number,
  longitude: number
): string {
  const coords = formatCoordinates(latitude, longitude);
  const mapsUrl = `https://maps.google.com/?q=${latitude.toFixed(5)},${longitude.toFixed(5)}`;
  return `EMERGENCY SOS from ${userName} via SafeTrace. Current location: ${locationLabel} (${coords}). Map: ${mapsUrl}. Please call or check in immediately.`;
}
