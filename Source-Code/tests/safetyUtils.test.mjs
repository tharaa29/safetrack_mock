import assert from 'node:assert/strict';
import test from 'node:test';

import formatPkg from '../.test-build/utils/format.js';
import geoPkg from '../.test-build/utils/geo.js';
import safetyPkg from '../.test-build/utils/safety.js';
import dashboardPkg from '../.test-build/utils/dashboard.js';
import searchPkg from '../.test-build/utils/search.js';
import quizPkg from '../.test-build/data/quizData.js';
import missingProofPkg from '../.test-build/data/missingProofData.js';
import recordBuilderPkg from '../.test-build/utils/recordBuilder.js';
import checklistPkg from '../.test-build/data/evidenceChecklistData.js';
import resultsPkg from '../.test-build/utils/results.js';
import reportExportPkg from '../.test-build/utils/reportExport.js';
import privacyPkg from '../.test-build/utils/privacy.js';
import remindersPkg from '../.test-build/utils/reminders.js';
import helpSupportPkg from '../.test-build/data/helpSupportData.js';
import seedDataPkg from '../.test-build/data/seedData.js';

const {
  formatCoordinates,
  formatCountdownLabel,
  formatDurationSeconds,
  getInitials,
  sanitizePhoneForDial,
} = formatPkg;
const {
  calculateTotalDistanceKm,
  computeBounds,
  formatDistance,
  haversineDistanceKm,
  projectCoordToCanvas,
} = geoPkg;
const {
  buildIncidentShareText,
  buildSosBroadcastMessage,
  deriveOverallSafetyState,
  filterIncidents,
} = safetyPkg;
const {
  buildRecentActivities,
  computeOverallActivityProgress,
  computeSafetyProgress,
  getTimeGreeting,
} = dashboardPkg;
const { searchCatalog } = searchPkg;
const { calculateQuizScore, QUIZ_QUESTIONS } = quizPkg;
const { evaluateMissingProofSelection, MISSING_PROOF_SCENARIOS } = missingProofPkg;
const { calculateRecordCompleteness, formatRecordDescription } = recordBuilderPkg;
const {
  buildChecklistShareSummary,
  computeChecklistProgress,
  EVIDENCE_CHECKLIST_SECTIONS,
} = checklistPkg;
const { analyzeRecordCompleteness, generateImprovementSuggestions } = resultsPkg;
const { buildStructuredHtmlReport, buildStructuredTextReport } = reportExportPkg;
const {
  computeLocalStorageAudit,
  formatByteSize,
  isValidVaultPin,
  redactSensitiveText,
  SAFETRACE_STORAGE_KEYS,
} = privacyPkg;
const {
  buildSmartReminders,
  DEFAULT_REMINDER_PREFS,
  isRemindersSnoozed,
} = remindersPkg;
const {
  EMERGENCY_HELPLINES,
  HELP_CATEGORIES,
  HELP_RESOURCES,
} = helpSupportPkg;
const { createSeedSnapshot } = seedDataPkg;

test('format helpers produce clean user-facing labels', () => {
  assert.equal(getInitials('Aanya Sharma'), 'AS');
  assert.equal(getInitials('Priya'), 'PR');
  assert.equal(getInitials('   '), '?');
  assert.equal(formatDurationSeconds(65), '01:05');
  assert.equal(formatDurationSeconds(3661), '1:01:01');
  assert.equal(formatCoordinates(12.9756, 77.6066), '12.9756° N, 77.6066° E');
  assert.equal(sanitizePhoneForDial('+91 98450-11204'), '+919845011204');
});

test('countdown label handles future and overdue ETAs', () => {
  const now = Date.parse('2026-12-29T12:00:00.000Z');
  assert.equal(formatCountdownLabel('2026-12-29T12:20:00.000Z', now), '20m left');
  assert.equal(formatCountdownLabel('2026-12-29T11:52:00.000Z', now), 'Overdue by 8m');
});

