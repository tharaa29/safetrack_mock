import { FEATURED_TOPICS } from './featuredTopics';
import type { IncidentCategory } from '../types/safetrace';

export type SearchItemType = 'topic' | 'guide' | 'example' | 'resource';

export interface SearchCatalogItem {
  id: string;
  type: SearchItemType;
  title: string;
  subtitle: string;
  summary: string;
  tags: string[];
  tone: 'primary' | 'info' | 'safe' | 'warning' | 'danger';
  icon:
    | 'chatbubbles-outline'
    | 'time-outline'
    | 'lock-closed-outline'
    | 'people-outline'
    | 'checkbox-outline'
    | 'shield-outline'
    | 'person-remove-outline'
    | 'eye-off-outline'
    | 'repeat-outline'
    | 'warning-outline'
    | 'megaphone-outline'
    | 'document-text-outline'
    | 'call-outline'
    | 'globe-outline'
    | 'heart-outline'
    | 'briefcase-outline';
  badgeLabel: string;
  details: string[];
  actionLabel: string;
  actionTarget:
    | { kind: 'report'; presetTitle?: string; presetDescription?: string; presetCategory?: IncidentCategory }
    | { kind: 'settings' }
    | { kind: 'circle' }
    | { kind: 'activity' }
    | { kind: 'dial'; number: string };
}

export const POPULAR_SEARCHES = [
  'Doxxing',
  'Impersonation',
  'Screenshots',
  'Threats',
  'Cyberstalking',
  'Template',
  'Helpline',
  'Privacy',
];

