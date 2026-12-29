export interface ProofCandidate {
  id: string;
  label: string;
  isMissing: boolean;
  reason: string;
}

export interface RecordField {
  label: string;
  value: string;
}

export interface MissingProofScenario {
  id: string;
  title: string;
  platform: string;
  recordCode: string;
  tone: 'primary' | 'warning' | 'danger' | 'info' | 'safe';
  fields: RecordField[];
  hint: string;
  candidates: ProofCandidate[];
  whyItMatters: string;
}

export const MISSING_PROOF_SCENARIOS: MissingProofScenario[] = [
  {
    id: 'mp_instagram_dm',
    title: 'Instagram DM Record',
    platform: 'Instagram',
    recordCode: 'SAMPLE #01',
    tone: 'warning',
    fields: [
      { label: 'Platform', value: 'Instagram Direct Messages' },
      { label: 'Summary', value: 'Sender sent 5 intimidating messages after I blocked them.' },
      { label: 'Screenshot', value: 'Cropped image showing only the hostile line.' },
      { label: 'Action Taken', value: 'Reported in-app and restricted account.' },
    ],
    hint: 'Think about what proves WHO sent it, WHEN it happened, and FULL context.',
    candidates: [
      {
        id: 'mp1_handle',
        label: 'Sender @handle & profile URL',
        isMissing: true,
        reason: 'Display names can change; the exact @handle and profile URL identify the account.',
      },
      {
        id: 'mp1_date',
        label: 'Exact date, time & time zone',
        isMissing: true,
        reason: 'Timestamps establish chronology and prove messages came after you blocked them.',
      },
      {
        id: 'mp1_uncropped',
        label: 'Unedited full-screen screenshot with context',
        isMissing: true,
        reason: 'The saved screenshot was cropped, hiding headers, clocks, and surrounding replies.',
      },
      {
        id: 'mp1_platform',
        label: 'Platform name (Instagram)',
        isMissing: false,
        reason: 'Already recorded clearly as Instagram Direct Messages.',
      },
      {
        id: 'mp1_action',
        label: 'Action taken so far',
        isMissing: false,
        reason: 'Already listed: reported in-app and restricted.',
      },
    ],
    whyItMatters:
      'Reviewers need unedited context, an account identifier, and exact timing to verify repeated unwanted contact.',
  },
  {
    id: 'mp_fake_profile',
    title: 'Impersonation Profile Note',
    platform: 'Facebook',
    recordCode: 'SAMPLE #02',
    tone: 'info',
    fields: [
      { label: 'Platform', value: 'Facebook' },
      { label: 'Fake Name', value: 'Rohan M. (same profile photo as mine)' },
      { label: 'Date Discovered', value: 'Dec 28, 2026 at 4:20 PM' },
      { label: 'Summary', value: 'Fake account sent friend requests to family members.' },
    ],
    hint: 'Fake accounts vanish fast — what link and third-party proof should be saved?',
    candidates: [
      {
        id: 'mp2_url',
        label: 'Direct URL / permalink of fake profile',
        isMissing: true,
        reason: 'Without the direct link, reviewers cannot locate the lookalike among similar names.',
      },
      {
        id: 'mp2_contact_ss',
        label: 'Screenshots from contacts who were messaged',
        isMissing: true,
        reason: 'Proof from affected contacts shows the real impact of the impersonation.',
      },
      {
        id: 'mp2_date',
        label: 'Date discovered',
        isMissing: false,
        reason: 'Already included: Dec 28, 2026 at 4:20 PM.',
      },
      {
        id: 'mp2_ticket',
        label: 'Report confirmation / Support Inbox ID',
        isMissing: true,
        reason: 'Saving the report ticket lets you follow up or prove when you alerted the platform.',
      },
      {
        id: 'mp2_platform',
        label: 'Platform name (Facebook)',
        isMissing: false,
        reason: 'Already listed clearly in the record.',
      },
    ],
    whyItMatters:
      'A direct URL, affected contact captures, and ticket reference make impersonation takedowns much faster.',
  },
  {
    id: 'mp_doxxing_post',
    title: 'Forum Doxxing Entry',
    platform: 'Public Forum',
    recordCode: 'SAMPLE #03',
    tone: 'danger',
    fields: [
      { label: 'Platform', value: 'Neighborhood Discussion Forum' },
      { label: 'Info Exposed', value: 'My personal mobile number' },
      { label: 'Discovery Time', value: 'Dec 29, 2026 at 10:15 AM' },
      { label: 'Evidence Note', value: 'Full-page screenshot saved unmodified.' },
    ],
    hint: 'How can moderators find the exact comment and track removal status?',
    candidates: [
      {
        id: 'mp3_url',
        label: 'Exact thread & comment URL',
        isMissing: true,
        reason: 'Moderators need the exact permalink to verify and take down the exposed details.',
      },
      {
        id: 'mp3_poster',
        label: 'Commenter username / account ID',
        isMissing: true,
        reason: 'Identifying who posted the private number helps establish accountability.',
      },
      {
        id: 'mp3_info',
        label: 'What private information was exposed',
        isMissing: false,
        reason: 'Already documented: personal mobile number.',
      },
      {
        id: 'mp3_ss',
        label: 'Unmodified screenshot note',
        isMissing: false,
        reason: 'Already noted that a full-page unmodified screenshot was saved.',
      },
    ],
    whyItMatters:
      'For doxxing incidents, pairing the exact URL and poster handle with unmodified proof speeds up urgent takedowns.',
  },
  {
    id: 'mp_email_thread',
    title: 'Threatening Email Log',
    platform: 'Email',
    recordCode: 'SAMPLE #04',
    tone: 'primary',
    fields: [
      { label: 'Platform', value: 'Gmail' },
      { label: 'Subject Line', value: 'Watch yourself next week' },
      { label: 'Received On', value: 'Dec 27, 2026 at 9:48 PM IST' },
      { label: 'Summary', value: 'Received intimidating message from unknown sender.' },
    ],
    hint: 'In email disputes, what technical proof sits behind the display name?',
    candidates: [
      {
        id: 'mp4_sender',
        label: 'Exact sender email address',
        isMissing: true,
        reason: 'Display names can be spoofed easily; the actual sender address must be saved.',
      },
      {
        id: 'mp4_headers',
        label: 'Full email headers / original .eml or PDF',
        isMissing: true,
        reason: 'Full headers preserve routing details and timestamps that plain text notes lose.',
      },
      {
        id: 'mp4_subject',
        label: 'Subject line',
        isMissing: false,
        reason: 'Already captured accurately in the record.',
      },
      {
        id: 'mp4_time',
        label: 'Date, time & time zone',
        isMissing: false,
        reason: 'Already documented: Dec 27, 2026 at 9:48 PM IST.',
      },
    ],
    whyItMatters:
      'Saving the exact email address and full headers keeps spoofing and routing evidence intact for IT or cybercrime desks.',
  },
  {
    id: 'mp_gaming_report',
    title: 'Gaming Lobby Complaint',
    platform: 'Gaming Platform',
    recordCode: 'SAMPLE #05',
    tone: 'safe',
    fields: [
      { label: 'Game', value: 'Ranked Arena Match' },
      { label: 'Summary', value: 'Teammate yelled slurs over voice chat and sent hostile DMs.' },
      { label: 'Platform Report', value: 'Submitted in-game report after match.' },
      { label: 'Saved Media', value: 'Screenshot of hostile inbox DM.' },
    ],
    hint: 'What player identifier and match detail do moderation teams always ask for?',
    candidates: [
      {
        id: 'mp5_userid',
        label: 'Exact gamertag / permanent User ID',
        isMissing: true,
        reason: 'Editable nicknames change frequently; permanent User IDs pinpoint the exact account.',
      },
      {
        id: 'mp5_matchtime',
        label: 'Match date, time & server / lobby ID',
        isMissing: true,
        reason: 'Moderation teams locate voice/chat logs using exact match timestamps and lobbies.',
      },
      {
        id: 'mp5_ticket',
        label: 'Moderation ticket / reference ID',
        isMissing: true,
        reason: 'Tracking the ticket ID helps follow up if hostile messages continue.',
      },
      {
        id: 'mp5_dm_ss',
        label: 'Screenshot of hostile inbox DM',
        isMissing: false,
        reason: 'Already noted under Saved Media.',
      },
    ],
    whyItMatters:
      'Exact User IDs, match timestamps, and ticket numbers help gaming moderation teams pull server logs quickly.',
  },
];

export interface MissingProofEvaluation {
  hits: string[];
  missed: string[];
  falsePositives: string[];
  totalMissing: number;
  isPerfect: boolean;
  accuracyPercent: number;
}

export function evaluateMissingProofSelection(
  scenario: Pick<MissingProofScenario, 'candidates'>,
  selectedIds: string[]
): MissingProofEvaluation {
  const selectedSet = new Set(selectedIds);
  const hits: string[] = [];
  const missed: string[] = [];
  const falsePositives: string[] = [];

  let totalMissing = 0;
  for (const c of scenario.candidates) {
    const picked = selectedSet.has(c.id);
    if (c.isMissing) {
      totalMissing += 1;
      if (picked) hits.push(c.id);
      else missed.push(c.id);
    } else if (picked) {
      falsePositives.push(c.id);
    }
  }

  const penalty = falsePositives.length * 0.5;
  const rawScore = Math.max(0, hits.length - penalty);
  const accuracyPercent =
    totalMissing > 0 ? Math.round((rawScore / totalMissing) * 100) : 0;

  return {
    hits,
    missed,
    falsePositives,
    totalMissing,
    isPerfect: missed.length === 0 && falsePositives.length === 0,
    accuracyPercent,
  };
}
