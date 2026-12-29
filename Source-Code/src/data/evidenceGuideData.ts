export interface EvidenceStep {
  id: string;
  label: string;
  detail: string;
}

export interface EvidencePhase {
  id: string;
  stepNumber: string;
  title: string;
  subtitle: string;
  icon:
    | 'camera-outline'
    | 'link-outline'
    | 'calendar-outline'
    | 'folder-open-outline';
  tone: 'primary' | 'info' | 'warning' | 'safe';
  steps: EvidenceStep[];
}

export const EVIDENCE_PHASES: EvidencePhase[] = [
  {
    id: 'phase_screenshots',
    stepNumber: 'STEP 1',
    title: 'Capture Complete Screenshots',
    subtitle: 'Keep usernames, timestamps, and full thread context visible',
    icon: 'camera-outline',
    tone: 'primary',
    steps: [
      {
        id: 'ev_ss_1',
        label: 'Show the full screen before capturing',
        detail:
          'Avoid cropping out the sender’s handle, platform header, device clock, or date bar.',
      },
      {
        id: 'ev_ss_2',
        label: 'Capture surrounding messages for context',
        detail:
          'Include a few lines above and below so reviewers can see the full flow without guesswork.',
      },
      {
        id: 'ev_ss_3',
        label: 'Capture the sender’s profile page',
        detail:
          'Accounts can be deleted or renamed quickly — screenshot their bio, handle, and avatar.',
      },
    ],
  },
  {
    id: 'phase_urls',
    stepNumber: 'STEP 2',
    title: 'Save Exact URLs & Handles',
    subtitle: 'Permanent links matter when usernames change',
    icon: 'link-outline',
    tone: 'info',
    steps: [
      {
        id: 'ev_url_1',
        label: 'Copy the direct post, comment, or profile URL',
        detail:
          'Use the platform’s Share → Copy Link option instead of relying only on a display name.',
      },
      {
        id: 'ev_url_2',
        label: 'Note alternate accounts or phone numbers',
        detail:
          'Record every email, number, or secondary handle used to bypass blocks or reach out.',
      },
      {
        id: 'ev_url_3',
        label: 'Paste links into your SafeTrace Incident Log',
        detail:
          'Store URLs inside the description or Follow-Up Notes so they stay tied to the event.',
      },
    ],
  },
  {
    id: 'phase_dates',
    stepNumber: 'STEP 3',
    title: 'Record Dates, Times & Facts',
    subtitle: 'Objective chronological records are easiest to verify',
    icon: 'calendar-outline',
    tone: 'warning',
    steps: [
      {
        id: 'ev_dt_1',
        label: 'Log the exact date, time, and time zone',
        detail:
          'Write down when you received the message and when you discovered public posts.',
      },
      {
        id: 'ev_dt_2',
        label: 'Stick to clear, factual descriptions',
        detail:
          'Describe what happened ("Sent 4 DMs after I asked to stop") and note any witnesses copied.',
      },
      {
        id: 'ev_dt_3',
        label: 'Record prior boundaries or actions taken',
        detail:
          'Include when you muted, blocked, or reported the account and any platform ticket ID.',
      },
    ],
  },
  {
    id: 'phase_preserve',
    stepNumber: 'STEP 4',
    title: 'Preserve & Back Up Safely',
    subtitle: 'Keep originals untouched and ready only when needed',
    icon: 'folder-open-outline',
    tone: 'safe',
    steps: [
      {
        id: 'ev_pr_1',
        label: 'Never edit, mark up, or filter original files',
        detail:
          'Keep raw screenshots unmodified; if you want to highlight something, make a separate copy.',
      },
      {
        id: 'ev_pr_2',
        label: 'Organize by date inside a safe folder',
        detail:
          'Name backups clearly like "2026-12-29_Instagram_DM_01.png" and store a copy offline.',
      },
      {
        id: 'ev_pr_3',
        label: 'Export a SafeTrace backup periodically',
        detail:
          'Use Profile → Export Local Backup (JSON) or Share on individual reports when ready.',
      },
    ],
  },
];

export const DO_DONT_TIPS = {
  dos: [
    'Save evidence before blocking if it is safe to do so.',
    'Use Mute or Restrict to reduce interruptions while keeping thread visibility.',
    'Keep one calm chronological timeline in the Activity tab.',
  ],
  avoids: [
    'Do not crop out timestamps, usernames, or status bars.',
    'Do not draw over or alter your only original screenshot.',
    'Do not feel pressured to reply or debate in hostile threads.',
  ],
};