const TOPIC_ITEMS: SearchCatalogItem[] = [
  {
    id: 'topic_cyberstalking',
    type: 'topic',
    title: 'Cyberstalking & Repeated Contact',
    subtitle: 'Recognizing persistent unwanted monitoring or messaging',
    summary:
      'Repeated messages across multiple accounts, constant monitoring, or showing up after being blocked can form a clear pattern worth logging chronologically.',
    tags: ['cyberstalking', 'repeated', 'contact', 'blocking', 'messages', 'pattern'],
    tone: 'warning',
    icon: 'repeat-outline',
    badgeLabel: 'TOPIC',
    details: [
      'Log every new account or alternate phone number used to bypass a block.',
      'Include exact dates, times, and any referenced locations or schedules.',
      'Avoid replying repeatedly so the record remains clear and non-escalatory.',
      'Keep a trusted friend informed if contact escalates offline.',
    ],
    actionLabel: 'Document Event',
    actionTarget: { kind: 'report', presetCategory: 'harassment' },
  },
  {
    id: 'topic_doxxing',
    type: 'topic',
    title: 'Doxxing & Private Info Exposure',
    subtitle: 'When personal addresses, phone numbers, or IDs are shared',
    summary:
      'Sharing private contact details or workplace info online without consent creates real safety risks. Quick documentation and takedown requests matter.',
    tags: ['doxxing', 'privacy', 'address', 'phone', 'leak', 'exposure', 'personal info'],
    tone: 'danger',
    icon: 'eye-off-outline',
    badgeLabel: 'TOPIC',
    details: [
      'Record the exact URL, post ID, username, and timestamp before requesting removal.',
      'Submit a platform privacy/doxxing removal report referencing the saved details.',
      'Review privacy settings on email, banking, and social accounts right away.',
      'Consider alerting your Safety Circle or local cybercrime desk if threats accompany the post.',
    ],
    actionLabel: 'Log Doxxing Incident',
    actionTarget: { kind: 'report', presetCategory: 'unsafe_area' },
  },
  {
    id: 'topic_impersonation',
    type: 'topic',
    title: 'Impersonation & Fake Accounts',
    subtitle: 'Profiles posing as you to message contacts or harm reputation',
    summary:
      'Fake accounts copying your name, photos, or handle can confuse friends and spread misinformation. Keep proof before the profile gets deleted.',
    tags: ['impersonation', 'fake account', 'catfish', 'profile', 'identity', 'clone'],
    tone: 'info',
    icon: 'person-remove-outline',
    badgeLabel: 'TOPIC',
    details: [
      'Document the fake handle, profile link, bio text, and copied images.',
      'Ask trusted friends to save details of any messages sent by the impersonator.',
      'Report the account under impersonation guidelines using your documented timeline.',
      'Post a brief calm note to close contacts if the account is actively messaging others.',
    ],
    actionLabel: 'Log Fake Account',
    actionTarget: { kind: 'report', presetCategory: 'harassment' },
  },
  {
    id: 'topic_threats',
    type: 'topic',
    title: 'Direct Threats & Coercion',
    subtitle: 'Handling intimidating messages or extortion attempts',
    summary:
      'Messages threatening physical harm, reputation damage, or blackmail should be documented thoroughly and taken seriously.',
    tags: ['threats', 'intimidation', 'blackmail', 'extortion', 'dm', 'urgent', 'safety'],
    tone: 'danger',
    icon: 'warning-outline',
    badgeLabel: 'TOPIC',
    details: [
      'Preserve the full conversation thread without editing or cropping timestamps.',
      'Do not send money or comply with coercive demands — seek trusted support promptly.',
      'Keep your emergency Safety Circle contacts updated and SOS countdown ready.',
      'Share the formatted incident summary with appropriate legal or law enforcement support.',
    ],
    actionLabel: 'Log Threat Record',
    actionTarget: { kind: 'report', presetCategory: 'harassment' },
  },
  {
    id: 'topic_brigading',
    type: 'topic',
    title: 'Targeted Comments & Brigading',
    subtitle: 'Coordinated waves of abusive comments or mentions',
    summary:
      'When multiple accounts flood replies or mentions at once, grouping incidents under a single dated log keeps your mind clear.',
    tags: ['comments', 'mentions', 'brigading', 'cyberbullying', 'social media', 'dogpile'],
    tone: 'warning',
    icon: 'megaphone-outline',
    badgeLabel: 'TOPIC',
    details: [
      'Record peak time window, participating handles, and the triggering post link.',
      'Use comment limits, keyword filters, or temporary account locking to reduce noise.',
      'Log representative high-severity examples rather than forcing yourself to read every reply.',
      'Take breaks from notifications and lean on a friend to help monitor if needed.',
    ],
    actionLabel: 'Log Comment Wave',
    actionTarget: { kind: 'report', presetCategory: 'harassment' },
  },
  {
    id: 'topic_workplace',
    type: 'topic',
    title: 'Workplace or Campus Harassment',
    subtitle: 'Documenting online conduct across email, Slack, or chat groups',
    summary:
      'Keeping calm, objective notes of dates, attendees, and exact messages makes HR, ombuds, or faculty reviews far easier to navigate.',
    tags: ['workplace', 'campus', 'hr', 'email', 'slack', 'teams', 'professional'],
    tone: 'primary',
    icon: 'briefcase-outline',
    badgeLabel: 'TOPIC',
    details: [
      'Note channel name, message timestamp, sender, and anyone else copied or present.',
      'Stick to observable facts: what was written, where it appeared, and prior boundaries set.',
      'Forward or store work-related evidence in a personal safe location within policy.',
      'Track follow-up responses and resolution steps inside the same Incident Detail notes.',
    ],
    actionLabel: 'Log Workplace Event',
    actionTarget: { kind: 'report', presetCategory: 'harassment' },
  },
];

