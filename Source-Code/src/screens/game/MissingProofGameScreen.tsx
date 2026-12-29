import React, { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SectionHeader } from '../../components/SectionHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import {
  evaluateMissingProofSelection,
  MISSING_PROOF_SCENARIOS,
} from '../../data/missingProofData';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList, 'MissingProofGame'>;
type Phase = 'intro' | 'playing' | 'results';

interface GameStats {
  gamesPlayed: number;
  perfectRounds: number;
  bestAccuracy: number;
}

const STATS_KEY = '@safetrace/missing_proof_stats_v1';

export function MissingProofGameScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { latestPoint } = useSafeTrace();

  const [phase, setPhase] = useState<Phase>('intro');
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [roundScores, setRoundScores] = useState<Array<{ id: string; percent: number; perfect: boolean }>>([]);
  const [stats, setStats] = useState<GameStats>({
    gamesPlayed: 0,
    perfectRounds: 0,
    bestAccuracy: 0,
  });

  useEffect(() => {
    AsyncStorage.getItem(STATS_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<GameStats>;
        setStats({
          gamesPlayed: typeof parsed.gamesPlayed === 'number' ? parsed.gamesPlayed : 0,
          perfectRounds: typeof parsed.perfectRounds === 'number' ? parsed.perfectRounds : 0,
          bestAccuracy: typeof parsed.bestAccuracy === 'number' ? parsed.bestAccuracy : 0,
        });
      })
      .catch(() => undefined);
  }, []);

  const currentScenario = MISSING_PROOF_SCENARIOS[scenarioIndex] ?? MISSING_PROOF_SCENARIOS[0];

  const evaluation = useMemo(
    () => evaluateMissingProofSelection(currentScenario, selectedIds),
    [currentScenario, selectedIds]
  );

  const startGame = () => {
    setScenarioIndex(0);
    setSelectedIds([]);
    setChecked(false);
    setRoundScores([]);
    setPhase('playing');
  };

  const toggleCandidate = (id: string) => {
    if (checked) return;
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCheck = () => {
    if (checked) return;
    setChecked(true);
    setRoundScores((prev) => [
      ...prev,
      {
        id: currentScenario.id,
        percent: evaluation.accuracyPercent,
        perfect: evaluation.isPerfect,
      },
    ]);
  };

  const handleNext = () => {
    if (scenarioIndex < MISSING_PROOF_SCENARIOS.length - 1) {
      setScenarioIndex((prev) => prev + 1);
      setSelectedIds([]);
      setChecked(false);
      return;
    }

    const total = roundScores.length || 1;
    const avgPercent = Math.round(
      roundScores.reduce((sum, r) => sum + r.percent, 0) / total
    );
    const perfectCount = roundScores.filter((r) => r.perfect).length;

    const nextStats: GameStats = {
      gamesPlayed: stats.gamesPlayed + 1,
      perfectRounds: stats.perfectRounds + perfectCount,
      bestAccuracy: Math.max(stats.bestAccuracy, avgPercent),
    };
    setStats(nextStats);
    AsyncStorage.setItem(STATS_KEY, JSON.stringify(nextStats)).catch(() => undefined);
    setPhase('results');
  };

  const finalAverage = useMemo(() => {
    if (roundScores.length === 0) return 0;
    return Math.round(roundScores.reduce((sum, r) => sum + r.percent, 0) / roundScores.length);
  }, [roundScores]);

  const perfectRoundsThisRun = useMemo(
    () => roundScores.filter((r) => r.perfect).length,
    [roundScores]
  );

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Spot the Missing Proof"
        subtitle={
          phase === 'intro'
            ? 'Practice reviewing sample harassment logs'
            : phase === 'playing'
              ? `Record ${scenarioIndex + 1} of ${MISSING_PROOF_SCENARIOS.length}`
              : 'Practice summary'
        }
        leftAction={{
          icon: 'arrow-back',
          label: 'Back',
          onPress: () => {
            if (phase === 'playing') setPhase('intro');
            else navigation.goBack();
          },
        }}
      />

      {/* INTRO PHASE */}
      {phase === 'intro' ? (
        <>
          <SurfaceCard tone="primary" elevated={false} padding="lg" style={styles.heroCard}>
            <View style={[styles.heroIcon, { backgroundColor: colors.surface }]}>
              <Ionicons name="search-circle-outline" size={34} color={colors.primary} />
            </View>
            <StatusBadge label="INTERACTIVE ACTIVITY" tone="primary" />
            <Text style={[typography.title, { color: colors.text, textAlign: 'center' }]}>
              Can You Spot What&apos;s Missing?
            </Text>
            <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
              Inspect 5 realistic sample harassment records and tap every critical piece of proof
              that is missing or incomplete.
            </Text>

            <View style={styles.statsRow}>
              <View style={[styles.statPill, { backgroundColor: colors.surface }]}>
                <Text style={[typography.subheading, typography.tabular, { color: colors.text }]}>
                  {stats.gamesPlayed}
                </Text>
                <Text style={[typography.micro, { color: colors.textMuted }]}>PLAYED</Text>
              </View>
              <View style={[styles.statPill, { backgroundColor: colors.surface }]}>
                <Text style={[typography.subheading, typography.tabular, { color: colors.safe }]}>
                  {stats.perfectRounds}
                </Text>
                <Text style={[typography.micro, { color: colors.textMuted }]}>PERFECT</Text>
              </View>
              <View style={[styles.statPill, { backgroundColor: colors.surface }]}>
                <Text style={[typography.subheading, typography.tabular, { color: colors.primary }]}>
                  {stats.bestAccuracy}%
                </Text>
                <Text style={[typography.micro, { color: colors.textMuted }]}>BEST</Text>
              </View>
            </View>
          </SurfaceCard>

          <SurfaceCard padding="md">
            <Text style={[typography.micro, { color: colors.textMuted }]}>HOW TO PLAY</Text>
            {[
              'Read the sample harassment record carefully.',
              'Select every detail that is missing or incomplete.',
              'Tap Check My Answer to see clear explanations.',
            ].map((line, idx) => (
              <View key={`how_${idx}`} style={styles.howRow}>
                <View style={[styles.stepDot, { backgroundColor: colors.primarySoft }]}>
                  <Text style={[typography.micro, { color: colors.primary }]}>{idx + 1}</Text>
                </View>
                <Text style={[typography.body, { color: colors.text, flex: 1 }]}>{line}</Text>
              </View>
            ))}
          </SurfaceCard>

          <PrimaryButton
            label="Start Activity (5 Records)"
            icon="play"
            fullWidth
            onPress={startGame}
          />
        </>
      ) : null}

      {/* PLAYING PHASE */}
      {phase === 'playing' ? (
        <>
          {/* Progress */}
          <View style={styles.progressWrap}>
            <View style={styles.rowBetween}>
              <StatusBadge label={currentScenario.recordCode} tone={currentScenario.tone} />
              <Text style={[typography.caption, typography.tabular, { color: colors.textMuted }]}>
                {scenarioIndex + 1} / {MISSING_PROOF_SCENARIOS.length}
              </Text>
            </View>
            <View style={[styles.progressTrack, { backgroundColor: colors.surfaceMuted }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.round(((scenarioIndex + 1) / MISSING_PROOF_SCENARIOS.length) * 100)}%`,
                    backgroundColor: colors.primary,
                  },
                ]}
              />
            </View>
          </View>

          {/* Sample Record Card */}
          <SurfaceCard padding="lg" style={{ borderStyle: 'dashed', borderColor: colors.borderStrong }}>
            <View style={styles.rowBetween}>
              <Text style={[typography.heading, { color: colors.text }]}>
                {currentScenario.title}
              </Text>
              <StatusBadge label={currentScenario.platform.toUpperCase()} tone="neutral" />
            </View>

            <View style={styles.fieldsStack}>
              {currentScenario.fields.map((field, idx) => (
                <View
                  key={field.label}
                  style={[
                    styles.fieldRow,
                    idx > 0 && {
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: colors.border,
                      paddingTop: spacing.sm,
                    },
                  ]}
                >
                  <Text style={[typography.micro, { color: colors.textMuted }]}>
                    {field.label.toUpperCase()}
                  </Text>
                  <Text style={[typography.body, { color: colors.text }]}>{field.value}</Text>
                </View>
              ))}
            </View>

            <View
              style={[
                styles.hintBox,
                { backgroundColor: colors.primarySoft },
              ]}
            >
              <Ionicons name="bulb-outline" size={16} color={colors.primary} />
              <Text style={[typography.caption, { color: colors.text, flex: 1 }]}>
                {currentScenario.hint}
              </Text>
            </View>
          </SurfaceCard>

          {/* Candidate Missing Proof Selector */}
          <View style={styles.sectionBlock}>
            <SectionHeader title="Select the missing proof details:" />
            <View style={styles.candidatesStack}>
              {currentScenario.candidates.map((cand) => {
                const picked = selectedIds.includes(cand.id);

                let bg = colors.surface;
                let border = picked ? colors.primary : colors.border;
                let iconName: keyof typeof Ionicons.glyphMap = picked
                  ? 'checkbox'
                  : 'square-outline';
                let iconColor = picked ? colors.primary : colors.textMuted;
                let tag: { label: string; tone: 'safe' | 'warning' | 'danger' | 'neutral' } | null =
                  null;

                if (checked) {
                  if (cand.isMissing && picked) {
                    bg = colors.safeSoft;
                    border = colors.safe;
                    iconName = 'checkmark-circle';
                    iconColor = colors.safe;
                    tag = { label: 'SPOTTED', tone: 'safe' };
                  } else if (cand.isMissing && !picked) {
                    bg = colors.warningSoft;
                    border = colors.warning;
                    iconName = 'alert-circle';
                    iconColor = colors.warning;
                    tag = { label: 'MISSED', tone: 'warning' };
                  } else if (!cand.isMissing && picked) {
                    bg = colors.dangerSoft;
                    border = colors.danger;
                    iconName = 'close-circle';
                    iconColor = colors.danger;
                    tag = { label: 'ALREADY IN RECORD', tone: 'danger' };
                  } else {
                    bg = colors.surfaceMuted;
                    border = colors.border;
                    iconName = 'remove-circle-outline';
                    iconColor = colors.textMuted;
                    tag = { label: 'PRESENT', tone: 'neutral' };
                  }
                }

                return (
                  <Pressable
                    key={cand.id}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: picked }}
                    disabled={checked}
                    onPress={() => toggleCandidate(cand.id)}
                    style={({ pressed }) => [
                      styles.candidateCard,
                      {
                        backgroundColor: bg,
                        borderColor: border,
                        opacity: !checked && pressed ? 0.82 : 1,
                      },
                    ]}
                  >
                    <View style={styles.candidateTop}>
                      <Ionicons name={iconName} size={22} color={iconColor} />
                      <Text style={[typography.bodyStrong, { color: colors.text, flex: 1 }]}>
                        {cand.label}
                      </Text>
                      {tag ? <StatusBadge label={tag.label} tone={tag.tone} /> : null}
                    </View>
                    {checked ? (
                      <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: 30 }]}>
                        {cand.reason}
                      </Text>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </View>

          {!checked ? (
            <PrimaryButton
              label={`Check My Answer (${selectedIds.length} selected)`}
              icon="checkmark-done"
              disabled={selectedIds.length === 0}
              fullWidth
              onPress={handleCheck}
            />
          ) : (
            <>
              <SurfaceCard
                tone={evaluation.isPerfect ? 'safe' : 'warning'}
                elevated={false}
                padding="md"
              >
                <Text
                  style={[
                    typography.subheading,
                    { color: evaluation.isPerfect ? colors.safe : colors.warning },
                  ]}
                >
                  {evaluation.isPerfect
                    ? 'Perfect Eye! You spotted every missing detail.'
                    : `Spotted ${evaluation.hits.length}/${evaluation.totalMissing} missing item(s) · ${evaluation.accuracyPercent}% accuracy`}
                </Text>
                <Text style={[typography.caption, { color: colors.text }]}>
                  {currentScenario.whyItMatters}
                </Text>
              </SurfaceCard>

              <PrimaryButton
                label={
                  scenarioIndex < MISSING_PROOF_SCENARIOS.length - 1
                    ? 'Next Sample Record'
                    : 'View Final Summary'
                }
                icon="arrow-forward"
                fullWidth
                onPress={handleNext}
              />
            </>
          )}
        </>
      ) : null}

      {/* RESULTS PHASE */}
      {phase === 'results' ? (
        <>
          <SurfaceCard
            tone={finalAverage >= 75 ? 'safe' : 'primary'}
            elevated={false}
            padding="xl"
            style={styles.heroCard}
          >
            <View
              style={[
                styles.scoreCircle,
                {
                  backgroundColor: colors.surface,
                  borderColor: finalAverage >= 75 ? colors.safe : colors.primary,
                },
              ]}
            >
              <Text
                style={[
                  typography.hero,
                  typography.tabular,
                  { color: finalAverage >= 75 ? colors.safe : colors.primary },
                ]}
              >
                {finalAverage}%
              </Text>
              <Text style={[typography.micro, { color: colors.textMuted }]}>AVG SCORE</Text>
            </View>
            <Text style={[typography.title, { color: colors.text, textAlign: 'center' }]}>
              {finalAverage >= 85
                ? 'Sharp Evidence Eye!'
                : finalAverage >= 65
                  ? 'Strong Progress!'
                  : 'Great Practice Run!'}
            </Text>
            <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
              You completed {perfectRoundsThisRun} of {MISSING_PROOF_SCENARIOS.length} records
              with a perfect score.
            </Text>
          </SurfaceCard>

          <View style={styles.sectionBlock}>
            <SectionHeader title="Round Breakdown" />
            <SurfaceCard padding="md">
              {MISSING_PROOF_SCENARIOS.map((sc, idx) => {
                const score = roundScores.find((r) => r.id === sc.id);
                return (
                  <View
                    key={sc.id}
                    style={[
                      styles.summaryRow,
                      idx > 0 && {
                        borderTopWidth: StyleSheet.hairlineWidth,
                        borderTopColor: colors.border,
                        paddingTop: spacing.md,
                      },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[typography.bodyStrong, { color: colors.text }]}>{sc.title}</Text>
                      <Text style={[typography.caption, { color: colors.textMuted }]}>
                        {sc.platform}
                      </Text>
                    </View>
                    <StatusBadge
                      label={score?.perfect ? 'PERFECT' : `${score?.percent ?? 0}%`}
                      tone={score?.perfect ? 'safe' : (score?.percent ?? 0) >= 60 ? 'primary' : 'warning'}
                    />
                  </View>
                );
              })}
            </SurfaceCard>
          </View>

          <View style={styles.actionsStack}>
            <PrimaryButton
              label="Play Again"
              icon="refresh"
              fullWidth
              onPress={startGame}
            />
            <PrimaryButton
              label="Log a Real Incident"
              variant="secondary"
              icon="document-text-outline"
              fullWidth
              onPress={() =>
                navigation.navigate('ReportIncident', {
                  presetLocation: latestPoint.label,
                  presetCategory: 'harassment',
                })
              }
            />
          </View>
        </>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionBlock: {
    gap: spacing.md,
  },
  heroCard: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  heroIcon: {
    width: 66,
    height: 66,
    borderRadius: 33,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignSelf: 'stretch',
    marginTop: spacing.xs,
  },
  statPill: {
    flex: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    gap: 2,
  },
  howRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  stepDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressWrap: {
    gap: spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: 8,
    borderRadius: radius.pill,
  },
  fieldsStack: {
    gap: spacing.sm,
  },
  fieldRow: {
    gap: 2,
  },
  hintBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    padding: spacing.sm + 2,
  },
  candidatesStack: {
    gap: spacing.sm,
  },
  candidateCard: {
    borderRadius: radius.lg,
    borderWidth: 1.5,
    padding: spacing.md,
    gap: 4,
  },
  candidateTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  scoreCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 3.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  actionsStack: {
    gap: spacing.sm,
  },
});
