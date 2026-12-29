import type { IncidentCategory } from '../types/safetrace';

export interface PlatformGuide {
  id: string;
  name: string;
  tagline: string;
  icon:
    | 'logo-instagram'
    | 'logo-facebook'
    | 'logo-whatsapp'
    | 'mail-outline'
    | 'game-controller-outline'
    | 'globe-outline';
  tone: 'danger' | 'info' | 'safe' | 'primary' | 'warning';
  readTime: string;
  saveEvidence: string[];
  reportSteps: string[];
  privacyControls: string[];
  reportCategory: IncidentCategory;
  templateDescription: string;
}

export const PLATFORM_GUIDES: PlatformGuide[] = [
  {
    id: 'plat_instagram',
    name: 'Instagram',
    tagline: 'DMs, comments, stories, and impersonation accounts',
    icon: 'logo-instagram',
    tone: 'danger',
    readTime: '2 min guide',
    saveEvidence: [
      'Screenshot the full DM thread or comment showing the @handle, date, and device clock.',
      'Open the sender’s profile and tap Copy Profile URL (⋯ → Copy profile URL).',
      'Save story reply context or mention tags before they expire after 24 hours.',
    ],
    reportSteps: [
      'On a message, comment, or post: press and hold (or tap ⋯) → Report → choose the reason.',
      'For fake accounts: open the profile → ⋯ → Report → Something about this account → Pretending to be someone else.',
      'Save the confirmation screen or Support Requests reference under Settings → Help → Support Requests.',
    ],
    privacyControls: [
      'Use Restrict to quietly move comments for review and hide your online status without tipping off the sender.',
      'Turn on Hidden Words to automatically filter abusive keywords from comments and message requests.',
      'Limit who can tag, mention, or send message requests under Privacy settings.',
    ],
    reportCategory: 'harassment',
    templateDescription:
      'Platform: Instagram\nHandle & Profile URL: @\nContent Type (DM / Comment / Story / Fake Profile): \nDate & Time: \nSaved Screenshots Before Blocking: Yes / No\nNotes / Support Request ID: ',
  },
  {
    id: 'plat_facebook',
    name: 'Facebook',
    tagline: 'Posts, Messenger chats, groups, and tagged photos',
    icon: 'logo-facebook',
    tone: 'info',
    readTime: '2 min guide',
    saveEvidence: [
      'Copy the direct permalink for posts or comments (tap timestamp or ⋯ → Copy link).',
      'Capture Messenger threads showing full message history and profile names.',
      'Note the exact group name, admins, and post date for harassment inside Facebook Groups.',
    ],
    reportSteps: [
      'Tap ⋯ on the post, comment, or profile → Find support or report → select Harassment or Fake account.',
      'Inside Messenger: open the chat → tap the contact name → Report → follow the on-screen categories.',
      'Track updates inside Menu → Help & Support → Support Inbox and note any case status in SafeTrace.',
    ],
    privacyControls: [
      'Enable Profile Locking (where available) or set past/future posts to Friends only.',
      'Turn on Timeline & Tagging review so nothing appears on your profile without approval.',
      'Use Limit/Ignore in Messenger to silence persistent senders while preserving message records.',
    ],
    reportCategory: 'harassment',
    templateDescription:
      'Platform: Facebook / Messenger\nProfile / Post / Group URL: \nAccount Name: \nDate & Time: \nAction Taken (Muted / Reported / Blocked): \nSupport Inbox Status: ',
  },
  {
    id: 'plat_whatsapp',
    name: 'WhatsApp',
    tagline: 'Direct chats, unknown numbers, calls, and group abuse',
    icon: 'logo-whatsapp',
    tone: 'safe',
    readTime: '2 min guide',
    saveEvidence: [
      'Screenshot the sender’s contact info screen showing the full phone number with country code.',
      'Capture chat bubbles showing dates and call logs for repeated missed/spam calls.',
      'Use Chat → ⋯ → More → Export chat (Without media or With media) to keep a dated text backup.',
    ],
    reportSteps: [
      'Open the chat → tap the contact or number → scroll down → Report contact (keep "Block contact" checked if ready).',
      'To report a specific message: press and hold the message → Report.',
      'For abusive group chats: open group info → Exit group and Report group.',
    ],
    privacyControls: [
      'Turn on Silence Unknown Callers under Settings → Privacy → Calls.',
      'Set Last Seen, Profile Photo, About, and Groups ("Who can add me") to My Contacts.',
      'Enable Two-Step Verification with a private PIN under Settings → Account.',
    ],
    reportCategory: 'harassment',
    templateDescription:
      'Platform: WhatsApp\nPhone Number (with country code): \nChat / Group Name: \nDate, Time & Call Count: \nExported Chat Backup Saved: Yes / No\nSummary: ',
  },
  {
    id: 'plat_email',
    name: 'Email',
    tagline: 'Threatening threads, spoofing, spam floods, and headers',
    icon: 'mail-outline',
    tone: 'primary',
    readTime: '3 min guide',
    saveEvidence: [
      'Do not delete the email — move it to a dedicated folder labeled "Evidence" or "SafeTrace".',
      'Save full email headers (Gmail: ⋯ → Show original; Outlook: View → Message details) to preserve sender IPs and routing.',
      'Download or print the email thread as a PDF so attachments, timestamps, and recipients stay intact.',
    ],
    reportSteps: [
      'Use Report Spam or Report Phishing inside your email provider for spoofing, scams, or impersonation.',
      'For workplace or campus email: forward the preserved PDF or original .eml file to HR, IT Security, or campus conduct teams.',
      'If threats involve extortion or real-world harm, keep the original intact for official cybercrime reporting.',
    ],
    privacyControls: [
      'Create an inbox filter/rule to route messages from the sender out of your primary view while keeping copies saved.',
      'Enable two-factor authentication and check recent sign-in activity on your email account.',
      'Avoid clicking unfamiliar links or opening unexpected attachments inside hostile messages.',
    ],
    reportCategory: 'harassment',
    templateDescription:
      'Platform: Email (Gmail / Outlook / Other)\nSender Address & Display Name: \nSubject Line: \nDate / Time / Time Zone: \nFull Headers / PDF Saved: Yes / No\nSummary: ',
  },
  {
    id: 'plat_gaming',
    name: 'Gaming Platforms',
    tagline: 'Voice chat, lobbies, Discord servers, Steam, PlayStation & Xbox',
    icon: 'game-controller-outline',
    tone: 'warning',
    readTime: '2 min guide',
    saveEvidence: [
      'Record the player’s exact gamertag/User ID, server or lobby name, game title, and match timestamp.',
      'Save text-chat screenshots or short built-in console/PC clips if voice harassment occurred.',
      'On Discord or community servers: enable Developer Mode to copy exact Message IDs and User IDs.',
    ],
    reportSteps: [
      'Use the in-game scoreboard or recent-players list to file a harassment report right after the match.',
      'Report server or DM abuse directly to platform moderation (Discord Trust & Safety, PlayStation Safety, Xbox Enforcement, Steam Support).',
      'Save your ticket or confirmation email number in SafeTrace Follow-Up Notes.',
    ],
    privacyControls: [
      'Switch voice chat to Party/Friends Only and mute unknown lobbies by default.',
      'Disable direct messages from non-friends on Discord, consoles, and launcher profiles.',
      'Avoid sharing real names, school/work locations, or social handles inside gaming bios.',
    ],
    reportCategory: 'harassment',
    templateDescription:
      'Platform / Game: \nPlayer Handle / User ID: \nLobby / Server / Channel: \nDate & Match Time: \nClip or Screenshot Saved: Yes / No\nModeration Ticket ID: ',
  },
  {
    id: 'plat_other',
    name: 'Other Online Platforms',
    tagline: 'X/Twitter, LinkedIn, Reddit, YouTube, dating apps & forums',
    icon: 'globe-outline',
    tone: 'info',
    readTime: '2 min guide',
    saveEvidence: [
      'Copy the exact page URL from the browser address bar or app Share → Copy Link button.',
      'Capture the full post, thread context, account handle, and date/time stamp before deletion.',
      'Record moderator names, submission timestamps, and ticket IDs from any safety form you complete.',
    ],
    reportSteps: [
      'Look for the ⋯ / Flag / Shield icon on the content or profile to reach the platform’s Safety Center.',
      'Select the clearest category: Harassment, Privacy/Doxxing, Impersonation, or Threat of Violence.',
      'For dating apps or forums: screenshot the match/profile immediately because unmatching often erases chat history.',
    ],
    privacyControls: [
      'Audit connected apps, search-engine visibility, and phone/email discoverability in account settings.',
      'Use strong unique passwords and enable two-factor authentication across smaller forums and apps.',
      'Keep your SafeTrace Activity timeline updated if the same sender moves across multiple platforms.',
    ],
    reportCategory: 'harassment',
    templateDescription:
      'Platform Name & URL: \nAccount Handle / Username: \nContent Type (Post / Reply / Match / Forum): \nDate & Time: \nEvidence Captured Before Unmatching/Blocking: Yes / No\nReport Reference ID: ',
  },
];
