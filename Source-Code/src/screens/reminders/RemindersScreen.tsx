import React, { useCallback, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SectionHeader } from '../../components/SectionHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import { AWARENESS_MODULES } from '../../data/awarenessModules';
import { EVIDENCE_CHECKLIST_SECTIONS } from '../../data/evidenceChecklistData';
import { EVIDENCE_PHASES } from '../../data/evidenceGuideData';
import { PLATFORM_GUIDES } from '../../data/platformGuidesData';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';
import { formatDateTime } from '../../utils/format';
import {
  buildSmartReminders,
  DEFAULT_REMINDER_PREFS,
  getFrequencyLabel,
  getTimeLabel,
  isRemindersSnoozed,
  REMINDERS_STORAGE_KEY,
} from '../../utils/reminders';
import type {
  ReminderFrequency,
  ReminderPreferences,
  ReminderSnapshotInput,
  SmartReminderItem,
} from '../../utils/reminders';
import { analyzeRecordCompleteness } from '../../utils/results';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Reminders'>;

const FREQUENCIES: ReminderFrequency[] = ['daily', 'every_3_days', 'weekly'];
const TIMES: Array<ReminderPreferences['preferredTime']> = ['09:00', '14:00', '19:00'];

function parseLen(raw: string | null): number {
  if (!raw) return 0;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

export function RemindersScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { snapshot } = useSafeTrace();

  const [prefs, setPrefs] = useState<ReminderPreferences>(DEFAULT_REMINDER_PREFS);
  const [notice, setNotice] = useState('');
  const [statsInput, setStatsInput] = useState<ReminderSnapshotInput>({
    awarenessRead: 0,
    awarenessTotal: AWARENESS_MODULES.length,
    platformReviewed: 0,
    platformTotal: PLATFORM_GUIDES.length,
    checklistDone: 0,
    checklistTotal: EVIDENCE_CHECKLIST_SECTIONS.reduce((sum, s) => sum + s.items.length, 0),
    evidenceStepsDone: 0,
    evidenceStepsTotal: EVIDENCE_PHASES.reduce((sum, p) => sum + p.steps.length, 0),
    quizAttempts: 0,
    quizBestPercent: 0,
    gamesPlayed: 0,
    needsDetailRecordsCount: 0,
  });

  useFocusEffect(
    useCallback(() => {
      let active = true;
      AsyncStorage.multiGet([
        REMINDERS_STORAGE_KEY,
        '@safetrace/awareness_read_v1',
        '@safetrace/platform_guides_reviewed_v1',
        '@safetrace/standalone_evidence_checklist_v1',
        '@safetrace/evidence_checklist_v1',
        '@safetrace/quiz_stats_v1',
        '@safetrace/missing_proof_stats_v1',
      ])
        .then((pairs) => {
          if (!active) return;
          const map = new Map(pairs);

          const savedPrefsRaw = map.get(REMINDERS_STORAGE_KEY);
          if (savedPrefsRaw) {
            try {
              const parsed = JSON.parse(savedPrefsRaw) as Partial<ReminderPreferences>;
              setPrefs({ ...DEFAULT_REMINDER_PREFS, ...parsed });
            } catch {
              // ignore
            }
          }

          let quizAttempts = 0;
          let quizBestPercent = 0;
          try {
            const q = JSON.parse(map.get('@safetrace/quiz_stats_v1') || '{}');
            if (typeof q.attempts === 'number') quizAttempts = q.attempts;
            if (typeof q.bestPercent === 'number') quizBestPercent = q.bestPercent;
          } catch {
            // ignore
          }

          let gamesPlayed = 0;
          try {
            const g = JSON.parse(map.get('@safetrace/missing_proof_stats_v1') || '{}');
            if (typeof g.gamesPlayed === 'number') gamesPlayed = g.gamesPlayed;
          } catch {
            // ignore
          }

          const quality = analyzeRecordCompleteness(snapshot.incidents);

          setStatsInput({
            awarenessRead: parseLen(map.get('@safetrace/awareness_read_v1') ?? null),
            awarenessTotal: AWARENESS_MODULES.length,
            platformReviewed: parseLen(map.get('@safetrace/platform_guides_reviewed_v1') ?? null),
            platformTotal: PLATFORM_GUIDES.length,
            checklistDone: parseLen(
              map.get('@safetrace/standalone_evidence_checklist_v1') ?? null
            ),
            checklistTotal: EVIDENCE_CHECKLIST_SECTIONS.reduce(
              (sum, s) => sum + s.items.length,
              0
            ),
            evidenceStepsDone: parseLen(map.get('@safetrace/evidence_checklist_v1') ?? null),
            evidenceStepsTotal: EVIDENCE_PHASES.reduce((sum, p) => sum + p.steps.length, 0),
            quizAttempts,
            quizBestPercent,
            gamesPlayed,
            needsDetailRecordsCount: quality.needsDetailCount,
          });
        })
        .catch(() => undefined);

      return () => {
        active = false;
      };
    }, [snapshot.incidents])
  );

  const persistPrefs = (next: ReminderPreferences, feedback?: string) => {
    setPrefs(next);
    AsyncStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
    if (feedback) {
      setNotice(feedback);
      setTimeout(() => setNotice(''), 2200);
    }
  };

  const snoozed = isRemindersSnoozed(prefs);

  const reminders = useMemo(
    () => buildSmartReminders(prefs, statsInput),
    [prefs, statsInput]
  );

  const handleSnooze24h = () => {
    const until = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    persistPrefs({ ...prefs, snoozedUntil: until }, 'Reminders snoozed for 24 hours.');
  };

  const handleClearSnooze = () => {
    persistPrefs({ ...prefs, snoozedUntil: null }, 'Reminders resumed.');
  };

  const handleOpenTarget = (target: SmartReminderItem['target']) => {
    if (target === 'ActivityTab') {
      navigation.navigate('MainTabs', { screen: 'ActivityTab' });
    } else {
      navigation.navigate(target);
    }
  };

  const getTonePalette = (tone: SmartReminderItem['tone']) =>
    ({
      primary: { bg: colors.primarySoft, fg: colors.primary },
      safe: { bg: colors.safeSoft, fg: colors.safe },
      warning: { bg: colors.warningSoft, fg: colors.warning },
      info: { bg: colors.infoSoft, fg: colors.info },
    })[tone];

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Reminders"
        subtitle="Optional gentle nudges on your terms"
        leftAction={{
          icon: 'arrow-back',
          label: 'Back',
          onPress: () => navigation.goBack(),
        }}
      />

      {/* Master Toggle Hero */}
      <SurfaceCard
        tone={prefs.enabled ? 'safe' : 'muted'}
        elevated={false}
        padding="lg"
      >
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, gap: 4 }}>
            <StatusBadge
              label={
                !prefs.enabled
                  ? 'OPTIONAL · OFF'
                  : snoozed
                    ? 'SNOOZED'
                    : `${getFrequencyLabel(prefs.frequency).toUpperCase()} · ${getTimeLabel(prefs.preferredTime)}`
              }
              tone={!prefs.enabled ? 'neutral' : snoozed ? 'warning' : 'safe'}
              icon={prefs.enabled ? 'notifications-outline' : 'notifications-off-outline'}
            />
            <Text style={[typography.heading, { color: colors.text }]}>
              Gentle Learning Reminders
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              Stay softly prompted to review unfinished checklists and short safety lessons —
              stored locally with discreet wording.
            </Text>
          </View>
          <Switch
            value={prefs.enabled}
            onValueChange={(value) =>
              persistPrefs(
                { ...prefs, enabled: value, snoozedUntil: null },
                value ? 'Optional reminders enabled.' : 'Reminders turned off.'
              )
            }
          />
        </View>

        {prefs.enabled && snoozed && prefs.snoozedUntil ? (
          <View style={styles.snoozeBanner}>
            <Text style={[typography.caption, { color: colors.warning, flex: 1 }]}>
              Paused until {formatDateTime(prefs.snoozedUntil)}
            </Text>
            <Pressable onPress={handleClearSnooze}>
              <Text style={[typography.caption, { color: colors.primary, fontWeight: '700' }]}>
                Resume Now
              </Text>
            </Pressable>
          </View>
        ) : null}
      </SurfaceCard>

      {notice ? (
        <SurfaceCard tone="safe" elevated={false} padding="sm">
          <Text style={[typography.caption, { color: colors.safe, fontWeight: '700', textAlign: 'center' }]}>
            {notice}
          </Text>
        </SurfaceCard>
      ) : null}

      {/* Schedule & Focus Preferences */}
      <SurfaceCard padding="lg">
        <Text style={[typography.subheading, { color: colors.text }]}>Schedule Preferences</Text>

        <Text style={[typography.caption, { color: colors.textMuted }]}>Frequency</Text>
        <View style={styles.chipRow}>
          {FREQUENCIES.map((freq) => {
            const active = prefs.frequency === freq;
            return (
              <Pressable
                key={freq}
                onPress={() => persistPrefs({ ...prefs, frequency: freq })}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.surfaceMuted,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    typography.caption,
                    { color: active ? colors.textInverse : colors.text },
                  ]}
                >
                  {getFrequencyLabel(freq)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.xs }]}>
          Preferred Time
        </Text>
        <View style={styles.chipRow}>
          {TIMES.map((time) => {
            const active = prefs.preferredTime === time;
            return (
              <Pressable
                key={time}
                onPress={() => persistPrefs({ ...prefs, preferredTime: time })}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.surfaceMuted,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    typography.caption,
                    { color: active ? colors.textInverse : colors.text },
                  ]}
                >
                  {getTimeLabel(time)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.toggleRow, styles.divider, { borderTopColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>Learning Activities</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Awareness lessons, platform guides, quiz & practice activity
            </Text>
          </View>
          <Switch
            value={prefs.remindLearning}
            onValueChange={(value) => persistPrefs({ ...prefs, remindLearning: value })}
          />
        </View>

        <View style={[styles.toggleRow, styles.divider, { borderTopColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>Unfinished Checklists</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Evidence checklist & 4-step preservation walkthrough
            </Text>
          </View>
          <Switch
            value={prefs.remindChecklists}
            onValueChange={(value) => persistPrefs({ ...prefs, remindChecklists: value })}
          />
        </View>

        <View style={[styles.toggleRow, styles.divider, { borderTopColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>Saved Records Review</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Gentle nudge when logs are missing links, handles, or notes
            </Text>
          </View>
          <Switch
            value={prefs.remindRecords}
            onValueChange={(value) => persistPrefs({ ...prefs, remindRecords: value })}
          />
        </View>
      </SurfaceCard>

      {/* Active Reminder Queue */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title={`Suggested Check-Ins (${reminders.length})`}
          actionLabel={prefs.enabled && !snoozed ? 'Snooze 24h' : undefined}
          onActionPress={prefs.enabled && !snoozed ? handleSnooze24h : undefined}
        />

        {reminders.length === 0 ? (
          <SurfaceCard tone="safe" elevated={false} padding="lg">
            <View style={{ alignItems: 'center', gap: spacing.xs }}>
              <Ionicons name="checkmark-circle" size={28} color={colors.safe} />
              <Text style={[typography.subheading, { color: colors.text }]}>
                You&apos;re All Caught Up
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center' }]}>
                No unfinished reminders match your current toggles right now.
              </Text>
            </View>
          </SurfaceCard>
        ) : (
          <View style={styles.listStack}>
            {reminders.map((item) => {
              const palette = getTonePalette(item.tone);
              return (
                <SurfaceCard key={item.id} padding="md">
                  <View style={styles.rowBetween}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                      <View
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 15,
                          backgroundColor: palette.bg,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Ionicons
                          name={
                            item.category === 'checklist'
                              ? 'checkbox-outline'
                              : item.category === 'record'
                                ? 'document-text-outline'
                                : 'school-outline'
                          }
                          size={15}
                          color={palette.fg}
                        />
                      </View>
                      <StatusBadge label={item.category.toUpperCase()} tone={item.tone} />
                    </View>
                  </View>
                  <Text style={[typography.subheading, { color: colors.text }]}>
                    {item.title}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    {item.message}
                  </Text>
                  <PrimaryButton
                    label={item.actionLabel}
                    variant="secondary"
                    icon="arrow-forward"
                    onPress={() => handleOpenTarget(item.target)}
                    fullWidth
                  />
                </SurfaceCard>
              );
            })}
          </View>
        )}
      </View>

      {/* Privacy Note */}
      <SurfaceCard tone="muted" elevated={false} padding="md" style={styles.noteRow}>
        <Ionicons name="lock-closed-outline" size={18} color={colors.textMuted} />
        <Text style={[typography.caption, { color: colors.textMuted, flex: 1 }]}>
          Reminders stay private and in-app only — SafeTrace never reveals sensitive harassment
          details on a shared lock screen.
        </Text>
      </SurfaceCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionBlock: {
    gap: spacing.md,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  snoozeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  chipRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm + 1,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  divider: {
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  listStack: {
    gap: spacing.md,
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