const GUIDE_ITEMS: SearchCatalogItem[] = [
  ...FEATURED_TOPICS.map((topic) => ({
    id: topic.id,
    type: 'guide' as const,
    title: topic.title,
    subtitle: topic.subtitle,
    summary: topic.summary,
    tags: ['guide', 'checklist', 'documentation', topic.title.toLowerCase()],
    tone: topic.tone,
    icon: topic.icon,
    badgeLabel: topic.readTime.toUpperCase(),
    details: topic.tips,
    actionLabel: topic.actionLabel,
    actionTarget:
      topic.actionTarget === 'ReportIncident'
        ? { kind: 'report' as const }
        : topic.actionTarget === 'Settings'
          ? { kind: 'settings' as const }
          : topic.actionTarget === 'CircleTab'
            ? { kind: 'circle' as const }
            : { kind: 'activity' as const },
  })),
  {
    id: 'guide_screenshots',
    type: 'guide',
    title: 'Evidence Capture Checklist',
    subtitle: 'What makes a record clear and reliable',
    summary:
      'Consistent, unedited records help reviewers understand events quickly without guesswork.',
    tags: ['screenshots', 'evidence', 'proof', 'timestamps', 'checklist', 'guide'],
    tone: 'primary',
    icon: 'checkbox-outline',
    badgeLabel: '3 MIN GUIDE',
    details: [
      'Include usernames, profile URLs, and platform names in each note.',
      'Avoid cropping out timestamps or surrounding conversation context.',
      'Log the practical impact briefly if relevant to workplace or legal reports.',
      'Keep backup copies in a safe folder outside social media apps.',
    ],
    actionLabel: 'Log an Incident',
    actionTarget: { kind: 'report' },
  },
  {
    id: 'guide_digital_hygiene',
    type: 'guide',
    title: 'Account Privacy Tune-Up',
    subtitle: 'Reduce unwanted contact calmly',
    summary:
      'Small privacy adjustments create breathing room while keeping your documentation intact.',
    tags: ['privacy', 'security', '2fa', 'settings', 'block', 'mute', 'account'],
    tone: 'safe',
    icon: 'shield-outline',
    badgeLabel: '3 MIN GUIDE',
    details: [
      'Enable two-factor authentication on email and social accounts.',
      'Limit who can send direct messages or tag you on active platforms.',
      'Review location-sharing permissions on photos and public posts.',
      'Mute rather than delete threads if you still need to document messages.',
    ],
    actionLabel: 'Review Privacy Settings',
    actionTarget: { kind: 'settings' },
  },
];

const EXAMPLE_ITEMS: SearchCatalogItem[] = [
  {
    id: 'ex_dm_log',
    type: 'example',
    title: 'Example: Unwanted DM Log Entry',
    subtitle: 'Objective wording template for threatening direct messages',
    summary:
      'Use clear, factual language when documenting direct messages so any reader understands what happened immediately.',
    tags: ['example', 'template', 'dm', 'direct message', 'threats', 'log', 'sample'],
    tone: 'primary',
    icon: 'document-text-outline',
    badgeLabel: 'EXAMPLE',
    details: [
      'Headline: "Repeated Unwanted DMs on Instagram (@handle)"',
      'Description: "Received 4 direct messages between 9:10 PM and 9:35 PM after stating no further contact on Dec 28. Account sent intimidating language referencing my workplace."',
      'Follow-up tip: Note whether screenshots were saved and whether the account was muted or blocked.',
    ],
    actionLabel: 'Use This Template',
    actionTarget: {
      kind: 'report',
      presetTitle: 'Repeated Unwanted DMs',
      presetDescription:
        'Platform & Handle: \nDate / Time Range: \nSummary of Messages: \nAction Taken (Muted / Blocked / Reported): ',
      presetCategory: 'harassment',
    },
  },
  {
    id: 'ex_impersonation_log',
    type: 'example',
    title: 'Example: Fake Profile Report Note',
    subtitle: 'Structured record for impersonation accounts',
    summary:
      'Capture the key identifiers reviewers look for when verifying and removing impersonation accounts.',
    tags: ['example', 'template', 'impersonation', 'fake account', 'profile', 'sample'],
    tone: 'info',
    icon: 'document-text-outline',
    badgeLabel: 'EXAMPLE',
    details: [
      'Headline: "Impersonation Account Using My Name & Photo"',
      'Description: "Fake profile (@lookalike) created with my profile photo copied from my public bio. Sent friend requests and messages to 3 contacts."',
      'Follow-up tip: Attach link/ticket ID from the platform report in Follow-Up Notes.',
    ],
    actionLabel: 'Use This Template',
    actionTarget: {
      kind: 'report',
      presetTitle: 'Impersonation Account Report',
      presetDescription:
        'Platform: \nFake Handle / URL: \nWhat Was Copied (Name / Photo / Bio): \nContacts Affected & Report Ticket ID: ',
      presetCategory: 'harassment',
    },
  },
  {
    id: 'ex_doxxing_log',
    type: 'example',
    title: 'Example: Privacy Exposure Entry',
    subtitle: 'Template for logging shared personal information',
    summary:
      'Recording exact URLs and exposure scope helps speed up removal requests.',
    tags: ['example', 'template', 'doxxing', 'privacy', 'phone', 'address', 'sample'],
    tone: 'warning',
    icon: 'document-text-outline',
    badgeLabel: 'EXAMPLE',
    details: [
      'Headline: "Personal Phone Number Posted Without Consent"',
      'Description: "Comment thread on public forum included my personal mobile number without permission. Saved full-page timestamped capture before submitting takedown request."',
      'Follow-up tip: Track when the platform confirms removal and update status to Resolved.',
    ],
    actionLabel: 'Use This Template',
    actionTarget: {
      kind: 'report',
      presetTitle: 'Private Info Exposed Online',
      presetDescription:
        'Platform / URL: \nInformation Exposed: \nDate & Time Discovered: \nTakedown Request Submitted: ',
      presetCategory: 'unsafe_area',
    },
  },
];