test('geo helpers calculate distance and project route points', () => {
  const d = haversineDistanceKm(12.9756, 77.6066, 12.9772, 77.6326);
  assert.ok(d > 2.5 && d < 3.2, `Expected ~2.8km, got ${d}`);
  assert.equal(formatDistance(0.45), '450 m');
  assert.equal(formatDistance(2.82), '2.82 km');

  const total = calculateTotalDistanceKm([
    { latitude: 12.9756, longitude: 77.6066 },
    { latitude: 12.9752, longitude: 77.6114 },
    { latitude: 12.9772, longitude: 77.6326 },
  ]);
  assert.ok(total > 2.5);

  const bounds = computeBounds([
    { latitude: 12.97, longitude: 77.6 },
    { latitude: 12.98, longitude: 77.62 },
  ]);
  const pt = projectCoordToCanvas(12.975, 77.61, bounds, 300, 200);
  assert.ok(pt.x > 0 && pt.x < 300);
  assert.ok(pt.y > 0 && pt.y < 200);
});

test('deriveOverallSafetyState reflects SOS, overdue, active trip, and safe states', () => {
  const now = Date.parse('2026-12-29T12:00:00.000Z');
  const activeTrip = {
    id: 't1',
    title: 'Walk Home',
    origin: 'A',
    destination: 'B',
    status: 'active',
    startedAt: '2026-12-29T11:30:00.000Z',
    etaAt: '2026-12-29T12:15:00.000Z',
    completedAt: null,
    checkInIntervalMinutes: 15,
    lastCheckInAt: '2026-12-29T11:50:00.000Z',
    contactIds: [],
    notes: '',
    checkpoints: [],
  };

  assert.equal(deriveOverallSafetyState(null, [], now).state, 'safe');
  assert.equal(deriveOverallSafetyState(null, [activeTrip], now).state, 'trip_active');
  assert.equal(
    deriveOverallSafetyState(
      null,
      [{ ...activeTrip, etaAt: '2026-12-29T11:55:00.000Z' }],
      now
    ).state,
    'overdue'
  );
  assert.equal(
    deriveOverallSafetyState(
      {
        id: 's1',
        startedAt: '2026-12-29T11:59:00.000Z',
        activatedAt: '2026-12-29T11:59:03.000Z',
        endedAt: null,
        status: 'active',
        triggerSource: 'home',
        latitude: 12.97,
        longitude: 77.61,
        locationLabel: 'CMH Road',
        notifiedContactIds: [],
        linkedIncidentId: null,
        sirenEnabled: true,
      },
      [activeTrip],
      now
    ).state,
    'sos_active'
  );
});

test('filterIncidents and share text builders work accurately', () => {
  const incidents = [
    {
      id: 'i1',
      title: 'Dark Underpass',
      category: 'unsafe_area',
      severity: 'high',
      status: 'open',
      description: 'Streetlights out near metro',
      locationLabel: 'Metro Exit',
      latitude: 12.9746,
      longitude: 77.6168,
      createdAt: '2026-12-29T11:00:00.000Z',
      updatedAt: '2026-12-29T11:00:00.000Z',
      isPrivate: false,
      notifiedContactIds: [],
      notes: [],
    },
    {
      id: 'i2',
      title: 'Slippery Curve',
      category: 'accident',
      severity: 'low',
      status: 'resolved',
      description: 'Wet leaves on park lane',
      locationLabel: 'Lake Gate',
      latitude: 12.9781,
      longitude: 77.6249,
      createdAt: '2026-12-29T10:00:00.000Z',
      updatedAt: '2026-12-29T10:10:00.000Z',
      isPrivate: false,
      notifiedContactIds: [],
      notes: [],
    },
  ];

  assert.equal(filterIncidents(incidents, { severity: 'high' }).length, 1);
  assert.equal(filterIncidents(incidents, { status: 'resolved' })[0].id, 'i2');
  assert.equal(filterIncidents(incidents, { query: 'metro' })[0].id, 'i1');

  const shareText = buildIncidentShareText(incidents[0]);
  assert.match(shareText, /Dark Underpass/);
  assert.match(shareText, /Metro Exit/);

  const sosMsg = buildSosBroadcastMessage('Aanya', 'CMH Road', 12.9772, 77.6326);
  assert.match(sosMsg, /EMERGENCY SOS from Aanya/);
  assert.match(sosMsg, /maps\.google\.com/);
});

