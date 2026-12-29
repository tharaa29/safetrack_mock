import type { IncidentCategory } from '../types/safetrace';

export interface AwarenessModule {
  id: string;
  title: string;
  shortTitle: string;
  readTime: string;
  icon:
    | 'warning-outline'
    | 'chatbubbles-outline'
    | 'person-remove-outline'
    | 'eye-off-outline'
    | 'repeat-outline';
  tone: 'danger' | 'warning' | 'info' | 'primary' | 'safe';
  summary: string;
  signs: string[];
  impact: string;
  steps: string[];
  example: string;
  reportCategory: IncidentCategory;
}

export const AWARENESS_MODULES: AwarenessModule[] = [
  {
    id: 'aw_harassment',
    title: 'Online Harassment',
    shortTitle: 'Harassment',
    readTime: '3 min read',
    icon: 'warning-outline',
    tone: 'danger',
    summary:
      'Online harassment is repeated, targeted, or severe digital behavior intended to intimidate, humiliate, threaten, or silence someone across apps, emails, comments, or platforms.',
    signs: [
      'Repeated hostile comments, slurs, or degrading messages after you ask someone to stop.',
      'Threats to harm you, damage your reputation, or interfere with work or studies.',
      'Coordinated piling on across multiple accounts or platforms.',
    ],
    impact:
      'Logging dates, platforms, and exact phrasing protects you from having to rely on memory later.',
    steps: [
      'Avoid debating the harasser; disengage to keep records clean and protect your energy.',
      'Capture timestamps, handles, and context in SafeTrace before muting or blocking.',
      'Adjust message and comment filters to limit sudden surges of notifications.',
      'Share a formatted summary with a trusted contact, HR, or official support when ready.',
    ],
    example:
      'After declining a request online, a stranger begins sending intimidating messages every evening across two different social platforms.',
    reportCategory: 'harassment',
  },
  {
    id: 'aw_cyberbullying',
    title: 'Cyberbullying',
    shortTitle: 'Cyberbullying',
    readTime: '2 min read',
    icon: 'chatbubbles-outline',
    tone: 'warning',
    summary:
      'Cyberbullying uses digital spaces to mock, exclude, spread rumors, or embarrass someone — often repeatedly in group chats, school/campus networks, or public comment sections.',
    signs: [
      'Public shaming, mean memes, edited photos, or sarcastic pile-ons aimed at one person.',
      'Spreading false rumors or intentionally excluding someone from group channels.',
      'Creating polls, anonymous posts, or threads designed to humiliate.',
    ],
    impact:
      'Recognizing patterns early helps you show moderators, educators, or HR the full timeline.',
    steps: [
      'Keep calm, factual notes describing each post, platform, and date.',
      'Mute noisy group chats so you can review only what you need for documentation.',
      'Report bullying content under platform community standards using saved details.',
      'Talk to a trusted friend, mentor, or counselor — bullying is never your fault.',
    ],
    example:
      'Classmates crop a candid photo from a study event and repeatedly share mocking captions inside a large group chat.',
    reportCategory: 'harassment',
  },
  {
    id: 'aw_impersonation',
    title: 'Impersonation',
    shortTitle: 'Impersonation',
    readTime: '2 min read',
    icon: 'person-remove-outline',
    tone: 'info',
    summary:
      'Impersonation happens when someone creates a fake profile, email, or account using your name, photos, or identity to mislead others, damage trust, or gather private information.',
    signs: [
      'Friends report receiving unexpected requests or messages from a lookalike account.',
      'A profile copies your bio, profile picture, or slight variations of your username.',
      'Someone posts opinions, offers, or financial requests pretending to be you.',
    ],
    impact:
      'Saving the fake handle and URL before deletion makes takedown appeals much smoother.',
    steps: [
      'Record the fake account handle, direct URL, bio text, and copied images.',
      'Submit an impersonation report on the platform and save the ticket reference number.',
      'Alert close contacts briefly so they know not to reply or send money/info.',
      'Keep original profile ownership verified with two-factor authentication.',
    ],
    example:
      'A lookalike account adds an extra underscore to your handle, copies your photo, and messages your colleagues asking for personal contact details.',
    reportCategory: 'harassment',
  },
  {
    id: 'aw_doxxing',
    title: 'Doxxing',
    shortTitle: 'Doxxing',
    readTime: '3 min read',
    icon: 'eye-off-outline',
    tone: 'primary',
    summary:
      'Doxxing is publishing someone’s private or identifying information online — such as a home address, phone number, workplace, or ID details — without consent, often to intimidate or put them at risk.',
    signs: [
      'Your personal phone number, address, or family details appear in public threads.',
      'Strangers reference private facts you never shared publicly on that platform.',
      'Someone threatens to "expose" private photos, records, or location details.',
    ],
    impact:
      'Rapid URL and timestamp logging speeds up platform privacy removals and safety planning.',
    steps: [
      'Document the exact post URL, username, and discovery time immediately.',
      'File a privacy / personal-information removal request directly with the platform.',
      'Tighten account visibility, phone-lookup settings, and password security.',
      'Contact emergency services (112) or trusted support immediately if physical threats appear.',
    ],
    example:
      'During an online disagreement, another user posts a screenshot showing your personal mobile number and workplace location in a public comment thread.',
    reportCategory: 'unsafe_area',
  },
  {
    id: 'aw_unwanted_comm',
    title: 'Unwanted Online Communication',
    shortTitle: 'Unwanted Contact',
    readTime: '2 min read',
    icon: 'repeat-outline',
    tone: 'safe',
    summary:
      'Unwanted online communication includes persistent DMs, spam calls, unsolicited explicit messages, or repeated contact attempts sent even after you clearly ignored them or said no.',
    signs: [
      'New accounts created specifically to message you after being blocked.',
      'Flooding your inbox, email, or SMS with repeated late-night messages.',
      'Ignoring clear boundaries like "Please do not message me again."',
    ],
    impact:
      'Recording each attempt proves persistence if you later escalate to platform or legal channels.',
    steps: [
      'State a single calm boundary if safe — or skip straight to muting/restricting.',
      'Log alternate handles, phone numbers, and message frequency in SafeTrace.',
      'Enable message-request filtering so unknown senders cannot interrupt your notifications.',
      'Reach out to your Safety Circle whenever unwanted contact starts feeling overwhelming.',
    ],
    example:
      'After blocking one sender, you receive ten similar messages over two days from freshly created accounts using matching phrases.',
    reportCategory: 'harassment',
  },
];

export const MYTHS_VS_FACTS = [
  {
    myth: '“If I ignore it completely, I don’t need to write anything down.”',
    fact: 'Quietly saving dates and summaries takes a minute and protects you if the behavior escalates later.',
  },
  {
    myth: '“Online harassment doesn’t count unless it happens in person.”',
    fact: 'Digital threats, impersonation, and doxxing cause real stress and safety risks — and are recognized by platforms, workplaces, and reporting portals.',
  },
  {
    myth: '“I should handle everything alone so I don’t bother anyone.”',
    fact: 'Sharing even a brief check-in with one trusted person makes navigating harassment calmer and safer.',
  },
];