const RESOURCE_ITEMS: SearchCatalogItem[] = [
  {
    id: 'res_emergency',
    type: 'resource',
    title: 'National Emergency Helpline (112)',
    subtitle: 'Immediate assistance for urgent physical safety threats',
    summary:
      'If online harassment crosses into an immediate real-world threat, contact emergency services right away.',
    tags: ['resource', 'helpline', 'emergency', '112', 'police', 'urgent', 'call'],
    tone: 'danger',
    icon: 'call-outline',
    badgeLabel: 'RESOURCE',
    details: [
      'Available 24/7 for police, medical, or immediate safety dispatch.',
      'Have your current location landmark ready (visible on the Discover screen).',
      'Use SafeTrace Hold-to-SOS to queue alerts for your trusted Safety Circle simultaneously.',
    ],
    actionLabel: 'Call 112 Now',
    actionTarget: { kind: 'dial', number: '112' },
  },
  {
    id: 'res_cyber_portal',
    type: 'resource',
    title: 'Cyber Crime Reporting Guide',
    subtitle: 'Preparing your SafeTrace summary for official portals',
    summary:
      'Cybercrime reporting portals ask for clear dates, platform handles, URLs, and concise event summaries — all stored cleanly in your Activity tab.',
    tags: ['resource', 'cyber crime', 'police', 'report', 'portal', 'legal', 'helpline'],
    tone: 'info',
    icon: 'globe-outline',
    badgeLabel: 'RESOURCE',
    details: [
      'Export a formatted summary using the Share icon on any SafeTrace incident report.',
      'Gather account URLs, exact timestamps, and transaction/ticket IDs if relevant.',
      'Record your official complaint reference number in Follow-Up Notes.',
    ],
    actionLabel: 'Open Activity Log',
    actionTarget: { kind: 'activity' },
  },
  {
    id: 'res_support_circle',
    type: 'resource',
    title: 'Emotional Support & Trusted Circle',
    subtitle: 'You do not have to navigate harassment alone',
    summary:
      'Staying grounded matters just as much as documentation. Keep one or two dependable friends or family members in your Safety Circle.',
    tags: ['resource', 'support', 'counseling', 'friends', 'family', 'mental health', 'circle'],
    tone: 'safe',
    icon: 'heart-outline',
    badgeLabel: 'RESOURCE',
    details: [
      'Share brief check-in messages directly from the Safety Circle screen.',
      'Ask a trusted contact to help review or save sensitive evidence if reading it feels overwhelming.',
      'Use SafeTrace Private mode for personal notes you are not ready to share.',
    ],
    actionLabel: 'Open Safety Circle',
    actionTarget: { kind: 'circle' },
  },
  {
    id: 'res_platform_tools',
    type: 'resource',
    title: 'In-App Platform Safety Tools',
    subtitle: 'Mute, restrict, block, and report workflows',
    summary:
      'Most social platforms provide layered controls so you can limit contact before or after documenting evidence.',
    tags: ['resource', 'block', 'mute', 'restrict', 'report', 'social media', 'tools'],
    tone: 'primary',
    icon: 'shield-outline',
    badgeLabel: 'RESOURCE',
    details: [
      'Save key context first — blocking immediately may hide past messages on some apps.',
      'Use Restrict or Mute if you want quiet protection while preserving visibility of messages.',
      'Log the date you reported an account so you can follow up if behavior persists.',
    ],
    actionLabel: 'Review Privacy Settings',
    actionTarget: { kind: 'settings' },
  },
];

export const SEARCH_CATALOG: SearchCatalogItem[] = [
  ...TOPIC_ITEMS,
  ...GUIDE_ITEMS,
  ...EXAMPLE_ITEMS,
  ...RESOURCE_ITEMS,
];
