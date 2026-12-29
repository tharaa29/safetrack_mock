export type HelpCategoryKey =
  | 'cyber_safety'
  | 'platform_reporting'
  | 'legal_aid'
  | 'workplace_campus'
  | 'emotional_support';

export interface HelpResourceItem {
  id: string;
  category: HelpCategoryKey;
  title: string;
  subtitle: string;
  description: string;
  bullets: string[];
  badge: string;
  tone: 'primary' | 'info' | 'warning' | 'safe' | 'danger';
  actionLabel?: string;
  actionType?:
    | 'dial_112'
    | 'dial_1930'
    | 'dial_1091'
    | 'privacy'
    | 'platforms'
    | 'checklist'
    | 'export'
    | 'builder'
    | 'rights'
    | 'circle';
}

export interface HelpCategoryMeta {
  key: HelpCategoryKey;
  label: string;
  shortLabel: string;
  icon:
    | 'shield-checkmark-outline'
    | 'flag-outline'
    | 'scale-outline'
    | 'briefcase-outline'
    | 'heart-outline';
}

export const EMERGENCY_HELPLINES = [
  { number: '112', label: 'National Emergency', detail: '24/7 urgent dispatch' },
  { number: '1930', label: 'Cyber Crime Desk', detail: 'Online fraud & cyber help' },
  { number: '1091', label: 'Safety Helpline', detail: 'Support & assistance' },
] as const;

export const HELP_CATEGORIES: HelpCategoryMeta[] = [
  {
    key: 'cyber_safety',
    label: 'Cyber Safety',
    shortLabel: 'Cyber Safety',
    icon: 'shield-checkmark-outline',
  },
  {
    key: 'platform_reporting',
    label: 'Platform Reporting',
    shortLabel: 'Reporting',
    icon: 'flag-outline',
  },
  {
    key: 'legal_aid',
    label: 'Legal Aid',
    shortLabel: 'Legal Aid',
    icon: 'scale-outline',
  },
  {
    key: 'workplace_campus',
    label: 'Workplace / Campus',
    shortLabel: 'Workplace',
    icon: 'briefcase-outline',
  },
  {
    key: 'emotional_support',
    label: 'Emotional Support',
    shortLabel: 'Support',
    icon: 'heart-outline',
  },
];

