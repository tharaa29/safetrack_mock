import React, { useCallback, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { MetricCard } from '../../components/MetricCard';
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
import type { MainTabParamList, RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';
import {
  computeOverallActivityProgress,
  computeSafetyProgress,
} from '../../utils/dashboard';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'ProgressTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

interface TrackedStats {
  awarenessRead: number;
  platformReviewed: number;
  evidenceStepsDone: number;
  checklistDone: number;
  quizAttempts: number;
  quizBestPercent: number;
  quizLastPercent: number | null;
  gamesPlayed: number;
  gamePerfectRounds: number;
  gameBestAccuracy: number;
}

const DEFAULT_STATS: TrackedStats = {
  awarenessRead: 0,
  platformReviewed: 0,
  evidenceStepsDone: 0,
  checklistDone: 0,
  quizAttempts: 0,
  quizBestPercent: 0,
  quizLastPercent: null,
  gamesPlayed: 0,
  gamePerfectRounds: 0,
  gameBestAccuracy: 0,
};

function safeArrayLength(raw: string | null): number {
  if (!raw) return 0;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

export function ProgressScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { snapshot, latestPoint } = useSafeTrace();
  const [tracked, setTracked] = useState<TrackedStats>(DEFAULT_STATS);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      AsyncStorage.multiGet([
        '@safetrace/awareness_read_v1',
        '@safetrace/platform_guides_reviewed_v1',
        '@safetrace/evidence_checklist_v1',
        '@safetrace/standalone_evidence_checklist_v1',
        '@safetrace/quiz_stats_v1',
        '@safetrace/missing_proof_stats_v1',
      ])
        .then((pairs) => {
          if (!active) return;
          const map = new Map(pairs);

          let quizAttempts = 0;
          let quizBestPercent = 0;
          let quizLastPercent: number | null = null;
          const quizRaw = map.get('@safetrace/quiz_stats_v1');
          if (quizRaw) {
            try {
              const q = JSON.parse(quizRaw);
              if (typeof q.attempts === 'number') quizAttempts = q.attempts;
              if (typeof q.bestPercent === 'number') quizBestPercent = q.bestPercent;
              if (typeof q.lastPercent === 'number') quizLastPercent = q.lastPercent;
            } catch {
              // ignore malformed stats
            }
          }

          let gamesPlayed = 0;
          let gamePerfectRounds = 0;
          let gameBestAccuracy = 0;
          const gameRaw = map.get('@safetrace/missing_proof_stats_v1');
          if (gameRaw) {
            try {
              const g = JSON.parse(gameRaw);
              if (typeof g.gamesPlayed === 'number') gamesPlayed = g.gamesPlayed;
              if (typeof g.perfectRounds === 'number') gamePerfectRounds = g.perfectRounds;
              if (typeof g.bestAccuracy === 'number') gameBestAccuracy = g.bestAccuracy;
            } catch {
              // ignore malformed stats
            }
          }

          setTracked({
            awarenessRead: safeArrayLength(map.get('@safetrace/awareness_read_v1') ?? null),
            platformReviewed: safeArrayLength(
              map.get('@safetrace/platform_guides_reviewed_v1') ?? null
            ),
            evidenceStepsDone: safeArrayLength(
              map.get('@safetrace/evidence_checklist_v1') ?? null
            ),
            checklistDone: safeArrayLength(
              map.get('@safetrace/standalone_evidence_checklist_v1') ?? null
            ),
            quizAttempts,
            quizBestPercent,
            quizLastPercent,
            gamesPlayed,
            gamePerfectRounds,
            gameBestAccuracy,
          });
        })
        .catch(() => undefined);

      return () => {
        active = false;
      };
    }, [])
  );

  const readiness = useMemo(() => computeSafetyProgress(snapshot), [snapshot]);

  const evidenceStepsTotal = useMemo(
    () => EVIDENCE_PHASES.reduce((sum, phase) => sum + phase.steps.length, 0),
    []
  );
  const checklistTotal = useMemo(
    () => EVIDENCE_CHECKLIST_SECTIONS.reduce((sum, sec) => sum + sec.items.length, 0),
    []
  );

  const activitySummary = useMemo(
    () =>
      computeOverallActivityProgress({
        awarenessRead: tracked.awarenessRead,
        awarenessTotal: AWARENESS_MODULES.length,
        platformReviewed: tracked.platformReviewed,
        platformTotal: PLATFORM_GUIDES.length,
        checklistDone: tracked.checklistDone,
        checklistTotal,
        evidenceStepsDone: tracked.evidenceStepsDone,
        evidenceStepsTotal,
        quizBestPercent: tracked.quizBestPercent,
        gameBestPercent: tracked.gameBestAccuracy,
        readinessPercent: readiness.percent,
      }),
    [tracked, checklistTotal, evidenceStepsTotal, readiness.percent]
  );

  const totalIncidents = snapshot.incidents.length;
  const openCount = snapshot.incidents.filter((i) => i.status === 'open').length;
  const monitoringCount = snapshot.incidents.filter((i) => i.status === 'monitoring').length;
  const resolvedCount = snapshot.incidents.filter((i) => i.status === 'resolved').length;

  const activityBars = [
    {
      label: 'Awareness Lessons',
      detail: `${tracked.awarenessRead}/${AWARENESS_MODULES.length} completed`,
      percent: activitySummary.awarenessPercent,
      color: colors.primary,
      onPress: () => navigation.navigate('Awareness'),
    },
    {
      label: 'Platform Guides',
      detail: `${tracked.platformReviewed}/${PLATFORM_GUIDES.length} reviewed`,
      percent: activitySummary.platformPercent,
      color: colors.info,
      onPress: () => navigation.navigate('PlatformGuides'),
    },
    {
      label: 'Evidence Checklist',
      detail: `${tracked.checklistDone}/${checklistTotal} checked`,
      percent: activitySummary.checklistPercent,
      color: colors.safe,
      onPress: () => navigation.navigate('EvidenceChecklist'),
    },
    {
      label: 'Evidence Guide Steps',
      detail: `${tracked.evidenceStepsDone}/${evidenceStepsTotal} completed`,
      percent: activitySummary.evidenceStepsPercent,
      color: colors.warning,
      onPress: () => navigation.navigate('EvidenceGuide'),
    },
    {
      label: 'Interactive Safety Quiz',
      detail:
        tracked.quizAttempts > 0
          ? `Best ${tracked.quizBestPercent}% · ${tracked.quizAttempts} attempt(s)`
          : 'Not started yet',
      percent: tracked.quizBestPercent,
      color: colors.safe,
      onPress: () => navigation.navigate('Quiz'),
    },
    {
      label: 'Spot the Missing Proof',
      detail:
        tracked.gamesPlayed > 0
          ? `Best ${tracked.gameBestAccuracy}% · ${tracked.gamesPlayed} run(s)`
          : 'Not started yet',
      percent: tracked.gameBestAccuracy,
      color: colors.danger,
      onPress: () => navigation.navigate('MissingProofGame'),
    },
  ];

  const statusBars = [
    { label: 'Open', count: openCount, color: colors.warning },
    { label: 'Monitoring', count: monitoringCount, color: colors.info },
    { label: 'Resolved', count: resolvedCount, color: colors.safe },
  ];

  const handleMilestonePress = (stepId: string) => {
    if (stepId === 'contact') navigation.navigate('Circle');
    else if (stepId === 'profile') navigation.navigate('Settings');
    else if (stepId === 'incident') navigation.navigate('RecordBuilder');
    else if (stepId === 'checkpoint') navigation.navigate('Trace');
    else navigation.navigate('Trips');
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Progress"
        subtitle="Completed guides, quiz scores & saved records"
        rightAction={{
          icon: 'person-circle-outline',
          label: 'Open profile and settings',
          onPress: () => navigation.navigate('Settings'),
        }}
      />

      {/* Overall Activity Completion Hero */}
      <SurfaceCard
        tone={activitySummary.overallPercent >= 80 ? 'safe' : 'primary'}
        elevated={false}
        padding="lg"
      >
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, gap: 4 }}>
            <StatusBadge
              label={
                activitySummary.overallPercent >= 100
                  ? 'ALL ACTIVITIES COMPLETE'
                  : 'OVERALL PROGRESS'
              }
              tone={activitySummary.overallPercent >= 80 ? 'safe' : 'primary'}
              dot
            />
            <Text style={[typography.title, { color: colors.text }]}>
              Activity Completion
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              Combined across guides, checklists, quizzes, and saved safety records.
            </Text>
          </View>
          <View
            style={[
              styles.scoreRing,
              {
                backgroundColor: colors.surface,
                borderColor:
                  activitySummary.overallPercent >= 80 ? colors.safe : colors.primary,
              },
            ]}
          >
            <Text
              style={[
                typography.title,
                typography.tabular,
                {
                  color:
                    activitySummary.overallPercent >= 80 ? colors.safe : colors.primary,
                },
              ]}
            >
              {activitySummary.overallPercent}%
            </Text>
            <Text style={[typography.micro, { color: colors.textMuted }]}>TOTAL</Text>
          </View>
        </View>

        <View style={[styles.progressTrack, { backgroundColor: colors.surface }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${
                  activitySummary.overallPercent > 0
                    ? Math.max(activitySummary.overallPercent, 6)
                    : 0
                }%`,
                backgroundColor:
                  activitySummary.overallPercent >= 80 ? colors.safe : colors.primary,
              },
            ]}
          />
        </View>
      </SurfaceCard>

      {/* 2x2 Key Stats Grid */}
      <View style={styles.metricsRow}>
        <MetricCard
          icon="book"
          label="Guides Read"
          value={`${activitySummary.guidesCompleted}/${activitySummary.guidesTotal}`}
          subtitle="Lessons & platforms"
          tone="primary"
          onPress={() => navigation.navigate('GuidesTab')}
        />
        <MetricCard
          icon="trophy"
          label="Quiz Best"
          value={`${tracked.quizBestPercent}%`}
          subtitle={
            tracked.quizLastPercent !== null
              ? `Last: ${tracked.quizLastPercent}% · ${tracked.quizAttempts} run(s)`
              : 'Tap to take quiz'
          }
          tone="safe"
          onPress={() => navigation.navigate('Quiz')}
        />
      </View>

      <View style={styles.metricsRow}>
        <MetricCard
          icon="document-text"
          label="Saved Records"
          value={`${totalIncidents}`}
          subtitle={`${resolvedCount} resolved`}
          tone="warning"
          onPress={() => navigation.navigate('ActivityTab')}
        />
        <MetricCard
          icon="search-circle"
          label="Missing Proof"
          value={`${tracked.gameBestAccuracy}%`}
          subtitle={`${tracked.gamePerfectRounds} perfect round(s)`}
          tone="info"
          onPress={() => navigation.navigate('MissingProofGame')}
        />
      </View>

      {/* Activity Completion Percentages */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Activity Completion"
          actionLabel="Full Results"
          onActionPress={() => navigation.navigate('ResultsDashboard')}
        />
        <SurfaceCard padding="lg">
          {activityBars.map((bar, idx) => (
            <Pressable
              key={bar.label}
              onPress={bar.onPress}
              style={({ pressed }) => [
                styles.barGroup,
                idx > 0 && {
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: colors.border,
                  paddingTop: spacing.md,
                },
                { opacity: pressed ? 0.72 : 1 },
              ]}
            >
              <View style={styles.rowBetween}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[typography.bodyStrong, { color: colors.text }]}>{bar.label}</Text>
                  <Text style={[typography.caption, { color: colors.textMuted }]}>
                    {bar.detail}
                  </Text>
                </View>
                <Text style={[typography.subheading, typography.tabular, { color: bar.color }]}>
                  {bar.percent}%
                </Text>
              </View>
              <View style={[styles.barTrack, { backgroundColor: colors.surfaceMuted }]}>
                <View
                  style={[
                    styles.barFill,
                    {
                      width: `${bar.percent > 0 ? Math.max(bar.percent, 6) : 0}%`,
                      backgroundColor: bar.color,
                    },
                  ]}
                />
              </View>
            </Pressable>
          ))}
        </SurfaceCard>
      </View>

      {/* Readiness Checklist */}
      <View style={styles.sectionBlock}>
        <SectionHeader title={`Safety Readiness (${readiness.percent}%)`} />
        <SurfaceCard padding="md">
          {readiness.steps.map((step, index) => (
            <Pressable
              key={step.id}
              onPress={() => handleMilestonePress(step.id)}
              style={({ pressed }) => [
                styles.stepRow,
                index > 0 && {
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: colors.border,
                  paddingTop: spacing.md,
                },
                { opacity: pressed ? 0.72 : 1 },
              ]}
            >
              <View
                style={[
                  styles.checkCircle,
                  {
                    backgroundColor: step.completed ? colors.safeSoft : colors.surfaceMuted,
                    borderColor: step.completed ? colors.safe : colors.borderStrong,
                  },
                ]}
              >
                <Ionicons
                  name={step.completed ? 'checkmark' : 'ellipse-outline'}
                  size={16}
                  color={step.completed ? colors.safe : colors.textMuted}
                />
              </View>
              <Text
                style={[
                  typography.bodyStrong,
                  {
                    color: step.completed ? colors.textSecondary : colors.text,
                    flex: 1,
                    textDecorationLine: step.completed ? 'line-through' : 'none',
                  },
                ]}
              >
                {step.label}
              </Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
            </Pressable>
          ))}
        </SurfaceCard>
      </View>

      {/* Documentation Breakdown */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Saved Record Status"
          actionLabel="View Activity"
          onActionPress={() => navigation.navigate('ActivityTab')}
        />
        <SurfaceCard padding="lg">
          {statusBars.map((bar) => {
            const ratio = totalIncidents > 0 ? Math.round((bar.count / totalIncidents) * 100) : 0;
            return (
              <View key={bar.label} style={styles.barGroup}>
                <View style={styles.rowBetween}>
                  <Text style={[typography.bodyStrong, { color: colors.text }]}>{bar.label}</Text>
                  <Text style={[typography.caption, typography.tabular, { color: colors.textMuted }]}>
                    {bar.count} ({ratio}%)
                  </Text>
                </View>
                <View style={[styles.barTrack, { backgroundColor: colors.surfaceMuted }]}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${bar.count > 0 ? Math.max(ratio, 6) : 0}%`,
                        backgroundColor: bar.color,
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </SurfaceCard>
      </View>

      {/* Safety Tools Hub */}
      <View style={styles.sectionBlock}>
        <SectionHeader title="Quick Launch" />
        <View style={styles.toolsList}>
          <SurfaceCard padding="md" onPress={() => navigation.navigate('RecordBuilder')} style={styles.toolRow}>
            <View style={[styles.toolIcon, { backgroundColor: colors.primarySoft }]}>
              <Ionicons name="document-text-outline" size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyStrong, { color: colors.text }]}>Guided Record Builder</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Build a structured record near {latestPoint.label}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </SurfaceCard>

          <SurfaceCard padding="md" onPress={() => navigation.navigate('Trace')} style={styles.toolRow}>
            <View style={[styles.toolIcon, { backgroundColor: colors.infoSoft }]}>
              <Ionicons name="navigate-circle-outline" size={22} color={colors.info} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyStrong, { color: colors.text }]}>Live Trace Map</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                {snapshot.tracePoints.length} breadcrumb pin(s) saved offline
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </SurfaceCard>

          <SurfaceCard padding="md" onPress={() => navigation.navigate('Circle')} style={styles.toolRow}>
            <View style={[styles.toolIcon, { backgroundColor: colors.safeSoft }]}>
              <Ionicons name="people-outline" size={22} color={colors.safe} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyStrong, { color: colors.text }]}>Safety Circle</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                {snapshot.contacts.length} contact(s) · {readiness.sosReadyContactsCount} SOS-ready
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </SurfaceCard>

          <SurfaceCard padding="md" onPress={() => navigation.navigate('Reminders')} style={styles.toolRow}>
            <View style={[styles.toolIcon, { backgroundColor: colors.warningSoft }]}>
              <Ionicons name="notifications-outline" size={22} color={colors.warning} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyStrong, { color: colors.text }]}>Learning & Checklist Reminders</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Optional gentle nudges for unfinished steps
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </SurfaceCard>
        </View>
      </View>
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
  scoreRing: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: {
    width: '100%',
    height: 10,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: 10,
    borderRadius: radius.pill,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  checkCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barGroup: {
    gap: 6,
  },
  barTrack: {
    width: '100%',
    height: 8,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  barFill: {
    height: 8,
    borderRadius: radius.pill,
  },
  toolsList: {
    gap: spacing.md,
  },
  toolRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  toolIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
