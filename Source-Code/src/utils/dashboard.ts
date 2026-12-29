import type { SafeTraceSnapshot } from '../types/safetrace';
import { INCIDENT_CATEGORY_LABELS } from './safety';

export function getTimeGreeting(hour: number = new Date().getHours()): string {
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 22) return 'Good evening';
  return 'Wishing you a calm night';
}

export interface ProgressStep {
  id: string;
  label: string;
  completed: boolean;
}

export interface SafetyProgressSummary {
  completedCount: number;
  totalCount: number;
  percent: number;
  steps: ProgressStep[];
  nextStepLabel: string;
  resolvedIncidentsCount: number;
  completedTripsCount: number;
  sosReadyContactsCount: number;
}

export function computeSafetyProgress(snapshot: SafeTraceSnapshot): SafetyProgressSummary {
  const hasPrimaryContact = snapshot.contacts.some((c) => c.priority === 'primary');
  const hasEmergencyProfile =
    snapshot.profile.fullName.trim().length > 0 && snapshot.profile.bloodGroup.trim().length > 0;
  const hasIncidentLogged = snapshot.incidents.length > 0;
  const hasCompletedTrip = snapshot.trips.some((t) => t.status === 'completed');
  const hasCheckInPin = snapshot.tracePoints.some((p) => p.kind === 'checkpoint');

  const steps: ProgressStep[] = [
    { id: 'contact', label: 'Add a primary trusted contact', completed: hasPrimaryContact },
    { id: 'profile', label: 'Complete emergency profile', completed: hasEmergencyProfile },
    { id: 'incident', label: 'Log a safety event or note', completed: hasIncidentLogged },
    { id: 'checkpoint', label: 'Drop a safe check-in pin', completed: hasCheckInPin },
    { id: 'trip', label: 'Complete a SafeTrip check-in', completed: hasCompletedTrip },
  ];

  const completedCount = steps.filter((s) => s.completed).length;
  const totalCount = steps.length;
  const percent = Math.round((completedCount / totalCount) * 100);
  const nextIncomplete = steps.find((s) => !s.completed);

  return {
    completedCount,
    totalCount,
    percent,
    steps,
    nextStepLabel: nextIncomplete
      ? `Next: ${nextIncomplete.label}`
      : 'All readiness milestones complete!',
    resolvedIncidentsCount: snapshot.incidents.filter((i) => i.status === 'resolved').length,
    completedTripsCount: snapshot.trips.filter((t) => t.status === 'completed').length,
    sosReadyContactsCount: snapshot.contacts.filter((c) => c.receiveSosAlerts).length,
  };
}

export interface RecentActivityItem {
  id: string;
  kind: 'incident' | 'trip' | 'trace';
  title: string;
  subtitle: string;
  timestamp: string;
  tone: 'primary' | 'safe' | 'warning' | 'danger' | 'info';
  targetId?: string;
}

export function buildRecentActivities(
  snapshot: SafeTraceSnapshot,
  limit: number = 5
): RecentActivityItem[] {
  const items: RecentActivityItem[] = [];

  for (const inc of snapshot.incidents) {
    items.push({
      id: `act_inc_${inc.id}`,
      kind: 'incident',
      title: inc.title,
      subtitle: `${INCIDENT_CATEGORY_LABELS[inc.category]} · ${inc.locationLabel}`,
      timestamp: inc.updatedAt || inc.createdAt,
      tone:
        inc.severity === 'critical' || inc.severity === 'high'
          ? 'danger'
          : inc.severity === 'medium'
            ? 'warning'
            : 'safe',
      targetId: inc.id,
    });
  }

  for (const trip of snapshot.trips) {
    const label =
      trip.status === 'active'
        ? 'SafeTrip active'
        : trip.status === 'overdue'
          ? 'Check-in overdue'
          : trip.status === 'completed'
            ? 'Arrived safely'
            : 'Trip cancelled';
    items.push({
      id: `act_trip_${trip.id}`,
      kind: 'trip',
      title: trip.title,
      subtitle: `${label} · ${trip.destination}`,
      timestamp: trip.completedAt ?? trip.lastCheckInAt ?? trip.startedAt,
      tone:
        trip.status === 'overdue'
          ? 'warning'
          : trip.status === 'completed'
            ? 'safe'
            : 'primary',
      targetId: trip.id,
    });
  }

  const latestCheckpoints = snapshot.tracePoints
    .filter((p) => p.kind === 'checkpoint' || p.kind === 'sos')
    .slice(-2);

  for (const pt of latestCheckpoints) {
    items.push({
      id: `act_tp_${pt.id}`,
      kind: 'trace',
      title: pt.label,
      subtitle: pt.kind === 'sos' ? 'Emergency trace pin' : 'Safe route check-in',
      timestamp: pt.timestamp,
      tone: pt.kind === 'sos' ? 'danger' : 'info',
    });
  }

  return items
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, limit);
}

export interface ActivityCompletionInput {
  awarenessRead: number;
  awarenessTotal: number;
  platformReviewed: number;
  platformTotal: number;
  checklistDone: number;
  checklistTotal: number;
  evidenceStepsDone: number;
  evidenceStepsTotal: number;
  quizBestPercent: number;
  gameBestPercent: number;
  readinessPercent: number;
}

export interface ActivityCompletionSummary {
  guidesCompleted: number;
  guidesTotal: number;
  awarenessPercent: number;
  platformPercent: number;
  checklistPercent: number;
  evidenceStepsPercent: number;
  overallPercent: number;
}

function toPct(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((done / total) * 100));
}

export function computeOverallActivityProgress(
  input: ActivityCompletionInput
): ActivityCompletionSummary {
  const awarenessPercent = toPct(input.awarenessRead, input.awarenessTotal);
  const platformPercent = toPct(input.platformReviewed, input.platformTotal);
  const checklistPercent = toPct(input.checklistDone, input.checklistTotal);
  const evidenceStepsPercent = toPct(input.evidenceStepsDone, input.evidenceStepsTotal);

  const pillars = [
    awarenessPercent,
    platformPercent,
    checklistPercent,
    evidenceStepsPercent,
    Math.min(100, Math.max(0, Math.round(input.quizBestPercent))),
    Math.min(100, Math.max(0, Math.round(input.gameBestPercent))),
    Math.min(100, Math.max(0, Math.round(input.readinessPercent))),
  ];

  const overallPercent = Math.round(
    pillars.reduce((sum, val) => sum + val, 0) / pillars.length
  );

  return {
    guidesCompleted: input.awarenessRead + input.platformReviewed,
    guidesTotal: input.awarenessTotal + input.platformTotal,
    awarenessPercent,
    platformPercent,
    checklistPercent,
    evidenceStepsPercent,
    overallPercent,
  };
}
