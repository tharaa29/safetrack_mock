import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StatusBadge } from '../../components/StatusBadge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import { REAL_LIFE_SCENARIOS } from '../../data/realExamplesData';
import type { HarassmentScenario } from '../../data/realExamplesData';
import type { RootStackParamList } from '../../navigation/types';
import { cardShadow, radius, spacing, typography } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList, 'RealExamples'>;

type FilterOption = 'all' | 'Unwanted Communication' | 'Impersonation' | 'Doxxing' | 'Cyberbullying' | 'Online Harassment';

const FILTER_OPTIONS: Array<{ key: FilterOption; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'Unwanted Communication', label: 'Unwanted DM' },
  { key: 'Impersonation', label: 'Impersonation' },
  { key: 'Doxxing', label: 'Doxxing' },
  { key: 'Cyberbullying', label: 'Bullying' },
  { key: 'Online Harassment', label: 'Gaming' },
];

export function RealExamplesScreen() {
  const navigation = useNavigation<Nav>();
  const { colors, isDark } = useTheme();
  const { latestPoint } = useSafeTrace();

  const [filter, setFilter] = useState<FilterOption>('all');
  const [selected, setSelected] = useState<HarassmentScenario | null>(null);

  const filtered = useMemo(
    () =>
      filter === 'all'
        ? REAL_LIFE_SCENARIOS
        : REAL_LIFE_SCENARIOS.filter((item) => item.categoryLabel === filter),
    [filter]
  );

  const getTonePalette = (tone: HarassmentScenario['tone']) =>
    ({
      primary: { bg: colors.primarySoft, fg: colors.primary },
      info: { bg: colors.infoSoft, fg: colors.info },
      safe: { bg: colors.safeSoft, fg: colors.safe },
      warning: { bg: colors.warningSoft, fg: colors.warning },
      danger: { bg: colors.dangerSoft, fg: colors.danger },
    })[tone];

  const handleUseTemplate = () => {
    if (!selected) return;
    const scenario = selected;
    setSelected(null);
    navigation.navigate('ReportIncident', {
      presetLocation: latestPoint.label,
      presetTitle: scenario.sampleTitle,
      presetCategory: scenario.reportCategory,
      presetDescription: scenario.sampleDescription,
    });
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Real-Life Examples"
        subtitle="Fictional scenarios & what to record"
        leftAction={{
          icon: 'arrow-back',
          label: 'Back',
          onPress: () => navigation.goBack(),
        }}
        rightAction={{
          icon: 'search',
          label: 'Search resources',
          onPress: () => navigation.navigate('Search'),
        }}
      />

      {/* Intro Banner */}
      <SurfaceCard tone="primary" elevated={false} padding="lg">
        <View style={styles.heroRow}>
          <View style={[styles.heroIcon, { backgroundColor: colors.surface }]}>
            <Ionicons name="documents-outline" size={24} color={colors.primary} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <StatusBadge label="FICTIONAL EXAMPLES" tone="primary" />
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Explore realistic everyday scenarios to see what happened, why it matters, and the
              exact details worth recording calmly.
            </Text>
          </View>
        </View>
      </SurfaceCard>

      {/* Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {FILTER_OPTIONS.map((opt) => {
          const active = filter === opt.key;
          return (
            <Pressable
              key={opt.key}
              onPress={() => setFilter(opt.key)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  typography.caption,
                  { color: active ? colors.textInverse : colors.textSecondary },
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Scenario Cards */}
      <View style={styles.listStack}>
        {filtered.map((scenario) => {
          const palette = getTonePalette(scenario.tone);
          return (
            <SurfaceCard
              key={scenario.id}
              padding="lg"
              onPress={() => setSelected(scenario)}
            >
              <View style={styles.rowTop}>
                <View style={[styles.iconWrap, { backgroundColor: palette.bg }]}>
                  <Ionicons name={scenario.icon} size={22} color={palette.fg} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[typography.micro, { color: palette.fg }]}>
                    {scenario.platform.toUpperCase()} · {scenario.categoryLabel.toUpperCase()}
                  </Text>
                  <Text style={[typography.subheading, { color: colors.text }]}>
                    {scenario.title}
                  </Text>
                </View>
              </View>

              <Text style={[typography.body, { color: colors.textSecondary }]} numberOfLines={3}>
                {scenario.whatHappened}
              </Text>

              <View style={styles.rowBetween}>
                <StatusBadge
                  label={`${scenario.whatToRecord.length} ITEMS TO RECORD`}
                  tone={scenario.tone}
                />
                <View style={styles.linkRow}>
                  <Text style={[typography.caption, { color: palette.fg, fontWeight: '700' }]}>
                    Read breakdown
                  </Text>
                  <Ionicons name="arrow-forward" size={14} color={palette.fg} />
                </View>
              </View>
            </SurfaceCard>
          );
        })}
      </View>

      {/* Reassuring Note */}
      <SurfaceCard tone="muted" elevated={false} padding="md" style={styles.noteRow}>
        <Ionicons name="information-circle-outline" size={20} color={colors.textMuted} />
        <Text style={[typography.caption, { color: colors.textMuted, flex: 1 }]}>
          All names and stories above are fictional examples created purely to illustrate helpful
          documentation habits.
        </Text>
      </SurfaceCard>

      {/* Scenario Detail Modal */}
      <Modal
        visible={selected !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelected(null)}
      >
        <Pressable
          style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}
          onPress={() => setSelected(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalCard,
              !isDark && cardShadow(colors.shadow, 'medium'),
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            {selected ? (
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.modalScrollInner}
              >
                <View style={styles.rowBetween}>
                  <StatusBadge
                    label={`${selected.platform.toUpperCase()} · ${selected.severity.toUpperCase()}`}
                    tone={selected.tone}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Close scenario"
                    onPress={() => setSelected(null)}
                    style={[styles.closeBtn, { backgroundColor: colors.surfaceMuted }]}
                  >
                    <Ionicons name="close" size={18} color={colors.text} />
                  </Pressable>
                </View>

                <Text style={[typography.title, { color: colors.text }]}>{selected.title}</Text>

                <View
                  style={[
                    styles.box,
                    { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
                  ]}
                >
                  <Text style={[typography.micro, { color: colors.primary }]}>
                    WHAT HAPPENED
                  </Text>
                  <Text style={[typography.body, { color: colors.text }]}>
                    {selected.whatHappened}
                  </Text>
                </View>

                <View
                  style={[
                    styles.box,
                    { backgroundColor: colors.infoSoft, borderColor: `${colors.info}33` },
                  ]}
                >
                  <Text style={[typography.micro, { color: colors.info }]}>
                    WHY IT MATTERS
                  </Text>
                  <Text style={[typography.caption, { color: colors.text }]}>
                    {selected.whyItMatters}
                  </Text>
                </View>

                <View style={styles.subSection}>
                  <Text style={[typography.micro, { color: colors.safe }]}>
                    WHAT TO RECORD
                  </Text>
                  {selected.whatToRecord.map((item, idx) => (
                    <View key={`rec_${idx}`} style={styles.bulletRow}>
                      <Ionicons
                        name="checkmark-circle-outline"
                        size={16}
                        color={colors.safe}
                        style={{ marginTop: 1 }}
                      />
                      <Text style={[typography.caption, { color: colors.text, flex: 1 }]}>
                        {item}
                      </Text>
                    </View>
                  ))}
                </View>

                <PrimaryButton
                  label="Use This Log Template"
                  icon="document-text-outline"
                  onPress={handleUseTemplate}
                  fullWidth
                />
              </ScrollView>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  heroIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterRow: {
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  listStack: {
    gap: spacing.md,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '90%',
    borderRadius: radius.xxl,
    borderWidth: 1,
    padding: spacing.xl,
  },
  modalScrollInner: {
    gap: spacing.md,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  box: {
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: 4,
  },
  subSection: {
    gap: spacing.xs + 2,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
});
