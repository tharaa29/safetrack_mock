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
import { DO_DONT_TIPS, EVIDENCE_PHASES } from '../../data/evidenceGuideData';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList, 'EvidenceGuide'>;

const CHECKLIST_KEY = '@safetrace/evidence_checklist_v1';

export function EvidenceGuideScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { latestPoint } = useSafeTrace();

  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(CHECKLIST_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setCheckedIds(parsed.filter((item): item is string => typeof item === 'string'));
        }
      })
      .catch(() => undefined);
  }, []);

  const totalSteps = useMemo(
    () => EVIDENCE_PHASES.reduce((sum, phase) => sum + phase.steps.length, 0),
    []
  );

  const toggleStep = (id: string) => {
    setCheckedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      AsyncStorage.setItem(CHECKLIST_KEY, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  };

  const resetChecklist = () => {
    setCheckedIds([]);
    AsyncStorage.setItem(CHECKLIST_KEY, JSON.stringify([])).catch(() => undefined);
  };

  const getTonePalette = (tone: 'primary' | 'info' | 'warning' | 'safe') =>
    ({
      primary: { bg: colors.primarySoft, fg: colors.primary },
      info: { bg: colors.infoSoft, fg: colors.info },
      warning: { bg: colors.warningSoft, fg: colors.warning },
      safe: { bg: colors.safeSoft, fg: colors.safe },
    })[tone];

  const completedCount = checkedIds.length;
  const percent = totalSteps > 0 ? Math.round((completedCount / totalSteps) * 100) : 0;

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Evidence Preservation"
        subtitle="Step-by-step guide to keeping clear proof"
        leftAction={{
          icon: 'arrow-back',
          label: 'Back',
          onPress: () => navigation.goBack(),
        }}
        rightAction={{
          icon: 'add',
          label: 'Log an incident',
          onPress: () =>
            navigation.navigate('ReportIncident', {
              presetLocation: latestPoint.label,
              presetCategory: 'harassment',
            }),
        }}
      />

      {/* Interactive Progress Card */}
      <SurfaceCard tone="primary" elevated={false} padding="lg">
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, gap: 4 }}>
            <StatusBadge
              label={percent === 100 ? 'CHECKLIST COMPLETE' : '4-STEP INTERACTIVE GUIDE'}
              tone={percent === 100 ? 'safe' : 'primary'}
              dot
            />
            <Text style={[typography.title, { color: colors.text }]}>
              Preserve Digital Evidence
            </Text>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Follow each step calmly to capture screenshots, save exact URLs, record dates, and
              store untouched backups.
            </Text>
          </View>
        </View>

        <View style={styles.rowBetween}>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Checklist progress
          </Text>
          <View style={styles.progressRight}>
            <Text style={[typography.caption, typography.tabular, { color: colors.primary, fontWeight: '700' }]}>
              {completedCount}/{totalSteps} ({percent}%)
            </Text>
            {completedCount > 0 ? (
              <Pressable onPress={resetChecklist}>
                <Text style={[typography.micro, { color: colors.textMuted }]}>RESET</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
        <View style={[styles.progressTrack, { backgroundColor: colors.surface }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${completedCount > 0 ? Math.max(percent, 6) : 0}%`,
                backgroundColor: percent === 100 ? colors.safe : colors.primary,
              },
            ]}
          />
        </View>
      </SurfaceCard>

      {/* 4 Structured Phases */}
      {EVIDENCE_PHASES.map((phase) => {
        const palette = getTonePalette(phase.tone);
        const phaseDone = phase.steps.filter((s) => checkedIds.includes(s.id)).length;
        return (
          <SurfaceCard key={phase.id} padding="lg">
            <View style={styles.phaseHeader}>
              <View style={[styles.phaseIcon, { backgroundColor: palette.bg }]}>
                <Ionicons name={phase.icon} size={22} color={palette.fg} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[typography.micro, { color: palette.fg }]}>
                  {phase.stepNumber}
                </Text>
                <Text style={[typography.heading, { color: colors.text }]}>{phase.title}</Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  {phase.subtitle}
                </Text>
              </View>
              <StatusBadge
                label={`${phaseDone}/${phase.steps.length}`}
                tone={phaseDone === phase.steps.length ? 'safe' : phase.tone}
              />
            </View>

            <View style={styles.stepsStack}>
              {phase.steps.map((step, idx) => {
                const checked = checkedIds.includes(step.id);
                return (
                  <Pressable
                    key={step.id}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked }}
                    onPress={() => toggleStep(step.id)}
                    style={({ pressed }) => [
                      styles.stepRow,
                      idx > 0 && {
                        borderTopWidth: StyleSheet.hairlineWidth,
                        borderTopColor: colors.border,
                        paddingTop: spacing.md,
                      },
                      { opacity: pressed ? 0.72 : 1 },
                    ]}
                  >
                    <View
                      style={[
                        styles.checkBox,
                        {
                          backgroundColor: checked ? colors.safe : colors.surfaceMuted,
                          borderColor: checked ? colors.safe : colors.borderStrong,
                        },
                      ]}
                    >
                      {checked ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text
                        style={[
                          typography.bodyStrong,
                          {
                            color: checked ? colors.textSecondary : colors.text,
                            textDecorationLine: checked ? 'line-through' : 'none',
                          },
                        ]}
                      >
                        {step.label}
                      </Text>
                      <Text style={[typography.caption, { color: colors.textMuted }]}>
                        {step.detail}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </SurfaceCard>
        );
      })}

      {/* Quick Do / Avoid Summary */}
      <View style={styles.sectionBlock}>
        <SectionHeader title="Quick Reminders" />
        <SurfaceCard tone="safe" elevated={false} padding="md">
          <Text style={[typography.micro, { color: colors.safe }]}>DO</Text>
          {DO_DONT_TIPS.dos.map((tip, idx) => (
            <View key={`do_${idx}`} style={styles.tipRow}>
              <Ionicons name="checkmark-circle-outline" size={16} color={colors.safe} style={{ marginTop: 1 }} />
              <Text style={[typography.caption, { color: colors.text, flex: 1 }]}>{tip}</Text>
            </View>
          ))}
        </SurfaceCard>

        <SurfaceCard tone="warning" elevated={false} padding="md">
          <Text style={[typography.micro, { color: colors.warning }]}>AVOID</Text>
          {DO_DONT_TIPS.avoids.map((tip, idx) => (
            <View key={`av_${idx}`} style={styles.tipRow}>
              <Ionicons name="close-circle-outline" size={16} color={colors.warning} style={{ marginTop: 1 }} />
              <Text style={[typography.caption, { color: colors.text, flex: 1 }]}>{tip}</Text>
            </View>
          ))}
        </SurfaceCard>
      </View>

      {/* Action Buttons */}
      <View style={styles.footer}>
        <PrimaryButton
          label="Log Incident With Template"
          icon="document-text-outline"
          fullWidth
          onPress={() =>
            navigation.navigate('ReportIncident', {
              presetLocation: latestPoint.label,
              presetTitle: 'Evidence Log Entry',
              presetCategory: 'harassment',
              presetDescription:
                'Platform & Direct URL: \nAccount Handle: \nDate / Time / Time Zone: \nUnedited Screenshot Saved (Yes/No): \nSummary of Event: ',
            })
          }
        />
        <PrimaryButton
          label="Open Saved Activity Log"
          variant="secondary"
          icon="pulse-outline"
          fullWidth
          onPress={() => navigation.navigate('MainTabs', { screen: 'ActivityTab' })}
        />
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
    gap: spacing.sm,
  },
  progressRight: {
    flexDirection: 'row',
    alignItems: 'center',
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
  phaseHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  phaseIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepsStack: {
    gap: spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  checkBox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  footer: {
    gap: spacing.sm,
  },
});