test('dashboard helpers compute greeting, progress, and recent activities', () => {
  assert.equal(getTimeGreeting(9), 'Good morning');
  assert.equal(getTimeGreeting(14), 'Good afternoon');
  assert.equal(getTimeGreeting(19), 'Good evening');
  assert.equal(getTimeGreeting(23), 'Wishing you a calm night');

  const snapshot = {
    profile: { fullName: 'Aanya Sharma', bloodGroup: 'O+' },
    contacts: [{ id: 'c1', priority: 'primary', receiveSosAlerts: true }],
    incidents: [
      {
        id: 'inc1',
        title: 'DM Harassment',
        category: 'harassment',
        severity: 'high',
        status: 'resolved',
        locationLabel: 'Online',
        createdAt: '2026-12-29T10:00:00.000Z',
        updatedAt: '2026-12-29T11:30:00.000Z',
      },
    ],
    trips: [
      {
        id: 't1',
        title: 'Evening Walk',
        destination: 'Home',
        status: 'completed',
        startedAt: '2026-12-29T09:00:00.000Z',
        lastCheckInAt: '2026-12-29T09:40:00.000Z',
        completedAt: '2026-12-29T09:45:00.000Z',
      },
    ],
    tracePoints: [
      {
        id: 'tp1',
        label: 'Safe Check-In',
        kind: 'checkpoint',
        timestamp: '2026-12-29T11:45:00.000Z',
      },
    ],
  };

  const progress = computeSafetyProgress(snapshot);
  assert.equal(progress.completedCount, 5);
  assert.equal(progress.percent, 100);
  assert.equal(progress.resolvedIncidentsCount, 1);

  const activities = buildRecentActivities(snapshot, 3);
  assert.equal(activities.length, 3);
  assert.equal(activities[0].kind, 'trace');
  assert.equal(activities[1].kind, 'incident');
  assert.equal(activities[2].kind, 'trip');
});

test('searchCatalog filters by type and ranks matching queries', () => {
  const sampleItems = [
    {
      id: '1',
      type: 'topic',
      title: 'Doxxing & Private Info Exposure',
      subtitle: 'When addresses or phone numbers are leaked',
      summary: 'Document URLs quickly.',
      tags: ['doxxing', 'privacy', 'phone'],
      details: ['Save full page capture.'],
    },
    {
      id: '2',
      type: 'example',
      title: 'Example: Unwanted DM Log',
      subtitle: 'Template for threatening messages',
      summary: 'Use objective wording.',
      tags: ['template', 'dm', 'example'],
      details: ['Platform and timestamp.'],
    },
    {
      id: '3',
      type: 'resource',
      title: 'National Emergency Helpline (112)',
      subtitle: 'Urgent safety support',
      summary: 'Available 24/7 for emergencies.',
      tags: ['helpline', 'emergency', 'phone'],
      details: ['Share your landmark.'],
    },
  ];

  assert.equal(searchCatalog(sampleItems, { type: 'example' }).length, 1);
  assert.equal(searchCatalog(sampleItems, { query: 'doxxing' })[0].id, '1');
  assert.equal(searchCatalog(sampleItems, { query: 'phone' }).length, 2);
  assert.equal(searchCatalog(sampleItems, { query: 'template dm' })[0].id, '2');
  assert.equal(searchCatalog(sampleItems, { query: 'helpline', type: 'resource' })[0].id, '3');
  assert.equal(searchCatalog(sampleItems, { query: 'nonexistentterm' }).length, 0);
});

test('calculateQuizScore computes accuracy and supportive tier copy', () => {
  const sampleQs = QUIZ_QUESTIONS.slice(0, 4);
  const perfectAnswers = Object.fromEntries(sampleQs.map((q) => [q.id, q.correctIndex]));
  const perfect = calculateQuizScore(sampleQs, perfectAnswers);
  assert.equal(perfect.correctCount, 4);
  assert.equal(perfect.percent, 100);
  assert.equal(perfect.headline, 'Safety Champion!');

  const halfAnswers = {
    [sampleQs[0].id]: sampleQs[0].correctIndex,
    [sampleQs[1].id]: sampleQs[1].correctIndex,
    [sampleQs[2].id]: (sampleQs[2].correctIndex + 1) % 4,
    [sampleQs[3].id]: (sampleQs[3].correctIndex + 1) % 4,
  };
  const half = calculateQuizScore(sampleQs, halfAnswers);
  assert.equal(half.correctCount, 2);
  assert.equal(half.incorrectCount, 2);
  assert.equal(half.unansweredCount, 0);
  assert.equal(half.percent, 50);
  assert.equal(half.headline, 'Good Progress!');
  assert.ok(half.topicBreakdown.length >= 1);
});

