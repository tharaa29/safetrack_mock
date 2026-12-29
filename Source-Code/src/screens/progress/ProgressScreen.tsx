import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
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
import type { MainTabParamList, RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';
import { computeSafetyProgress } from '../../utils/dashboard';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'ProgressTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function ProgressScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { snapshot, latestPoint } = useSafeTrace();

  const progress = useMemo(() => computeSafetyProgress(snapshot), [snapshot]);

  const totalIncidents = snapshot.incidents.length;
  const openCount = snapshot.incidents.filter((i) => i.status === 'open').length;
  const monitoringCount = snapshot.incidents.filter((i) => i.status === 'monitoring').length;
  const resolvedCount = snapshot.incidents.filter((i) => i.status === 'resolved').length;

  const statusBars = [
    { label: 'Open', count: openCount, color: colors.warning },
    { label: 'Monitoring', count: monitoringCount, color: colors.info },
    { label: 'Resolved', count: resolvedCount, color: colors.safe },
  ];

  const handleMilestonePress = (stepId: string) => {
    if (stepId === 'contact') navigation.navigate('Circle');
    else if (stepId === 'profile') navigation.navigate('Settings');
    else if (stepId === 'incident')
      navigation.navigate('ReportIncident', { presetLocation: latestPoint.label });
    else if (stepId === 'checkpoint') navigation.navigate('Trace');
    else navigation.navigate('Trips');
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Progress"
        subtitle="Your safety readiness & documentation overview"
        rightAction={{
          icon: 'person-circle-outline',
          label: 'Open profile and settings',
          onPress: () => navigation.navigate('Settings'),
        }}
      />

      {/* Readiness Score Hero */}
      <SurfaceCard tone="primary" elevated={false} padding="lg">
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, gap: 4 }}>
            <StatusBadge
              label={progress.percent === 100 ? 'FULLY PREPARED' : 'IN PROGRESS'}
              tone={progress.percent === 100 ? 'safe' : 'primary'}
              dot
            />
            <Text style={[typography.title, { color: colors.text }]}>
              Safety Readiness
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              {progress.nextStepLabel}
            </Text>
          </View>
          <View style={[styles.scoreRing, { backgroundColor: colors.surface, borderColor: colors.primary }]}>
            <Text style={[typography.title, typography.tabular, { color: colors.primary }]}>
              {progress.percent}%
            </Text>
            <Text style={[typography.micro, { color: colors.textMuted }]}>
              {progress.completedCount}/{progress.totalCount}
            </Text>
          </View>
        </View>

        <View style={[styles.progressTrack, { backgroundColor: colors.surface }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.max(progress.percent, 4)}%`,
                backgroundColor: progress.percent === 100 ? colors.safe : colors.primary,
              },
            ]}
          />
        </View>
      </SurfaceCard>

      {/* Key Metrics */}
      <View style={styles.metricsRow}>
        <MetricCard
          icon="document-text"
          label="Saved Logs"
          value={`${totalIncidents}`}
          subtitle={`${resolvedCount} resolved`}
          tone="primary"
          onPress={() => navigation.navigate('ActivityTab')}
        />
        <MetricCard
          icon="people"
          label="Safety Circle"
          value={`${snapshot.contacts.length}`}
          subtitle={`${progress.sosReadyContactsCount} SOS-ready`}
          tone="safe"
          onPress={() => navigation.navigate('Circle')}
        />
      </View>

      {/* Milestones Checklist */}
      <View style={styles.sectionBlock}>
        <SectionHeader title="Readiness Checklist" />
        <SurfaceCard padding="md">
          {progress.steps.map((step, index) => (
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
          title="Incident Log Breakdown"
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
        <SectionHeader title="Safety Tools" />
        <View style={styles.toolsList}>
          <SurfaceCard padding="md" onPress={() => navigation.navigate('Trace')} style={styles.toolRow}>
            <View style={[styles.toolIcon, { backgroundColor: colors.primarySoft }]}>
              <Ionicons name="navigate-circle-outline" size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyStrong, { color: colors.text }]}>Live Trace Map</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                {snapshot.tracePoints.length} breadcrumb pin(s) saved offline
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </SurfaceCard>

          <SurfaceCard padding="md" onPress={() => navigation.navigate('Trips')} style={styles.toolRow}>
            <View style={[styles.toolIcon, { backgroundColor: colors.infoSoft }]}>
              <Ionicons name="walk-outline" size={22} color={colors.info} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyStrong, { color: colors.text }]}>SafeTrips</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                {progress.completedTripsCount} completed journey(s)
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
                Manage trusted contacts & quick call/SMS
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </SurfaceCard>

          <SurfaceCard padding="md" onPress={() => navigation.navigate('Quiz')} style={styles.toolRow}>
            <View style={[styles.toolIcon, { backgroundColor: colors.warningSoft }]}>
              <Ionicons name="help-circle-outline" size={22} color={colors.warning} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyStrong, { color: colors.text }]}>Interactive Safety Quiz</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Check your digital safety & evidence skills
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </SurfaceCard>

          <SurfaceCard padding="md" onPress={() => navigation.navigate('MissingProofGame')} style={styles.toolRow}>
            <View style={[styles.toolIcon, { backgroundColor: colors.dangerSoft }]}>
              <Ionicons name="search-circle-outline" size={22} color={colors.danger} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyStrong, { color: colors.text }]}>Spot the Missing Proof</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Identify missing evidence in sample records
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </SurfaceCard>

          <SurfaceCard padding="md" onPress={() => navigation.navigate('EvidenceChecklist')} style={styles.toolRow}>
            <View style={[styles.toolIcon, { backgroundColor: colors.primarySoft }]}>
              <Ionicons name="checkbox-outline" size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyStrong, { color: colors.text }]}>Evidence Checklist</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Track screenshots, URLs, timestamps & backups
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
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 2.5,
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
