export interface ChecklistItem {
  id: string;
  label: string;
  detail: string;
}

export interface ChecklistSection {
  id: string;
  title: string;
  subtitle: string;
  icon:
    | 'camera-outline'
    | 'link-outline'
    | 'time-outline'
    | 'person-outline'
    | 'cloud-done-outline';
  tone: 'primary' | 'info' | 'warning' | 'danger' | 'safe';
  items: ChecklistItem[];
}

export const EVIDENCE_CHECKLIST_SECTIONS: ChecklistSection[] = [
  {
    id: 'sec_screenshots',
    title: 'Screenshots',
    subtitle: 'Unedited captures preserving full context',
    icon: 'camera-outline',
    tone: 'primary',
    items: [
      {
        id: 'chk_ss_full',
        label: 'Full-screen capture saved uncropped',
        detail: 'Includes sender header, status bar, clock, and platform layout.',
      },
      {
        id: 'chk_ss_context',
        label: 'Surrounding messages captured',
        detail: 'Includes lines before and after so conversation flow stays clear.',
      },
      {
        id: 'chk_ss_raw',
        label: 'Original files left unmodified',
        detail: 'No drawings, filters, or edits applied to your primary screenshot copies.',
      },
    ],
  },
  {
    id: 'sec_urls',
    title: 'URLs',
    subtitle: 'Direct links that stay accurate even if names change',
    icon: 'link-outline',
    tone: 'info',
    items: [
      {
        id: 'chk_url_profile',
        label: 'Sender profile URL copied',
        detail: 'Exact link to the account or lookalike profile.',
      },
      {
        id: 'chk_url_post',
        label: 'Direct post, comment, or thread URL saved',
        detail: 'Permalink leading straight to the offending message or post.',
      },
      {
        id: 'chk_url_ticket',
        label: 'Report confirmation link or ticket ID saved',
        detail: 'Platform Support Inbox number, email receipt, or reference URL.',
      },
    ],
  },
  {
    id: 'sec_timestamps',
    title: 'Timestamps',
    subtitle: 'Accurate dates and chronology',
    icon: 'time-outline',
    tone: 'warning',
    items: [
      {
        id: 'chk_ts_received',
        label: 'Exact date, time, and time zone recorded',
        detail: 'When each message, post, or call occurred or was discovered.',
      },
      {
        id: 'chk_ts_boundary',
        label: 'Date of prior boundary or block noted',
        detail: 'Shows when you asked for contact to stop or blocked the sender.',
      },
      {
        id: 'chk_ts_pattern',
        label: 'Repeat attempts listed chronologically',
        detail: 'Clear order of events inside your SafeTrace Activity log.',
      },
    ],
  },
  {
    id: 'sec_account',
    title: 'Account Details',
    subtitle: 'Permanent identifiers behind display names',
    icon: 'person-outline',
    tone: 'danger',
    items: [
      {
        id: 'chk_acc_handle',
        label: 'Exact @handle, phone number, or email saved',
        detail: 'Include country code for phone numbers and full email address.',
      },
      {
        id: 'chk_acc_uid',
        label: 'Permanent User ID or alternate handles noted',
        detail: 'Especially useful on Discord, gaming platforms, and repeat-block cases.',
      },
      {
        id: 'chk_acc_headers',
        label: 'Sender profile / email headers captured',
        detail: 'Profile screenshot or full email headers (.eml / Show original).',
      },
    ],
  },
  {
    id: 'sec_backup',
    title: 'Backup Information',
    subtitle: 'Safe copies stored privately outside social apps',
    icon: 'cloud-done-outline',
    tone: 'safe',
    items: [
      {
        id: 'chk_bak_folder',
        label: 'Organized into a dated private folder',
        detail: 'Example filename: 2026-12-29_Instagram_DM_01.png.',
      },
      {
        id: 'chk_bak_second',
        label: 'Second backup stored safely offline',
        detail: 'Separate device, encrypted drive, or private storage you control.',
      },
      {
        id: 'chk_bak_export',
        label: 'SafeTrace JSON backup exported',
        detail: 'Saved via Profile → Export Local Backup (JSON).',
      },
    ],
  },
];

export function computeChecklistProgress(
  sections: ChecklistSection[],
  checkedIds: string[]
): {
  completedCount: number;
  totalCount: number;
  percent: number;
  sectionStats: Array<{ id: string; done: number; total: number; isComplete: boolean }>;
} {
  const checkedSet = new Set(checkedIds);
  let completedCount = 0;
  let totalCount = 0;

  const sectionStats = sections.map((sec) => {
    const total = sec.items.length;
    const done = sec.items.filter((item) => checkedSet.has(item.id)).length;
    completedCount += done;
    totalCount += total;
    return { id: sec.id, done, total, isComplete: total > 0 && done === total };
  });

  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  return { completedCount, totalCount, percent, sectionStats };
}

export function buildChecklistShareSummary(
  sections: ChecklistSection[],
  checkedIds: string[]
): string {
  const checkedSet = new Set(checkedIds);
  const progress = computeChecklistProgress(sections, checkedIds);
  const lines: string[] = [
    `SafeTrace Evidence Checklist (${progress.completedCount}/${progress.totalCount} · ${progress.percent}%)`,
    '',
  ];

  for (const sec of sections) {
    lines.push(sec.title.toUpperCase());
    for (const item of sec.items) {
      lines.push(`${checkedSet.has(item.id) ? '[x]' : '[ ]'} ${item.label}`);
    }
    lines.push('');
  }

  return lines.join('\n').trim();
}