test('evaluateMissingProofSelection scores hits, misses, and false positives', () => {
  const scenario = MISSING_PROOF_SCENARIOS[0];
  const allMissingIds = scenario.candidates.filter((c) => c.isMissing).map((c) => c.id);
  const alreadyPresentId = scenario.candidates.find((c) => !c.isMissing).id;

  const perfect = evaluateMissingProofSelection(scenario, allMissingIds);
  assert.equal(perfect.isPerfect, true);
  assert.equal(perfect.accuracyPercent, 100);
  assert.equal(perfect.falsePositives.length, 0);

  const partialWithFp = evaluateMissingProofSelection(scenario, [
    allMissingIds[0],
    alreadyPresentId,
  ]);
  assert.equal(partialWithFp.isPerfect, false);
  assert.equal(partialWithFp.hits.length, 1);
  assert.equal(partialWithFp.falsePositives.length, 1);
  assert.ok(partialWithFp.accuracyPercent < 50);
});

test('recordBuilder computes completeness and formats structured report text', () => {
  const fullDraft = {
    title: 'Instagram DM Harassment',
    category: 'harassment',
    severity: 'high',
    platform: 'Instagram',
    senderHandle: '@example_sender',
    directUrl: 'https://instagram.com/example_sender',
    incidentDate: '2026-12-29',
    incidentTime: '2:30 PM',
    witnesses: 'Priya',
    description: 'Received repeated intimidating messages after blocking previous account.',
    actionsTaken: ['Blocked', 'Reported In-App'],
    ticketId: 'IG-48291',
    evidenceChecks: ['uncropped_ss', 'url_copied'],
    evidenceNotes: 'Saved in SafeTrace folder',
    isPrivate: true,
    notifyPrimaryContacts: false,
  };

  const complete = calculateRecordCompleteness(fullDraft);
  assert.equal(complete.percent, 100);
  assert.equal(complete.missingHints.length, 0);

  const formatted = formatRecordDescription(fullDraft);
  assert.match(formatted, /Platform: Instagram/);
  assert.match(formatted, /@example_sender/);
  assert.match(formatted, /IG-48291/);
  assert.match(formatted, /Unedited full-screen screenshot saved/);

  const sparse = calculateRecordCompleteness({
    ...fullDraft,
    senderHandle: '',
    directUrl: '',
    evidenceChecks: [],
  });
  assert.ok(sparse.percent < 70);
  assert.equal(sparse.missingHints.length, 3);
});

test('evidenceChecklist computes progress and builds shareable summary', () => {
  const checked = ['chk_ss_full', 'chk_ss_context', 'chk_ss_raw', 'chk_url_profile'];
  const progress = computeChecklistProgress(EVIDENCE_CHECKLIST_SECTIONS, checked);
  assert.equal(progress.completedCount, 4);
  assert.equal(progress.totalCount, 15);
  assert.equal(progress.percent, 27);
  assert.equal(progress.sectionStats[0].isComplete, true);
  assert.equal(progress.sectionStats[1].done, 1);

  const summary = buildChecklistShareSummary(EVIDENCE_CHECKLIST_SECTIONS, checked);
  assert.match(summary, /SafeTrace Evidence Checklist \(4\/15 · 27%\)/);
  assert.match(summary, /\[x\] Full-screen capture saved uncropped/);
  assert.match(summary, /\[ \] Direct post, comment, or thread URL saved/);
});

test('computeOverallActivityProgress aggregates guide, quiz, game, and checklist stats', () => {
  const result = computeOverallActivityProgress({
    awarenessRead: 5,
    awarenessTotal: 5,
    platformReviewed: 3,
    platformTotal: 6,
    checklistDone: 15,
    checklistTotal: 15,
    evidenceStepsDone: 6,
    evidenceStepsTotal: 12,
    quizBestPercent: 80,
    gameBestPercent: 90,
    readinessPercent: 100,
  });

  assert.equal(result.guidesCompleted, 8);
  assert.equal(result.guidesTotal, 11);
  assert.equal(result.awarenessPercent, 100);
  assert.equal(result.platformPercent, 50);
  assert.equal(result.checklistPercent, 100);
  assert.equal(result.evidenceStepsPercent, 50);
  assert.equal(result.overallPercent, 81);
});

