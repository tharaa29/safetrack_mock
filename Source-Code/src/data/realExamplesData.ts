import type { IncidentCategory } from '../types/safetrace';

export interface HarassmentScenario {
  id: string;
  title: string;
  platform: string;
  categoryLabel: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  icon:
    | 'chatbubbles-outline'
    | 'person-remove-outline'
    | 'eye-off-outline'
    | 'briefcase-outline'
    | 'game-controller-outline';
  tone: 'warning' | 'info' | 'danger' | 'primary' | 'safe';
  whatHappened: string;
  whyItMatters: string;
  whatToRecord: string[];
  sampleTitle: string;
  sampleDescription: string;
  reportCategory: IncidentCategory;
}

export const REAL_LIFE_SCENARIOS: HarassmentScenario[] = [
  {
    id: 'sc_repeated_dms',
    title: 'Repeated DMs After Blocking',
    platform: 'Instagram',
    categoryLabel: 'Unwanted Communication',
    severity: 'high',
    icon: 'chatbubbles-outline',
    tone: 'warning',
    whatHappened:
      'Maya politely declines to continue chatting with someone she met through a public hobby post and blocks the account. Over the next three evenings, two brand-new accounts send similar sarcastic messages asking why she blocked them and mentioning the coffee shop in her recent story.',
    whyItMatters:
      'One message might seem minor, but creating alternate accounts to bypass a block — and referencing a real-world spot — shows a deliberate, escalating pattern of unwanted contact.',
    whatToRecord: [
      'Original @handle and both alternate @handles with their profile URLs',
      'Full unedited screenshots showing message text, dates, times, and device clock',
      'Date and approximate time you originally stated a boundary or blocked them',
      'Any mention of offline locations or personal routines',
      'Instagram Support Request reference number after reporting',
    ],
    sampleTitle: 'Instagram — Alternate Accounts After Block',
    sampleDescription:
      'Platform: Instagram\nOriginal & Alternate Handles: @example_1, @example_2\nDate/Time Range: \nWhat Happened: After blocking the original sender on [date], two new accounts sent repeated DMs referencing my recent story location.\nEvidence Saved: Full unedited screenshots + profile URLs saved offline.\nAction Taken: Reported and restricted; awaiting platform review.',
    reportCategory: 'harassment',
  },
  {
    id: 'sc_impersonation',
    title: 'Fake Profile Messaging Contacts',
    platform: 'Facebook',
    categoryLabel: 'Impersonation',
    severity: 'high',
    icon: 'person-remove-outline',
    tone: 'info',
    whatHappened:
      'Rohan’s cousin texts him asking why he sent a new friend request and asked for an urgent money transfer. Rohan discovers a lookalike Facebook account using his exact profile picture, cover photo, and slightly misspelled last name.',
    whyItMatters:
      'Impersonation harms both your reputation and your contacts’ safety. Capturing the lookalike profile early is essential because scammers often delete or rename accounts quickly after being reported.',
    whatToRecord: [
      'Exact display name and direct permalink URL of the fake account',
      'Screenshots of the fake profile bio, copied photos, and visible posts',
      'Screenshots from contacts showing the exact messages or payment requests sent',
      'Time you submitted the Facebook impersonation report and confirmation screen',
      'Note of who was alerted so you know which contacts are safe',
    ],
    sampleTitle: 'Facebook — Impersonation Account Alert',
    sampleDescription:
      'Platform: Facebook\nFake Profile Name & URL: \nWhat Happened: Lookalike profile copied my name and profile photo and messaged contacts requesting money/details.\nContacts Affected: \nEvidence Saved: Profile screenshots + contact message screenshots.\nSupport Inbox Ticket ID: ',
    reportCategory: 'harassment',
  },
  {
    id: 'sc_doxxing_comment',
    title: 'Phone Number Posted Publicly',
    platform: 'Forum / Comments',
    categoryLabel: 'Doxxing',
    severity: 'critical',
    icon: 'eye-off-outline',
    tone: 'danger',
    whatHappened:
      'After disagreeing respectfully in a neighborhood discussion thread, Ananya receives several calls from unknown numbers. She checks the thread and sees another commenter posted her personal mobile number and workplace name without permission.',
    whyItMatters:
      'Publishing private contact details exposes someone to unwanted calls, intimidation, and potential offline risks. Fast URL preservation helps moderators verify the exposure and process privacy takedowns.',
    whatToRecord: [
      'Exact thread URL, comment permalink, and the commenter’s username',
      'Date and time the comment was discovered (and when it was posted, if shown)',
      'Call log screenshot showing timestamps and unknown numbers received',
      'Copy of the privacy/doxxing removal request you submitted and ticket ID',
      'Date and time the platform confirmed removal',
    ],
    sampleTitle: 'Public Thread — Private Phone Exposed',
    sampleDescription:
      'Platform & Exact URL: \nCommenter Username: \nInfo Exposed: Personal mobile number and workplace name\nDiscovery Date & Time: \nSubsequent Calls/Messages: \nTakedown Request Submitted: Yes / No (Ticket ID: )',
    reportCategory: 'unsafe_area',
  },
  {
    id: 'sc_workplace_group',
    title: 'Mocking Messages in Work Chat',
    platform: 'Email / Team Chat',
    categoryLabel: 'Cyberbullying',
    severity: 'medium',
    icon: 'briefcase-outline',
    tone: 'primary',
    whatHappened:
      'Over two weeks, a colleague repeatedly shares sarcastic memes about Dev’s accent inside a project chat channel and leaves dismissive comments on his shared draft documents, making team meetings increasingly uncomfortable.',
    whyItMatters:
      'Workplace or campus reviews rely on specific, factual timelines rather than general impressions. Recording exact dates, channels, and witnesses keeps your summary professional and clear.',
    whatToRecord: [
      'Channel or email thread name, sender name, and exact timestamps',
      'Objective quotes or brief factual descriptions of each remark or edited image',
      'Names of colleagues or supervisors who were members of the channel',
      'Any polite boundary message or feedback you previously sent',
      'Notes on how meetings or deadlines were impacted (keep brief and factual)',
    ],
    sampleTitle: 'Work Chat — Repeated Mocking Comments',
    sampleDescription:
      'Platform / Channel: \nSender Name: \nDate / Time: \nWitnesses Present: \nFactual Summary: \nPrevious Action Taken: ',
    reportCategory: 'harassment',
  },
  {
    id: 'sc_gaming_lobby',
    title: 'Voice Abuse & Lobby Threats',
    platform: 'Gaming Platform',
    categoryLabel: 'Online Harassment',
    severity: 'medium',
    icon: 'game-controller-outline',
    tone: 'safe',
    whatHappened:
      'During a ranked online match, a teammate repeatedly shouts insults over voice chat after a missed play and then sends two aggressive friend requests containing threats via the platform’s text inbox.',
    whyItMatters:
      'Platform moderation teams act fastest when they receive exact match times, User IDs, and saved text-chat messages alongside the in-game report.',
    whatToRecord: [
      'Exact gamertag, User ID / Player ID (not just editable nickname), and game title',
      'Match date, start time, server region, or lobby code',
      'Screenshots of the follow-up aggressive text messages or friend requests',
      'Short built-in clip of voice chat if your console/PC already captured it safely',
      'Confirmation number from the in-game or platform moderation report',
    ],
    sampleTitle: 'Gaming — Voice Abuse & Threatening Inbox',
    sampleDescription:
      'Game / Platform: \nPlayer Handle & User ID: \nLobby / Match Time: \nEvidence Saved: Text screenshots / clip saved\nModeration Report Ticket ID: ',
    reportCategory: 'harassment',
  },
];
