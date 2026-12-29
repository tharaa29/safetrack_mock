import React, { useCallback, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { MetricCard } from '../../components/MetricCard';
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
import {
  computeOverallActivityProgress,
  computeSafetyProgress,
} from '../../utils/dashboard';
import {
  analyzeRecordCompleteness,
  generateImprovementSuggestions,
} from '../../utils/results';
import type { ImprovementSuggestion } from '../../utils/results';

type Nav = NativeStackNavigationProp<RootStackParamList, 'ResultsDashboard'>;

interface StoredStats {
  awarenessRead: number;
  platformReviewed: number;
  evidenceStepsDone: number;
  checklistDone: number;
  quizAttempts: number;
  quizBestPercent: number;
  quizLastPercent: number | null;
  gamesPlayed: number;
  gameBestAccuracy: number;
}

const DEFAULT_STORED: StoredStats = {
  awarenessRead: 0,
  platformReviewed: 0,
  evidenceStepsDone: 0,
  checklistDone: 0,
  quizAttempts: 0,
  quizBestPercent: 0,
  quizLastPercent: null,
  gamesPlayed: 0,
  gameBestAccuracy: 0,
};

function parseLen(raw: string | null): number {
  if (!raw) return 0;
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.length : 0;
  } catch {
    return 0;
  }
}