test('results helpers analyze record completeness and suggest improvements', () => {
  const quality = analyzeRecordCompleteness([
    {
      id: 'r1',
      title: 'Instagram DM Threat',
      description: 'Received repeated threats from @badactor. Saved screenshot https://instagram.com/badactor offline.',
      locationLabel: 'Instagram (Online)',
      notes: [{ id: 'n1', text: 'Reported in app', createdAt: '2026-12-29T10:00:00.000Z' }],
    },
    {
      id: 'r2',
      title: 'Note',
      description: 'Short note',
      locationLabel: '',
      notes: [],
    },
  ]);

  assert.equal(quality.records[0].percent, 100);
  assert.equal(quality.strongCount, 1);
  assert.equal(quality.needsDetailCount, 1);
  assert.ok(quality.averagePercent < 100);

  const suggestions = generateImprovementSuggestions({
    quizAttempts: 0,
    quizBestPercent: 0,
    gamesPlayed: 0,
    gameBestPercent: 0,
    awarenessRead: 2,
    awarenessTotal: 5,
    platformReviewed: 2,
    platformTotal: 6,
    checklistDone: 5,
    checklistTotal: 15,
    recordAveragePercent: quality.averagePercent,
    recordCount: 2,
    sosContactsCount: 0,
  });

  assert.ok(suggestions.length > 0 && suggestions.length <= 4);
  assert.equal(suggestions[0].priority, 'high');
});

