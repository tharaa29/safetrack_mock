import type { IncidentReport, UserProfile } from '../types/safetrace';
import { formatCoordinates, formatDateTime } from './format';
import {
  INCIDENT_CATEGORY_LABELS,
  INCIDENT_SEVERITY_LABELS,
  INCIDENT_STATUS_LABELS,
} from './safety';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export interface ReportExportOptions {
  incidents: IncidentReport[];
  profile: UserProfile;
  includeNotes?: boolean;
  includeContactDetails?: boolean;
  title?: string;
}

export function buildStructuredTextReport(options: ReportExportOptions): string {
  const {
    incidents,
    profile,
    includeNotes = true,
    includeContactDetails = false,
    title = 'SafeTrace Online Harassment Incident Report',
  } = options;

  const generatedAt = formatDateTime(new Date().toISOString());
  const lines: string[] = [
    '====================================================',
    title.toUpperCase(),
    '====================================================',
    `Generated: ${generatedAt}`,
    `Prepared By: ${profile.fullName || 'SafeTrace User'}`,
  ];

  if (includeContactDetails) {
    if (profile.phone) lines.push(`Phone: ${profile.phone}`);
    if (profile.email) lines.push(`Email: ${profile.email}`);
  }

  lines.push(`Total Records Included: ${incidents.length}`, '');

  incidents.forEach((inc, index) => {
    lines.push(`----------------------------------------------------`);
    lines.push(`RECORD #${index + 1}: ${inc.title}`);
    lines.push(`----------------------------------------------------`);
    lines.push(`Category: ${INCIDENT_CATEGORY_LABELS[inc.category]}`);
    lines.push(`Severity: ${INCIDENT_SEVERITY_LABELS[inc.severity]}`);
    lines.push(`Status: ${INCIDENT_STATUS_LABELS[inc.status]}`);
    lines.push(`Privacy: ${inc.isPrivate ? 'Private Record' : 'Shareable Record'}`);
    lines.push(`Platform / Location: ${inc.locationLabel}`);
    lines.push(`Coordinates: ${formatCoordinates(inc.latitude, inc.longitude)}`);
    lines.push(`Logged At: ${formatDateTime(inc.createdAt)}`);
    lines.push(`Last Updated: ${formatDateTime(inc.updatedAt)}`);
    lines.push('', 'Details:', inc.description);

    if (includeNotes && inc.notes.length > 0) {
      lines.push('', 'Follow-Up Notes:');
      for (const note of inc.notes) {
        lines.push(`  - [${formatDateTime(note.createdAt)}] ${note.text}`);
      }
    }
    lines.push('');
  });

  lines.push(
    '====================================================',
    'Note: Generated offline by SafeTrace for personal',
    'documentation and reporting preparation. Not legal advice.',
    '===================================================='
  );

  return lines.join('\n');
}