export const HELP_RESOURCES: HelpResourceItem[] = [
  // 1. Cyber Safety
  {
    id: 'hs_cyber_hygiene',
    category: 'cyber_safety',
    title: 'Immediate Account Protection',
    subtitle: 'Lock down accounts after threats or exposure',
    description:
      'Small technical steps stop escalating access and give you breathing room while preserving evidence.',
    bullets: [
      'Turn on two-factor authentication (2FA) for email and primary social accounts.',
      'Use unique passwords and review active sign-in sessions to remove unknown devices.',
      'Enable Mute, Restrict, or Hidden Words before deleting abusive threads.',
    ],
    badge: 'CYBER SAFETY',
    tone: 'primary',
    actionLabel: 'Open Privacy & Security Center',
    actionType: 'privacy',
  },
  {
    id: 'hs_cyber_evidence',
    category: 'cyber_safety',
    title: 'Digital Evidence Checklist',
    subtitle: 'Keep screenshots, URLs, and headers intact',
    description:
      'Unedited records make every future report — whether platform, workplace, or legal — easier and clearer.',
    bullets: [
      'Capture full-screen images with timestamps, handles, and context visible.',
      'Save exact profile/post URLs and keep an offline backup copy.',
      'Avoid editing or marking up your original screenshot files.',
    ],
    badge: 'PREPARATION',
    tone: 'safe',
    actionLabel: 'Open Evidence Checklist',
    actionType: 'checklist',
  },

  // 2. Platform Reporting
  {
    id: 'hs_platform_guides',
    category: 'platform_reporting',
    title: 'Platform-Specific Reporting Steps',
    subtitle: 'Instagram, Facebook, WhatsApp, email, gaming & forums',
    description:
      'Follow clear menus for saving proof, submitting harassment or impersonation reports, and saving ticket numbers.',
    bullets: [
      'Save profile links and screenshots before blocking or unmatching.',
      'Choose the clearest category: Harassment, Impersonation, or Privacy/Doxxing.',
      'Record your confirmation or Support Inbox reference ID in Follow-Up Notes.',
    ],
    badge: 'REPORTING',
    tone: 'warning',
    actionLabel: 'Open Platform Guides',
    actionType: 'platforms',
  },
  {
    id: 'hs_cyber_portal',
    category: 'platform_reporting',
    title: 'Official Cyber Crime Reporting Desk',
    subtitle: 'Call 1930 or prepare your exported summary',
    description:
      'For severe threats, impersonation fraud, doxxing, extortion, or persistent stalking, escalate with organized facts.',
    bullets: [
      'Include platform URLs, phone numbers, email addresses, and date/time ranges.',
      'Generate a structured PDF or text report from SafeTrace to attach or reference.',
      'Save your official complaint acknowledgement number in SafeTrace.',
    ],
    badge: 'OFFICIAL DESK',
    tone: 'info',
    actionLabel: 'Export PDF / Text Report',
    actionType: 'export',
  },

  // 3. Legal Aid
  {
    id: 'hs_legal_rights',
    category: 'legal_aid',
    title: 'Understand Basic Digital Rights',
    subtitle: 'Plain-language overview before speaking with legal aid',
    description:
      'Knowing your rights around privacy, identity misuse, boundaries, and record-keeping helps you ask focused questions.',
    bullets: [
      'Legal aid clinics, local bar associations, or NGOs often offer free initial consultations.',
      'Bring a calm, chronological summary rather than raw scrolling threads.',
      'Ask what specific evidence formats (PDF exports, headers, URLs) are most helpful.',
    ],
    badge: 'LEGAL AID',
    tone: 'info',
    actionLabel: 'Open Know Your Rights',
    actionType: 'rights',
  },
  {
    id: 'hs_legal_prep',
    category: 'legal_aid',
    title: 'Preparing Documentation for Legal Review',
    subtitle: 'Turn raw events into a clear timeline',
    description:
      'Keeping objective, dated entries reduces stress and saves valuable time during consultations.',
    bullets: [
      'Use the Guided Record Builder to capture handles, URLs, dates, and actions taken.',
      'Keep original unedited files alongside your SafeTrace PDF summary.',
      'Note any offline incidents, calls, or witnesses connected to the same sender.',
    ],
    badge: 'TIMELINE',
    tone: 'primary',
    actionLabel: 'Open Guided Record Builder',
    actionType: 'builder',
  },

  // 4. Workplace or Campus Reporting
  {
    id: 'hs_workplace',
    category: 'workplace_campus',
    title: 'Workplace HR & Ombuds Channels',
    subtitle: 'Harassment over email, Slack, Teams, or work chats',
    description:
      'Document observable conduct professionally so internal teams can respond fairly and quickly.',
    bullets: [
      'Note channel name, date/time, sender, exact wording, and witnesses copied.',
      'Store a personal backup of key work records within applicable company policy.',
      'Track meetings, ticket numbers, and follow-up responses inside Incident Detail notes.',
    ],
    badge: 'WORKPLACE',
    tone: 'warning',
    actionLabel: 'Build Structured Record',
    actionType: 'builder',
  },
  {
    id: 'hs_campus',
    category: 'workplace_campus',
    title: 'Campus, School & Student Support',
    subtitle: 'Cyberbullying, group chat abuse, or impersonation on campus',
    description:
      'Schools, colleges, and universities typically offer counseling, anti-harassment committees, and student affairs desks.',
    bullets: [
      'Export a clean SafeTrace PDF summary to share calmly with a counselor or advisor.',
      'Ask about interim privacy or communication protections while a review proceeds.',
      'Lean on trusted classmates, mentors, or family members so you are not alone.',
    ],
    badge: 'CAMPUS',
    tone: 'info',
    actionLabel: 'Export PDF Summary',
    actionType: 'export',
  },

  // 5. Emotional Support
  {
    id: 'hs_emotional_circle',
    category: 'emotional_support',
    title: 'Lean on Your Trusted Safety Circle',
    subtitle: 'Reach out to friends, family, or mentors',
    description:
      'Online harassment can feel exhausting and isolating. Sharing even a brief check-in with one trusted person helps.',
    bullets: [
      'Ask a close contact to review or back up upsetting messages if re-reading feels heavy.',
      'Use quick call, SMS, or ping actions in your Safety Circle anytime.',
      'Set notification boundaries and step away from hostile threads regularly.',
    ],
    badge: 'PERSONAL CARE',
    tone: 'safe',
    actionLabel: 'Open Safety Circle',
    actionType: 'circle',
  },
  {
    id: 'hs_emotional_urgent',
    category: 'emotional_support',
    title: 'Immediate Help & Crisis Dispatch',
    subtitle: '24/7 support when you feel unsafe right now',
    description:
      'If online harassment creates acute distress or immediate physical danger, reach out to live emergency responders immediately.',
    bullets: [
      'Call 112 for urgent police, medical, or safety assistance anytime.',
      'Use SafeTrace Hold-to-SOS to alert your Safety Circle with your current location.',
      'Move to a well-lit, populated area or stay on the line with someone you trust.',
    ],
    badge: '24/7 URGENT',
    tone: 'danger',
    actionLabel: 'Call 112 Now',
    actionType: 'dial_112',
  },
];
