export interface DigitalRightItem {
  id: string;
  title: string;
  summary: string;
  example: string;
  icon:
    | 'lock-closed-outline'
    | 'shield-checkmark-outline'
    | 'person-outline'
    | 'ban-outline'
    | 'document-text-outline';
  tone: 'primary' | 'safe' | 'info' | 'warning';
}

export interface ReportingOption {
  id: string;
  title: string;
  bestFor: string;
  whatToPrepare: string[];
  icon: 'flag-outline' | 'briefcase-outline' | 'globe-outline' | 'call-outline';
  tone: 'warning' | 'info' | 'primary' | 'danger';
  actionLabel?: string;
  actionType?: 'activity' | 'report' | 'dial_112' | 'dial_100';
}

export interface SupportResource {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  icon: 'call-outline' | 'people-outline' | 'heart-outline' | 'scale-outline';
  tone: 'danger' | 'safe' | 'primary' | 'info';
  actionLabel: string;
  actionType: 'dial_112' | 'dial_1930' | 'circle' | 'report' | 'activity';
}

export const BASIC_DIGITAL_RIGHTS: DigitalRightItem[] = [
  {
    id: 'right_privacy',
    title: 'Right to Privacy',
    summary:
      'Your personal phone number, home address, ID details, and private photos should not be shared online without your permission.',
    example:
      'If someone posts your private contact details (doxxing), you can request removal from the platform and document the link.',
    icon: 'lock-closed-outline',
    tone: 'primary',
  },
  {
    id: 'right_safety',
    title: 'Right to Feel Safe Online',
    summary:
      'You have the right to use apps, email, and social networks free from intimidation, coercion, extortion, or threats of harm.',
    example:
      'Direct threats or persistent harassment violate most platform rules and may also violate local laws.',
    icon: 'shield-checkmark-outline',
    tone: 'safe',
  },
  {
    id: 'right_identity',
    title: 'Right to Your Own Identity',
    summary:
      'Nobody is allowed to pretend to be you using your name, photos, or personal bio to mislead friends or damage your reputation.',
    example:
      'Platforms offer dedicated impersonation takedown forms once you report the fake profile handle.',
    icon: 'person-outline',
    tone: 'info',
  },
  {
    id: 'right_boundaries',
    title: 'Right to Set Boundaries',
    summary:
      'Saying "no" or blocking someone is completely valid. You do not owe repeated explanations to unwanted contacts.',
    example:
      'Creating new accounts to bypass a block can establish a documented pattern of unwanted communication.',
    icon: 'ban-outline',
    tone: 'warning',
  },
  {
    id: 'right_document',
    title: 'Right to Keep Records & Seek Help',
    summary:
      'You are allowed to calmly save dates, messages, and incident summaries for your own safety, workplace reviews, or official reports.',
    example:
      'Keeping an offline timeline in SafeTrace lets you share verified facts only when you feel ready.',
    icon: 'document-text-outline',
    tone: 'primary',
  },
];

export const REPORTING_OPTIONS: ReportingOption[] = [
  {
    id: 'opt_platform',
    title: 'In-App Platform Reporting',
    bestFor: 'Abusive comments, fake profiles, spam, or privacy leaks on social apps',
    whatToPrepare: [
      'Direct link (URL) or username handle of the account or post',
      'Date, time, and brief factual summary of what occurred',
      'Clear evidence captured before blocking (if safe)',
    ],
    icon: 'flag-outline',
    tone: 'warning',
    actionLabel: 'Log Evidence First',
    actionType: 'report',
  },
  {
    id: 'opt_workplace',
    title: 'Workplace, School, or Campus Channels',
    bestFor: 'Harassment over work email, group chats, Slack/Teams, or student portals',
    whatToPrepare: [
      'Channel name, sender details, and witnesses copied on the thread',
      'Chronological summary exported from your SafeTrace Activity tab',
      'Any prior boundaries or requests made to stop contact',
    ],
    icon: 'briefcase-outline',
    tone: 'info',
    actionLabel: 'Open Activity Summaries',
    actionType: 'activity',
  },
  {
    id: 'opt_cyber',
    title: 'Official Cyber Crime Reporting',
    bestFor: 'Threats, impersonation fraud, doxxing, extortion, or severe repeat stalking',
    whatToPrepare: [
      'Account URLs, phone numbers, email headers, or transaction IDs',
      'Formatted timeline with dates and severity levels',
      'Save your official complaint ticket ID in Follow-Up Notes',
    ],
    icon: 'globe-outline',
    tone: 'primary',
    actionLabel: 'Review Saved Reports',
    actionType: 'activity',
  },
  {
    id: 'opt_emergency',
    title: 'Immediate Emergency Services',
    bestFor: 'Any situation with an urgent physical safety threat or active danger',
    whatToPrepare: [
      'Your current location landmark (displayed on Discover)',
      'Nature of the threat and whether someone is nearby',
      'Trigger SafeTrace SOS to queue alerts for your trusted circle',
    ],
    icon: 'call-outline',
    tone: 'danger',
    actionLabel: 'Call 112 Now',
    actionType: 'dial_112',
  },
];

export const SUPPORT_RESOURCES: SupportResource[] = [
  {
    id: 'sup_112',
    title: 'National Emergency Helpline (112)',
    subtitle: '24/7 Police, Medical & Urgent Safety Response',
    description:
      'Use anytime online harassment crosses into immediate real-world danger or urgent distress.',
    badge: 'URGENT · 24/7',
    icon: 'call-outline',
    tone: 'danger',
    actionLabel: 'Call 112',
    actionType: 'dial_112',
  },
  {
    id: 'sup_cyber',
    title: 'Cyber Crime Helpline (1930)',
    subtitle: 'Cyber Financial Fraud & Reporting Assistance',
    description:
      'Guidance for reporting online impersonation scams, fraud, or urgent cybercrime incidents.',
    badge: 'CYBER SUPPORT',
    icon: 'scale-outline',
    tone: 'info',
    actionLabel: 'Call 1930',
    actionType: 'dial_1930',
  },
  {
    id: 'sup_circle',
    title: 'Your Trusted Safety Circle',
    subtitle: 'Friends, family, or mentors you choose',
    description:
      'Share quick check-ins, ask someone to review upsetting threads for you, or call in one tap.',
    badge: 'PERSONAL SUPPORT',
    icon: 'people-outline',
    tone: 'safe',
    actionLabel: 'Open Safety Circle',
    actionType: 'circle',
  },
  {
    id: 'sup_selfcare',
    title: 'Calm Documentation & Support',
    subtitle: 'Take breaks and record at your own pace',
    description:
      'You do not have to respond immediately. Logging a short, private note helps free your mind while preserving important facts.',
    badge: 'WELLBEING',
    icon: 'heart-outline',
    tone: 'primary',
    actionLabel: 'Add Private Note',
    actionType: 'report',
  },
];