export function buildStructuredHtmlReport(options: ReportExportOptions): string {
  const {
    incidents,
    profile,
    includeNotes = true,
    includeContactDetails = false,
    title = 'SafeTrace Incident Report',
  } = options;

  const generatedAt = escapeHtml(formatDateTime(new Date().toISOString()));
  const preparedBy = escapeHtml(profile.fullName || 'SafeTrace User');

  const contactBlock = includeContactDetails
    ? [
        profile.phone ? `<div><strong>Phone:</strong> ${escapeHtml(profile.phone)}</div>` : '',
        profile.email ? `<div><strong>Email:</strong> ${escapeHtml(profile.email)}</div>` : '',
      ].join('')
    : '';

  const cardsHtml = incidents
    .map((inc, index) => {
      const severityColor =
        inc.severity === 'critical' || inc.severity === 'high'
          ? '#C93B4B'
          : inc.severity === 'medium'
            ? '#B57722'
            : '#2C7D5C';

      const notesHtml =
        includeNotes && inc.notes.length > 0
          ? `<div class="section">
              <div class="label">FOLLOW-UP NOTES (${inc.notes.length})</div>
              <ul>
                ${inc.notes
                  .map(
                    (note) =>
                      `<li><span class="time">[${escapeHtml(
                        formatDateTime(note.createdAt)
                      )}]</span> ${escapeHtml(note.text)}</li>`
                  )
                  .join('')}
              </ul>
            </div>`
          : '';

      return `<article class="record">
        <div class="record-header">
          <div class="record-index">RECORD #${index + 1}</div>
          <span class="badge" style="background:${severityColor}18;color:${severityColor};border:1px solid ${severityColor}44;">
            ${escapeHtml(INCIDENT_SEVERITY_LABELS[inc.severity].toUpperCase())}
          </span>
        </div>
        <h2>${escapeHtml(inc.title)}</h2>
        <div class="meta-grid">
          <div><strong>Category:</strong> ${escapeHtml(INCIDENT_CATEGORY_LABELS[inc.category])}</div>
          <div><strong>Status:</strong> ${escapeHtml(INCIDENT_STATUS_LABELS[inc.status])}</div>
          <div><strong>Platform / Location:</strong> ${escapeHtml(inc.locationLabel)}</div>
          <div><strong>Privacy:</strong> ${inc.isPrivate ? 'Private' : 'Shareable'}</div>
          <div><strong>Logged:</strong> ${escapeHtml(formatDateTime(inc.createdAt))}</div>
          <div><strong>Updated:</strong> ${escapeHtml(formatDateTime(inc.updatedAt))}</div>
        </div>
        <div class="section">
          <div class="label">DESCRIPTION &amp; EVIDENCE DETAILS</div>
          <pre class="desc">${escapeHtml(inc.description)}</pre>
        </div>
        ${notesHtml}
      </article>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      margin: 0;
      padding: 32px;
      color: #162827;
      background: #ffffff;
      line-height: 1.5;
    }
    .header {
      border-bottom: 2px solid #237A74;
      padding-bottom: 16px;
      margin-bottom: 24px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
    }
    .brand {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 1.2px;
      color: #237A74;
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    h1 {
      font-size: 24px;
      margin: 0 0 6px 0;
      color: #162827;
    }
    .meta {
      font-size: 12px;
      color: #475F5D;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .record {
      border: 1px solid #DEE8E5;
      border-radius: 14px;
      padding: 18px 20px;
      margin-bottom: 18px;
      background: #FCFDFD;
      page-break-inside: avoid;
    }
    .record-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }
    .record-index {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.6px;
      color: #237A74;
    }
    .badge {
      font-size: 10px;
      font-weight: 800;
      padding: 3px 9px;
      border-radius: 999px;
      letter-spacing: 0.4px;
    }
    h2 {
      font-size: 18px;
      margin: 0 0 12px 0;
      color: #162827;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 6px 14px;
      font-size: 12px;
      color: #475F5D;
      background: #F2F6F5;
      padding: 10px 12px;
      border-radius: 10px;
      margin-bottom: 14px;
    }
    .section {
      margin-top: 10px;
    }
    .label {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.6px;
      color: #68807E;
      margin-bottom: 5px;
    }
    .desc {
      margin: 0;
      white-space: pre-wrap;
      font-family: inherit;
      font-size: 13px;
      color: #162827;
    }
    ul {
      margin: 0;
      padding-left: 18px;
      font-size: 12.5px;
    }
    li {
      margin-bottom: 4px;
    }
    .time {
      color: #68807E;
      font-weight: 600;
    }
    .footer {
      margin-top: 28px;
      padding-top: 12px;
      border-top: 1px solid #DEE8E5;
      font-size: 11px;
      color: #68807E;
      text-align: center;
    }
  </style>
</head>
<body>
  <header class="header">
    <div>
      <div class="brand">SafeTrace · Offline Documentation Vault</div>
      <h1>${escapeHtml(title)}</h1>
      <div class="meta">
        <div><strong>Prepared By:</strong> ${preparedBy}</div>
        ${contactBlock}
      </div>
    </div>
    <div class="meta" style="text-align:right;">
      <div><strong>Generated:</strong> ${generatedAt}</div>
      <div><strong>Records:</strong> ${incidents.length}</div>
    </div>
  </header>
  ${cardsHtml}
  <footer class="footer">
    Generated privately on-device by SafeTrace for personal documentation and reporting preparation. This report is informational and not formal legal advice.
  </footer>
</body>
</html>`;
}
