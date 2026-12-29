export type ReminderFrequency = 'daily' | 'every_3_days' | 'weekly';

export interface ReminderPreferences {
  enabled: boolean;
  frequency: ReminderFrequency;
  preferredTime: '09:00' | '14:00' | '19:00';
  remindLearning: boolean;
  remindChecklists: boolean;
  remindRecords: boolean;
  snoozedUntil: string | null;
}

export const REMINDERS_STORAGE_KEY = '@safetrace/reminders_v1';

export const DEFAULT_REMINDER_PREFS: ReminderPreferences = {
  enabled: false,
  frequency: 'weekly',
  preferredTime: '19:00',
  remindLearning: true,
  remindChecklists: true,
  remindRecords: true,
  snoozedUntil: null,
};

export interface ReminderSnapshotInput {
  awarenessRead: number;
  awarenessTotal: number;
  platformReviewed: number;
  platformTotal: number;
  checklistDone: number;
  checklistTotal: number;
  evidenceStepsDone: number;
  evidenceStepsTotal: number;
  quizAttempts: number;
  quizBestPercent: number;
  gamesPlayed: number;
  needsDetailRecordsCount: number;
}

export interface SmartReminderItem {
  id: string;
  category: 'learning' | 'checklist' | 'record';
  title: string;
  message: string;
  actionLabel: string;
  target:
    | 'Awareness'
    | 'PlatformGuides'
    | 'EvidenceChecklist'
    | 'EvidenceGuide'
    | 'Quiz'
    | 'MissingProofGame'
    | 'ActivityTab';
  tone: 'primary' | 'safe' | 'warning' | 'info';
}

export function isRemindersSnoozed(
  prefs: Pick<ReminderPreferences, 'snoozedUntil'>,
  nowMs: number = Date.now()
): boolean {
  if (!prefs.snoozedUntil) return false;
  const untilMs = new Date(prefs.snoozedUntil).getTime();
  if (Number.isNaN(untilMs)) return false;
  return untilMs > nowMs;
}

export function buildSmartReminders(
  prefs: ReminderPreferences,
  stats: ReminderSnapshotInput
): SmartReminderItem[] {
  const items: SmartReminderItem[] = [];

  if (prefs.remindChecklists && stats.checklistDone < stats.checklistTotal) {
    const left = stats.checklistTotal - stats.checklistDone;
    items.push({
      id: 'rem_checklist',
      category: 'checklist',
      title: 'Review Unfinished Evidence Checklist',
      message: `${left} item(s) remaining across screenshots, URLs, timestamps, account details, and backups.`,
      actionLabel: 'Open Checklist',
      target: 'EvidenceChecklist',
      tone: 'primary',
    });
  }

  if (prefs.remindChecklists && stats.evidenceStepsDone < stats.evidenceStepsTotal) {
    const left = stats.evidenceStepsTotal - stats.evidenceStepsDone;
    items.push({
      id: 'rem_ev_guide',
      category: 'checklist',
      title: 'Continue Evidence Preservation Guide',
      message: `${left} step(s) left in the 4-step walkthrough.`,
      actionLabel: 'Continue Guide',
      target: 'EvidenceGuide',
      tone: 'info',
    });
  }

  if (prefs.remindLearning && stats.awarenessRead < stats.awarenessTotal) {
    const left = stats.awarenessTotal - stats.awarenessRead;
    items.push({
      id: 'rem_awareness',
      category: 'learning',
      title: 'Read Next Awareness Lesson',
      message: `${left} short lesson(s) left covering harassment, cyberbullying, impersonation, and doxxing.`,
      actionLabel: 'Open Awareness',
      target: 'Awareness',
      tone: 'safe',
    });
  }

  if (prefs.remindLearning && stats.platformReviewed < stats.platformTotal) {
    const left = stats.platformTotal - stats.platformReviewed;
    items.push({
      id: 'rem_platforms',
      category: 'learning',
      title: 'Review Platform-Specific Guides',
      message: `${left} platform guide(s) left to review at your own pace.`,
      actionLabel: 'Open Guides',
      target: 'PlatformGuides',
      tone: 'warning',
    });
  }

  if (prefs.remindLearning && (stats.quizAttempts === 0 || stats.quizBestPercent < 80)) {
    items.push({
      id: 'rem_quiz',
      category: 'learning',
      title:
        stats.quizAttempts === 0
          ? 'Try the Interactive Safety Quiz'
          : 'Revisit the Safety Quiz',
      message:
        stats.quizAttempts === 0
          ? 'A calm 12-question check-up to build digital safety confidence.'
          : `Current best is ${stats.quizBestPercent}%. A quick retake can sharpen key habits.`,
      actionLabel: stats.quizAttempts === 0 ? 'Start Quiz' : 'Retake Quiz',
      target: 'Quiz',
      tone: 'safe',
    });
  }

  if (prefs.remindLearning && stats.gamesPlayed === 0) {
    items.push({
      id: 'rem_game',
      category: 'learning',
      title: 'Practice Spot the Missing Proof',
      message: 'Review 5 sample harassment logs to spot missing URLs, handles, and dates.',
      actionLabel: 'Play Activity',
      target: 'MissingProofGame',
      tone: 'warning',
    });
  }

  if (prefs.remindRecords && stats.needsDetailRecordsCount > 0) {
    items.push({
      id: 'rem_records',
      category: 'record',
      title: 'Strengthen Saved Incident Records',
      message: `${stats.needsDetailRecordsCount} saved record(s) could benefit from extra handles, links, or notes.`,
      actionLabel: 'Review Activity',
      target: 'ActivityTab',
      tone: 'primary',
    });
  }

  return items;
}

export function getFrequencyLabel(frequency: ReminderFrequency): string {
  if (frequency === 'daily') return 'Daily';
  if (frequency === 'every_3_days') return 'Every 3 Days';
  return 'Weekly';
}

export function getTimeLabel(time: ReminderPreferences['preferredTime']): string {
  if (time === '09:00') return '9:00 AM';
  if (time === '14:00') return '2:00 PM';
  return '7:00 PM';
}
