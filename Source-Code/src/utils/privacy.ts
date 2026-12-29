export const SAFETRACE_STORAGE_KEYS = [
  { key: '@safetrace/state_v1', label: 'Incident Logs, Profile, Circle & Trips' },
  { key: '@safetrace/awareness_read_v1', label: 'Awareness Reading Progress' },
  { key: '@safetrace/platform_guides_reviewed_v1', label: 'Platform Guides Progress' },
  { key: '@safetrace/evidence_checklist_v1', label: 'Evidence Guide Steps' },
  { key: '@safetrace/standalone_evidence_checklist_v1', label: 'Standalone Evidence Checklist' },
  { key: '@safetrace/quiz_stats_v1', label: 'Safety Quiz Scores' },
  { key: '@safetrace/missing_proof_stats_v1', label: 'Missing Proof Game Stats' },
  { key: '@safetrace/reminders_v1', label: 'Optional Reminder Preferences' },
] as const;

export interface StorageAuditItem {
  key: string;
  label: string;
  bytes: number;
  hasData: boolean;
}

export interface StorageAuditSummary {
  totalBytes: number;
  formattedTotal: string;
  populatedKeyCount: number;
  totalKeyCount: number;
  items: StorageAuditItem[];
}

export function formatByteSize(bytes: number): string {
  if (bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function computeLocalStorageAudit(
  pairs: ReadonlyArray<readonly [string, string | null]>
): StorageAuditSummary {
  const valueMap = new Map<string, string | null>(pairs.map(([k, v]) => [k, v]));
  let totalBytes = 0;
  let populatedKeyCount = 0;

  const items: StorageAuditItem[] = SAFETRACE_STORAGE_KEYS.map(({ key, label }) => {
    const raw = valueMap.get(key) ?? null;
    const bytes = raw ? raw.length : 0;
    if (bytes > 0) {
      totalBytes += bytes;
      populatedKeyCount += 1;
    }
    return {
      key,
      label,
      bytes,
      hasData: bytes > 0,
    };
  });

  return {
    totalBytes,
    formattedTotal: formatByteSize(totalBytes),
    populatedKeyCount,
    totalKeyCount: SAFETRACE_STORAGE_KEYS.length,
    items,
  };
}

export function redactSensitiveText(text: string): string {
  return text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted-email]')
    .replace(/(\+?\d[\d\s\-()]{7,}\d)/g, '[redacted-phone]');
}

export function isValidVaultPin(pin: string): boolean {
  return /^\d{4}$/.test(pin.trim());
}
