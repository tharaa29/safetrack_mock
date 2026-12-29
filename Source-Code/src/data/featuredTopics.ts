export interface FeaturedTopic {
  id: string;
  title: string;
  subtitle: string;
  readTime: string;
  icon: 'chatbubbles-outline' | 'time-outline' | 'lock-closed-outline' | 'people-outline';
  tone: 'primary' | 'info' | 'safe' | 'warning';
  summary: string;
  tips: string[];
  actionLabel: string;
  actionTarget: 'ReportIncident' | 'Settings' | 'CircleTab' | 'LogTab';
}

export const FEATURED_TOPICS: FeaturedTopic[] = [
  {
    id: 'topic_dms',
    title: 'Documenting DMs & Threats',
    subtitle: 'Capture clear details right away',
    readTime: '2 min guide',
    icon: 'chatbubbles-outline',
    tone: 'primary',
    summary:
      'Saving accurate details immediately helps preserve context while keeping you grounded.',
    tips: [
      'Note the exact platform, username, handle, and link whenever safe to do so.',
      'Capture the date and time as shown on your device before blocking or muting.',
      'Record exact wording objectively in your Incident Log without editing out context.',
      'Keep sensitive entries marked Private until you decide how to proceed.',
    ],
    actionLabel: 'Log an Incident',
    actionTarget: 'ReportIncident',
  },
  {
    id: 'topic_timeline',
    title: 'Building a Clear Timeline',
    subtitle: 'Spot patterns without re-reading threads',
    readTime: '2 min guide',
    icon: 'time-outline',
    tone: 'info',
    summary:
      'One chronological log makes recurring behavior easier to verify for HR, moderators, or legal support.',
    tips: [
      'Use consistent titles like "Instagram DM — Repeated Contact" for easy search.',
      'Append brief follow-up notes inside an existing report when related events occur.',
      'Update status from Open to Monitoring or Resolved to track progress calmly.',
      'Filter by severity in the Log tab when preparing a focused summary.',
    ],
    actionLabel: 'Open Incident Log',
    actionTarget: 'LogTab',
  },
  {
    id: 'topic_privacy',
    title: 'Keeping Records Private',
    subtitle: 'Offline-first control on your device',
    readTime: '1 min guide',
    icon: 'lock-closed-outline',
    tone: 'safe',
    summary:
      'SafeTrace keeps everything local so you stay completely in charge of who sees your documentation.',
    tips: [
      'No account or email is needed — all logs stay inside local device storage.',
      'Enable Silent SOS Mode if you prefer discreet alerts without an audio siren cue.',
      'Export a JSON backup periodically if you want a personal archive off-device.',
      'You can clear all local records anytime with one confirmation in Settings.',
    ],
    actionLabel: 'Review Privacy Settings',
    actionTarget: 'Settings',
  },
  {
    id: 'topic_support',
    title: 'Sharing With Support',
    subtitle: 'Prepare summaries on your terms',
    readTime: '2 min guide',
    icon: 'people-outline',
    tone: 'warning',
    summary:
      'When you feel ready to talk to a friend, counselor, or authority, concise summaries lower stress.',
    tips: [
      'Use the Share icon on any incident to generate a clean, timestamped text summary.',
      'Keep 1–2 trusted primary contacts in your Safety Circle for quick check-ins.',
      'Start a SafeTrip if heading to a meeting or unfamiliar location.',
      'Reach out early — documentation works best when you feel supported.',
    ],
    actionLabel: 'Open Safety Circle',
    actionTarget: 'CircleTab',
  },
];