export function ResultsDashboardScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { snapshot } = useSafeTrace();
  const [stored, setStored] = useState<StoredStats>(DEFAULT_STORED);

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
          try {
            const q = JSON.parse(map.get('@safetrace/quiz_stats_v1') || '{}');
            if (typeof q.attempts === 'number') quizAttempts = q.attempts;
            if (typeof q.bestPercent === 'number') quizBestPercent = q.bestPercent;
            if (typeof q.lastPercent === 'number') quizLastPercent = q.lastPercent;
          } catch {
            // ignore
          }

          let gamesPlayed = 0;
          let gameBestAccuracy = 0;
          try {
            const g = JSON.parse(map.get('@safetrace/missing_proof_stats_v1') || '{}');
            if (typeof g.gamesPlayed === 'number') gamesPlayed = g.gamesPlayed;
            if (typeof g.bestAccuracy === 'number') gameBestAccuracy = g.bestAccuracy;
          } catch {
            // ignore
          }

          setStored({
            awarenessRead: parseLen(map.get('@safetrace/awareness_read_v1') ?? null),
            platformReviewed: parseLen(map.get('@safetrace/platform_guides_reviewed_v1') ?? null),
            evidenceStepsDone: parseLen(map.get('@safetrace/evidence_checklist_v1') ?? null),
            checklistDone: parseLen(map.get('@safetrace/standalone_evidence_checklist_v1') ?? null),
            quizAttempts,
            quizBestPercent,
            quizLastPercent,
            gamesPlayed,
            gameBestAccuracy,
          });
        })
        .catch(() => undefined);

      return () => {
        active = false;
      };
    }, [])
  );

  const checklistTotal = useMemo(
    () => EVIDENCE_CHECKLIST_SECTIONS.reduce((sum, sec) => sum + sec.items.length, 0),
    []
  );
  const evidenceStepsTotal = useMemo(
    () => EVIDENCE_PHASES.reduce((sum, phase) => sum + phase.steps.length, 0),
    []
  );

  const readiness = useMemo(() => computeSafetyProgress(snapshot), [snapshot]);
  const recordQuality = useMemo(
    () => analyzeRecordCompleteness(snapshot.incidents),
    [snapshot.incidents]
  );

  const overall = useMemo(
    () =>
      computeOverallActivityProgress({
        awarenessRead: stored.awarenessRead,
        awarenessTotal: AWARENESS_MODULES.length,
        platformReviewed: stored.platformReviewed,
        platformTotal: PLATFORM_GUIDES.length,
        checklistDone: stored.checklistDone,
        checklistTotal,
        evidenceStepsDone: stored.evidenceStepsDone,
        evidenceStepsTotal,
        quizBestPercent: stored.quizBestPercent,
        gameBestPercent: stored.gameBestAccuracy,
        readinessPercent: readiness.percent,
      }),
    [stored, checklistTotal, evidenceStepsTotal, readiness.percent]
  );

  const suggestions = useMemo(
    () =>
      generateImprovementSuggestions({
        quizAttempts: stored.quizAttempts,
        quizBestPercent: stored.quizBestPercent,
        gamesPlayed: stored.gamesPlayed,
        gameBestPercent: stored.gameBestAccuracy,
        awarenessRead: stored.awarenessRead,
        awarenessTotal: AWARENESS_MODULES.length,
        platformReviewed: stored.platformReviewed,
        platformTotal: PLATFORM_GUIDES.length,
        checklistDone: stored.checklistDone,
        checklistTotal,
        recordAveragePercent: recordQuality.averagePercent,
        recordCount: snapshot.incidents.length,
        sosContactsCount: readiness.sosReadyContactsCount,
      }),
    [stored, checklistTotal, recordQuality.averagePercent, snapshot.incidents.length, readiness.sosReadyContactsCount]
  );

  const handleSuggestionPress = (target: ImprovementSuggestion['target']) => {
    if (target === 'ActivityTab') {
      navigation.navigate('MainTabs', { screen: 'ActivityTab' });
    } else {
      navigation.navigate(target);
    }
  };

  const handleShareSummary = async () => {
    const lines = [
      'SafeTrace Results Dashboard Summary',
      `Overall Activity Completion: ${overall.overallPercent}%`,
      `Quiz Best Score: ${stored.quizBestPercent}% (${stored.quizAttempts} attempt(s))`,
      `Missing Proof Best: ${stored.gameBestAccuracy}% (${stored.gamesPlayed} run(s))`,
      `Record Completeness Avg: ${recordQuality.averagePercent}% across ${snapshot.incidents.length} record(s)`,
      `Guides Completed: ${overall.guidesCompleted}/${overall.guidesTotal}`,
      `Evidence Checklist: ${stored.checklistDone}/${checklistTotal}`,
    ];
    try {
      await Share.share({
        title: 'SafeTrace Results Summary',
        message: lines.join('\n'),
      });
    } catch {
      // ignore
    }
  };

  const completedActivities = [
    {
      label: 'Awareness Lessons',
      status: `${stored.awarenessRead}/${AWARENESS_MODULES.length}`,
      done: stored.awarenessRead === AWARENESS_MODULES.length,
    },
    {
      label: 'Platform Guides',
      status: `${stored.platformReviewed}/${PLATFORM_GUIDES.length}`,
      done: stored.platformReviewed === PLATFORM_GUIDES.length,
    },
    {
      label: 'Evidence Checklist',
      status: `${stored.checklistDone}/${checklistTotal}`,
      done: stored.checklistDone === checklistTotal,
    },
    {
      label: 'Evidence Guide Steps',
      status: `${stored.evidenceStepsDone}/${evidenceStepsTotal}`,
      done: stored.evidenceStepsDone === evidenceStepsTotal,
    },
    {
      label: 'Interactive Safety Quiz',
      status: stored.quizAttempts > 0 ? `${stored.quizBestPercent}%` : 'Pending',
      done: stored.quizBestPercent >= 70,
    },
    {
      label: 'Spot the Missing Proof',
      status: stored.gamesPlayed > 0 ? `${stored.gameBestAccuracy}%` : 'Pending',
      done: stored.gameBestAccuracy >= 70,
    },
  ];

  const priorityTone = (priority: ImprovementSuggestion['priority']) =>
    priority === 'high' ? 'danger' : priority === 'medium' ? 'warning' : 'info';

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Results Dashboard"
        subtitle="Quiz scores, record quality & next steps"
        leftAction={{
          icon: 'arrow-back',
          label: 'Back',
          onPress: () => navigation.goBack(),
        }}
        rightAction={{
          icon: 'share-social-outline',
          label: 'Share results summary',
          onPress: handleShareSummary,
        }}
      />

      {/* Overall Summary Hero */}
      <SurfaceCard
        tone={overall.overallPercent >= 80 ? 'safe' : 'primary'}
        elevated={false}
        padding="lg"
      >
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, gap: 4 }}>
            <StatusBadge
              label={
                overall.overallPercent >= 80
                  ? 'HIGH READINESS'
                  : overall.overallPercent >= 45
                    ? 'SOLID PROGRESS'
                    : 'GETTING STARTED'
              }
              tone={overall.overallPercent >= 80 ? 'safe' : 'primary'}
              dot
            />
            <Text style={[typography.title, { color: colors.text }]}>
              Your Safety Results
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              A calm snapshot of your documentation habits and digital safety skills.
            </Text>
          </View>
          <View
            style={[
              styles.scoreRing,
              {
                backgroundColor: colors.surface,
                borderColor: overall.overallPercent >= 80 ? colors.safe : colors.primary,
              },
            ]}
          >
            <Text
              style={[
                typography.title,
                typography.tabular,
                { color: overall.overallPercent >= 80 ? colors.safe : colors.primary },
              ]}
            >
              {overall.overallPercent}%
            </Text>
            <Text style={[typography.micro, { color: colors.textMuted }]}>OVERALL</Text>
          </View>
        </View>
      </SurfaceCard>

      {/* Quiz & Record Metrics */}
      <View style={styles.metricsRow}>
        <MetricCard
          icon="trophy"
          label="Quiz Performance"
          value={`${stored.quizBestPercent}%`}
          subtitle={
            stored.quizAttempts > 0
              ? `${stored.quizAttempts} attempt(s) · Last ${stored.quizLastPercent ?? stored.quizBestPercent}%`
              : 'Not taken yet'
          }
          tone="safe"
          onPress={() => navigation.navigate('Quiz')}
        />
        <MetricCard
          icon="document-text"
          label="Record Completeness"
          value={`${recordQuality.averagePercent}%`}
          subtitle={`${recordQuality.strongCount}/${snapshot.incidents.length} strong`}
          tone={recordQuality.averagePercent >= 80 ? 'primary' : 'warning'}
          onPress={() => navigation.navigate('MainTabs', { screen: 'ActivityTab' })}
        />
      </View>

      {/* Record Completeness Breakdown */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Record Completeness"
          actionLabel="New Record"
          onActionPress={() => navigation.navigate('RecordBuilder')}
        />
        <SurfaceCard padding="md">
          {recordQuality.records.length === 0 ? (
            <Text style={[typography.body, { color: colors.textMuted, textAlign: 'center' }]}>
              No saved records yet. Create one in the Guided Record Builder to see its quality score.
            </Text>
          ) : (
            recordQuality.records.slice(0, 4).map((rec, idx) => (
              <Pressable
                key={rec.id}
                onPress={() => navigation.navigate('IncidentDetail', { incidentId: rec.id })}
                style={({ pressed }) => [
                  styles.recRow,
                  idx > 0 && {
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: colors.border,
                    paddingTop: spacing.md,
                  },
                  { opacity: pressed ? 0.72 : 1 },
                ]}
              >
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={styles.rowBetween}>
                    <Text style={[typography.bodyStrong, { color: colors.text, flex: 1 }]} numberOfLines={1}>
                      {rec.title}
                    </Text>
                    <Text
                      style={[
                        typography.caption,
                        typography.tabular,
                        {
                          color: rec.percent >= 80 ? colors.safe : colors.warning,
                          fontWeight: '700',
                        },
                      ]}
                    >
                      {rec.percent}%
                    </Text>
                  </View>
                  <View style={[styles.barTrack, { backgroundColor: colors.surfaceMuted }]}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${Math.max(rec.percent, 8)}%`,
                          backgroundColor: rec.percent >= 80 ? colors.safe : colors.warning,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[typography.micro, { color: colors.textMuted }]}>
                    {rec.missing.length === 0
                      ? 'COMPLETE RECORD'
                      : `ADD: ${rec.missing.slice(0, 2).join(', ').toUpperCase()}`}
                  </Text>
                </View>
              </Pressable>
            ))
          )}
        </SurfaceCard>
      </View>

      {/* Completed Activities */}
      <View style={styles.sectionBlock}>
        <SectionHeader title="Completed Activities" />
        <SurfaceCard padding="md">
          {completedActivities.map((act, idx) => (
            <View
              key={act.label}
              style={[
                styles.actRow,
                idx > 0 && {
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: colors.border,
                  paddingTop: spacing.sm + 2,
                },
              ]}
            >
              <Ionicons
                name={act.done ? 'checkmark-circle' : 'ellipse-outline'}
                size={20}
                color={act.done ? colors.safe : colors.textMuted}
              />
              <Text style={[typography.bodyStrong, { color: colors.text, flex: 1 }]}>
                {act.label}
              </Text>
              <StatusBadge label={act.status} tone={act.done ? 'safe' : 'neutral'} />
            </View>
          ))}
        </SurfaceCard>
      </View>

      {/* Personalized Improvement Suggestions */}
      <View style={styles.sectionBlock}>
        <SectionHeader title="Improvement Suggestions" />
        {suggestions.length === 0 ? (
          <SurfaceCard tone="safe" elevated={false} padding="md">
            <Text style={[typography.bodyStrong, { color: colors.safe, textAlign: 'center' }]}>
              Amazing job! Every core SafeTrace milestone looks strong right now.
            </Text>
          </SurfaceCard>
        ) : (
          <View style={styles.suggestionsStack}>
            {suggestions.map((sug) => (
              <SurfaceCard key={sug.id} padding="md">
                <View style={styles.rowBetween}>
                  <Text style={[typography.subheading, { color: colors.text, flex: 1 }]}>
                    {sug.title}
                  </Text>
                  <StatusBadge
                    label={sug.priority.toUpperCase()}
                    tone={priorityTone(sug.priority)}
                  />
                </View>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  {sug.description}
                </Text>
                <PrimaryButton
                  label={sug.actionLabel}
                  variant="secondary"
                  icon="arrow-forward"
                  onPress={() => handleSuggestionPress(sug.target)}
                  fullWidth
                />
              </SurfaceCard>
            ))}
          </View>
        )}
      </View>

      <PrimaryButton
        label="Export PDF / Text Incident Report"
        icon="document-attach-outline"
        fullWidth
        onPress={() => navigation.navigate('ExportReport', {})}
      />
      <PrimaryButton
        label="Share Results Summary"
        variant="secondary"
        icon="share-social-outline"
        fullWidth
        onPress={handleShareSummary}
      />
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
  metricsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  recRow: {
    gap: 4,
  },
  barTrack: {
    width: '100%',
    height: 7,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  barFill: {
    height: 7,
    borderRadius: radius.pill,
  },
  actRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  suggestionsStack: {
    gap: spacing.md,
  },
});