test('reportExport generates clean text and escaped HTML reports', () => {
  const incidents = [
    {
      id: 'inc_x',
      title: 'DM <Threat> & Harassment',
      category: 'harassment',
      severity: 'high',
      status: 'open',
      description: 'Sender @bad wrote "watch out".',
      locationLabel: 'Instagram (Online)',
      latitude: 12.97,
      longitude: 77.61,
      createdAt: '2026-12-29T10:00:00.000Z',
      updatedAt: '2026-12-29T10:05:00.000Z',
      isPrivate: true,
      notifiedContactIds: [],
      notes: [{ id: 'n1', text: 'Screenshot saved', createdAt: '2026-12-29T10:05:00.000Z' }],
    },
  ];
  const profile = {
    fullName: 'Aanya Sharma',
    phone: '+91 98450 00000',
    email: 'aanya@example.com',
    bloodGroup: 'O+',
    medicalNotes: '',
    emergencyAlias: 'Aanya',
  };

  const textOut = buildStructuredTextReport({
    incidents,
    profile,
    includeNotes: true,
    includeContactDetails: true,
  });
  assert.match(textOut, /RECORD #1: DM <Threat> & Harassment/);
  assert.match(textOut, /\+91 98450 00000/);
  assert.match(textOut, /Screenshot saved/);

  const htmlOut = buildStructuredHtmlReport({
    incidents,
    profile,
    includeNotes: false,
    includeContactDetails: false,
  });
  assert.match(htmlOut, /<!DOCTYPE html>/);
  assert.match(htmlOut, /DM &lt;Threat&gt; &amp; Harassment/);
  assert.doesNotMatch(htmlOut, /\+91 98450 00000/);
  assert.doesNotMatch(htmlOut, /Screenshot saved/);
});

test('privacy helpers audit local storage, validate PINs, and redact sensitive text', () => {
  assert.equal(formatByteSize(0), '0 B');
  assert.equal(formatByteSize(512), '512 B');
  assert.equal(formatByteSize(2048), '2.0 KB');

  assert.equal(isValidVaultPin('1234'), true);
  assert.equal(isValidVaultPin('12a4'), false);
  assert.equal(isValidVaultPin('123'), false);

  const redacted = redactSensitiveText(
    'Reach me at user@example.com or +91 98450 11204 today.'
  );
  assert.match(redacted, /\[redacted-email\]/);
  assert.match(redacted, /\[redacted-phone\]/);
  assert.doesNotMatch(redacted, /user@example\.com/);

  const audit = computeLocalStorageAudit([
    ['@safetrace/state_v1', 'a'.repeat(1024)],
    ['@safetrace/quiz_stats_v1', '{}'],
  ]);
  assert.equal(audit.populatedKeyCount, 2);
  assert.equal(audit.totalBytes, 1026);
  assert.equal(audit.formattedTotal, '1.0 KB');
});

test('reminders helpers detect snooze and build targeted nudges', () => {
  const now = Date.parse('2026-12-29T12:00:00.000Z');
  assert.equal(isRemindersSnoozed({ snoozedUntil: null }, now), false);
  assert.equal(isRemindersSnoozed({ snoozedUntil: '2026-12-30T12:00:00.000Z' }, now), true);
  assert.equal(isRemindersSnoozed({ snoozedUntil: '2026-12-28T12:00:00.000Z' }, now), false);

  const items = buildSmartReminders(
    { ...DEFAULT_REMINDER_PREFS, enabled: true, remindChecklists: true, remindLearning: false, remindRecords: true },
    {
      awarenessRead: 1,
      awarenessTotal: 5,
      platformReviewed: 1,
      platformTotal: 6,
      checklistDone: 5,
      checklistTotal: 15,
      evidenceStepsDone: 12,
      evidenceStepsTotal: 12,
      quizAttempts: 0,
      quizBestPercent: 0,
      gamesPlayed: 0,
      needsDetailRecordsCount: 2,
    }
  );

  assert.equal(items.length, 2);
  assert.equal(items[0].id, 'rem_checklist');
  assert.equal(items[1].id, 'rem_records');
});

test('helpSupportData covers all five support categories with valid helplines', () => {
  assert.equal(EMERGENCY_HELPLINES.length, 3);
  assert.deepEqual(
    EMERGENCY_HELPLINES.map((h) => h.number),
    ['112', '1930', '1091']
  );

  assert.equal(HELP_CATEGORIES.length, 5);
  const ids = new Set();
  for (const item of HELP_RESOURCES) {
    assert.ok(!ids.has(item.id), `Duplicate help resource id: ${item.id}`);
    ids.add(item.id);
    assert.ok(item.bullets.length >= 2, `Expected bullets for ${item.id}`);
  }
  for (const cat of HELP_CATEGORIES) {
    const count = HELP_RESOURCES.filter((r) => r.category === cat.key).length;
    assert.ok(count >= 2, `Expected >=2 resources in category ${cat.key}, got ${count}`);
  }
});

test('quiz and missing-proof datasets satisfy integrity invariants', () => {
  assert.equal(QUIZ_QUESTIONS.length, 12);
  const quizIds = new Set();
  for (const q of QUIZ_QUESTIONS) {
    assert.ok(!quizIds.has(q.id), `Duplicate quiz id: ${q.id}`);
    quizIds.add(q.id);
    assert.equal(q.options.length, 4);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
    assert.ok(q.explanation.trim().length > 10);
  }

  assert.equal(MISSING_PROOF_SCENARIOS.length, 5);
  for (const sc of MISSING_PROOF_SCENARIOS) {
    const missingCount = sc.candidates.filter((c) => c.isMissing).length;
    const presentCount = sc.candidates.filter((c) => !c.isMissing).length;
    assert.ok(missingCount >= 1, `Scenario ${sc.id} needs >=1 missing item`);
    assert.ok(presentCount >= 1, `Scenario ${sc.id} needs >=1 present item`);
  }
});

test('seed snapshot and storage keys support clean local-only privacy lifecycle', () => {
  const seed = createSeedSnapshot();
  assert.equal(seed.schemaVersion, 1);
  assert.equal(seed.preferences.vaultPin, null);
  assert.equal(seed.preferences.biometricLockEnabled, false);
  assert.equal(seed.preferences.onboardingCompleted, false);
  assert.ok(seed.contacts.length >= 2);
  assert.ok(seed.incidents.length >= 1);

  const keySet = new Set(SAFETRACE_STORAGE_KEYS.map((k) => k.key));
  assert.equal(keySet.size, SAFETRACE_STORAGE_KEYS.length);
  assert.equal(keySet.size, 8);
  assert.ok(keySet.has('@safetrace/state_v1'));
  assert.ok(keySet.has('@safetrace/reminders_v1'));
  assert.ok(keySet.has('@safetrace/quiz_stats_v1'));
  assert.ok(keySet.has('@safetrace/standalone_evidence_checklist_v1'));
});

test('reportExport escapes script tags and dangerous HTML characters', () => {
  const seed = createSeedSnapshot();
  const html = buildStructuredHtmlReport({
    incidents: [
      {
        ...seed.incidents[0],
        title: '<script>alert("xss")</script>',
        description: 'Payload <img src=x onerror=alert(1)> & "quote"',
      },
    ],
    profile: seed.profile,
    includeNotes: false,
    includeContactDetails: false,
  });
  assert.doesNotMatch(html, /<script>alert/);
  assert.match(html, /&lt;script&gt;alert\(&quot;xss&quot;\)&lt;\/script&gt;/);
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
});
