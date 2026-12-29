import type { IncidentCategory, IncidentSeverity } from '../types/safetrace';

export interface RecordBuilderDraft {
  title: string;
  category: IncidentCategory;
  severity: IncidentSeverity;
  platform: string;
  senderHandle: string;
  directUrl: string;
  incidentDate: string;
  incidentTime: string;
  witnesses: string;
  description: string;
  actionsTaken: string[];
  ticketId: string;
  evidenceChecks: string[];
  evidenceNotes: string;
  isPrivate: boolean;
  notifyPrimaryContacts: boolean;
}

export const PLATFORM_OPTIONS = [
  'Instagram',
  'Facebook',
  'WhatsApp',
  'Email',
  'Gaming Platform',
  'X / Twitter',
  'Forum / Other',
] as const;

export const ACTION_OPTIONS = [
  'Muted',
  'Restricted',
  'Blocked',
  'Reported In-App',
  'Alerted Trusted Contact',
  'No Action Yet',
] as const;

export const EVIDENCE_CHECK_OPTIONS = [
  { id: 'uncropped_ss', label: 'Unedited full-screen screenshot saved' },
  { id: 'url_copied', label: 'Direct post / profile URL copied' },
  { id: 'profile_captured', label: 'Sender profile & handle captured' },
  { id: 'chat_headers', label: 'Chat export, PDF, or email headers saved' },
  { id: 'offline_backup', label: 'Backup copy stored safely offline' },
] as const;

export function calculateRecordCompleteness(draft: RecordBuilderDraft): {
  score: number;
  maxScore: number;
  percent: number;
  missingHints: string[];
} {
  const checks: Array<{ ok: boolean; hint: string }> = [
    { ok: draft.title.trim().length > 0, hint: 'Add an incident headline' },
    { ok: draft.platform.trim().length > 0, hint: 'Select a platform' },
    { ok: draft.senderHandle.trim().length > 0, hint: 'Include sender @handle / phone / email' },
    { ok: draft.directUrl.trim().length > 0, hint: 'Paste the direct profile or post URL' },
    { ok: draft.incidentDate.trim().length > 0 && draft.incidentTime.trim().length > 0, hint: 'Confirm date & time' },
    { ok: draft.description.trim().length >= 15, hint: 'Write a short factual description' },
    { ok: draft.evidenceChecks.length > 0, hint: 'Check at least one evidence item saved' },
  ];

  const score = checks.filter((c) => c.ok).length;
  const maxScore = checks.length;
  const percent = Math.round((score / maxScore) * 100);
  const missingHints = checks.filter((c) => !c.ok).map((c) => c.hint);

  return { score, maxScore, percent, missingHints };
}

export function formatRecordDescription(draft: RecordBuilderDraft): string {
  const evidenceLabels = EVIDENCE_CHECK_OPTIONS.filter((opt) =>
    draft.evidenceChecks.includes(opt.id)
  ).map((opt) => opt.label);

  const lines: string[] = [
    `Platform: ${draft.platform || 'Not specified'}`,
    `Sender Handle / ID: ${draft.senderHandle.trim() || 'Not recorded'}`,
    `Direct URL: ${draft.directUrl.trim() || 'Not recorded'}`,
    `Date & Time: ${draft.incidentDate.trim() || 'Unknown date'} at ${draft.incidentTime.trim() || 'Unknown time'}`,
  ];

  if (draft.witnesses.trim()) {
    lines.push(`Witnesses / Affected Contacts: ${draft.witnesses.trim()}`);
  }
  if (draft.actionsTaken.length > 0) {
    lines.push(`Actions Taken: ${draft.actionsTaken.join(', ')}`);
  }
  if (draft.ticketId.trim()) {
    lines.push(`Report Ticket / Reference ID: ${draft.ticketId.trim()}`);
  }

  lines.push('', 'Summary:', draft.description.trim());

  lines.push('', 'Evidence Preserved:');
  if (evidenceLabels.length > 0) {
    for (const label of evidenceLabels) {
      lines.push(`- ${label}`);
    }
  } else {
    lines.push('- No evidence items checked yet');
  }

  if (draft.evidenceNotes.trim()) {
    lines.push(`Evidence Notes: ${draft.evidenceNotes.trim()}`);
  }

  return lines.join('\n');
}
