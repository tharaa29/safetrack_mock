import type { IncidentReport } from '../types/safetrace';

export interface RecordQualityItem {
  id: string;
  title: string;
  percent: number;
  missing: string[];
}

export interface RecordQualitySummary {
  averagePercent: number;
  strongCount: number;
  needsDetailCount: number;
  records: RecordQualityItem[];
}

export function analyzeRecordCompleteness(
  incidents: Pick<IncidentReport, 'id' | 'title' | 'description' | 'locationLabel' | 'notes'>[]
): RecordQualitySummary {
  if (incidents.length === 0) {
    return {
      averagePercent: 0,
      strongCount: 0,
      needsDetailCount: 0,
      records: [],
    };
  }

  const records: RecordQualityItem[] = incidents.map((inc) => {
    const text = `${inc.title} ${inc.description} ${inc.locationLabel}`.toLowerCase();
    const checks: Array<{ ok: boolean; hint: string }> = [
      { ok: inc.title.trim().length >= 5, hint: 'clear headline' },
      { ok: inc.description.trim().length >= 40, hint: 'detailed summary' },
      { ok: inc.locationLabel.trim().length >= 3, hint: 'platform or location' },
      {
        ok:
          text.includes('http') ||
          text.includes('url') ||
          text.includes('@') ||
          text.includes('handle') ||
          text.includes('metro') ||
          text.includes('lane') ||
          text.includes('gate'),
        hint: 'link, handle, or landmark',
      },
      {
        ok:
          text.includes('screenshot') ||
          text.includes('evidence') ||
          text.includes('backup') ||
          text.includes('header') ||
          inc.notes.length > 0,
        hint: 'evidence or follow-up note',
      },
    ];

    const passed = checks.filter((c) => c.ok).length;
    const percent = Math.round((passed / checks.length) * 100);
    const missing = checks.filter((c) => !c.ok).map((c) => c.hint);

    return {
      id: inc.id,
      title: inc.title,
      percent,
      missing,
    };
  });

  const averagePercent = Math.round(
    records.reduce((sum, item) => sum + item.percent, 0) / records.length
  );
  const strongCount = records.filter((r) => r.percent >= 80).length;
  const needsDetailCount = records.length - strongCount;

  return {
    averagePercent,
    strongCount,
    needsDetailCount,
    records,
  };
}

export interface ImprovementSuggestion {
  id: string;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionLabel: string;
  target:
    | 'Quiz'
    | 'MissingProofGame'
    | 'RecordBuilder'
    | 'EvidenceChecklist'
    | 'Awareness'
    | 'PlatformGuides'
    | 'Circle'
    | 'ActivityTab';
}

export function generateImprovementSuggestions(input: {
  quizAttempts: number;
  quizBestPercent: number;
  gamesPlayed: number;
  gameBestPercent: number;
  awarenessRead: number;
  awarenessTotal: number;
  platformReviewed: number;
  platformTotal: number;
  checklistDone: number;
  checklistTotal: number;
  recordAveragePercent: number;
  recordCount: number;
  sosContactsCount: number;
}): ImprovementSuggestion[] {
  const suggestions: ImprovementSuggestion[] = [];

  if (input.sosContactsCount === 0) {
    suggestions.push({
      id: 'sug_circle',
      priority: 'high',
      title: 'Add a Trusted Safety Contact',
      description:
        'Having at least one primary contact makes SOS alerts and check-ins instantly usable.',
      actionLabel: 'Open Safety Circle',
      target: 'Circle',
    });
  }

  if (input.quizAttempts === 0) {
    suggestions.push({
      id: 'sug_quiz_start',
      priority: 'high',
      title: 'Take Your First Safety Quiz',
      description:
        'A quick 12-question check-up sharpens awareness of harassment, privacy, and evidence.',
      actionLabel: 'Start Quiz',
      target: 'Quiz',
    });
  } else if (input.quizBestPercent < 80) {
    suggestions.push({
      id: 'sug_quiz_retry',
      priority: 'medium',
      title: `Boost Quiz Score From ${input.quizBestPercent}%`,
      description:
        'Review explanations for missed topics and retake the quiz to hit 80%+ confidence.',
      actionLabel: 'Retake Quiz',
      target: 'Quiz',
    });
  }

  if (input.recordCount === 0) {
    suggestions.push({
      id: 'sug_record_first',
      priority: 'high',
      title: 'Try the Guided Record Builder',
      description:
        'Build a structured incident log with platform handles, timestamps, and evidence checks.',
      actionLabel: 'Open Builder',
      target: 'RecordBuilder',
    });
  } else if (input.recordAveragePercent < 80) {
    suggestions.push({
      id: 'sug_record_quality',
      priority: 'medium',
      title: 'Strengthen Saved Incident Details',
      description: `Average record completeness is ${input.recordAveragePercent}%. Adding URLs, handles, or follow-up notes makes reports clearer.`,
      actionLabel: 'Review Activity Log',
      target: 'ActivityTab',
    });
  }

  if (input.checklistDone < input.checklistTotal) {
    suggestions.push({
      id: 'sug_checklist',
      priority: 'medium',
      title: 'Complete Your Evidence Checklist',
      description: `${input.checklistTotal - input.checklistDone} item(s) remaining across screenshots, URLs, timestamps, accounts, and backups.`,
      actionLabel: 'Open Checklist',
      target: 'EvidenceChecklist',
    });
  }

  if (input.gamesPlayed === 0 || input.gameBestPercent < 80) {
    suggestions.push({
      id: 'sug_game',
      priority: 'low',
      title: 'Practice Spot the Missing Proof',
      description:
        'Sharpen your eye for missing handles, timestamps, and headers in realistic sample logs.',
      actionLabel: 'Play Activity',
      target: 'MissingProofGame',
    });
  }

  if (input.awarenessRead < input.awarenessTotal) {
    suggestions.push({
      id: 'sug_awareness',
      priority: 'low',
      title: 'Finish Awareness Lessons',
      description: `${input.awarenessTotal - input.awarenessRead} short lesson(s) left covering harassment, cyberbullying, impersonation, and doxxing.`,
      actionLabel: 'Open Awareness',
      target: 'Awareness',
    });
  }

  if (input.platformReviewed < input.platformTotal) {
    suggestions.push({
      id: 'sug_platforms',
      priority: 'low',
      title: 'Review Platform-Specific Guides',
      description: `${input.platformTotal - input.platformReviewed} guide(s) left for Instagram, Facebook, WhatsApp, email, gaming, and more.`,
      actionLabel: 'Open Guides',
      target: 'PlatformGuides',
    });
  }

  return suggestions.slice(0, 4);
}
