import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
import { AWARENESS_MODULES, MYTHS_VS_FACTS } from '../../data/awarenessModules';
import type { AwarenessModule } from '../../data/awarenessModules';
import type { RootStackParamList } from '../../navigation/types';
import { cardShadow, radius, spacing, typography } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Awareness'>;

const READ_STORAGE_KEY = '@safetrace/awareness_read_v1';

export function AwarenessScreen() {
  const navigation = useNavigation<Nav>();
  const { colors, isDark } = useTheme();
  const { latestPoint } = useSafeTrace();

  const [readIds, setReadIds] = useState<string[]>([]);
  const [selected, setSelected] = useState<AwarenessModule | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(READ_STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setReadIds(parsed.filter((item): item is string => typeof item === 'string'));
        }
      })
      .catch(() => undefined);
  }, []);

  const markAsRead = (id: string) => {
    setReadIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      AsyncStorage.setItem(READ_STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  };

  const handleOpenModule = (mod: AwarenessModule) => {
    setSelected(mod);
  };

  const handleMarkAndClose = () => {
    if (selected) {
      markAsRead(selected.id);
    }
    setSelected(null);
  };

  const handleDocumentSimilar = () => {
    if (!selected) return;
    markAsRead(selected.id);
    const title = `Incident: ${selected.title}`;
    const category = selected.reportCategory;
    setSelected(null);
    navigation.navigate('ReportIncident', {
      presetLocation: latestPoint.label,
      presetTitle: title,
      presetCategory: category,
      presetDescription:
        'Platform & Handle: \nDate / Time: \nWhat Happened: \nAction Taken (Muted / Blocked / Reported): ',
    });
  };

  const getTonePalette = (tone: AwarenessModule['tone']) =>
    ({
      primary: { bg: colors.primarySoft, fg: colors.primary },
      info: { bg: colors.infoSoft, fg: colors.info },
      safe: { bg: colors.safeSoft, fg: colors.safe },
      warning: { bg: colors.warningSoft, fg: colors.warning },
      danger: { bg: colors.dangerSoft, fg: colors.danger },
    })[tone];

  const completedCount = readIds.length;
  const totalCount = AWARENESS_MODULES.length;
  const percent = Math.round((completedCount / totalCount) * 100);

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Awareness"
        subtitle="Understanding online harassment clearly"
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

      {/* Reading Progress Card */}
      <SurfaceCard tone="primary" elevated={false} padding="lg">
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, gap: 4 }}>
            <StatusBadge
              label={percent === 100 ? 'ALL TOPICS READ' : 'OFFLINE LEARNING HUB'}
              tone={percent === 100 ? 'safe' : 'primary'}
              dot
            />
            <Text style={[typography.title, { color: colors.text }]}>
              Know What It Looks Like
            </Text>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Short, calm lessons explaining common forms of online harassment and practical ways
              to respond safely.
            </Text>
          </View>
        </View>

        <View style={styles.progressHeader}>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Learning progress
          </Text>
          <Text style={[typography.caption, typography.tabular, { color: colors.primary, fontWeight: '700' }]}>
            {completedCount}/{totalCount} read ({percent}%)
          </Text>
        </View>
        <View style={[styles.progressTrack, { backgroundColor: colors.surface }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${completedCount > 0 ? Math.max(percent, 8) : 0}%`,
                backgroundColor: percent === 100 ? colors.safe : colors.primary,
              },
            ]}
          />
        </View>
      </SurfaceCard>

      {/* 5 Educational Modules */}
      <View style={styles.sectionBlock}>
        <SectionHeader title="Core Topics (5)" />
        <View style={styles.listStack}>
          {AWARENESS_MODULES.map((mod) => {
            const palette = getTonePalette(mod.tone);
            const isRead = readIds.includes(mod.id);
            return (
              <SurfaceCard
                key={mod.id}
                padding="md"
                onPress={() => handleOpenModule(mod)}
              >
                <View style={styles.rowTop}>
                  <View style={[styles.iconWrap, { backgroundColor: palette.bg }]}>
                    <Ionicons name={mod.icon} size={22} color={palette.fg} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typography.subheading, { color: colors.text }]}>
                      {mod.title}
                    </Text>
                    <Text style={[typography.micro, { color: colors.textMuted }]}>
                      {mod.readTime.toUpperCase()}
                    </Text>
                  </View>
                  {isRead ? (
                    <StatusBadge label="READ" tone="safe" icon="checkmark" />
                  ) : (
                    <StatusBadge label="LEARN" tone={mod.tone} />
                  )}
                </View>

                <Text style={[typography.body, { color: colors.textSecondary }]} numberOfLines={2}>
                  {mod.summary}
                </Text>

                <View style={styles.footerLink}>
                  <Text style={[typography.caption, { color: palette.fg, fontWeight: '700' }]}>
                    Read signs, example & steps
                  </Text>
                  <Ionicons name="arrow-forward" size={14} color={palette.fg} />
                </View>
              </SurfaceCard>
            );
          })}
        </View>
      </View>

      {/* Myths vs Facts */}
      <View style={styles.sectionBlock}>
        <SectionHeader title="Myths vs. Facts" />
        <SurfaceCard padding="lg">
          {MYTHS_VS_FACTS.map((item, idx) => (
            <View
              key={`mf_${idx}`}
              style={[
                styles.mfBlock,
                idx > 0 && {
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: colors.border,
                  paddingTop: spacing.md,
                },
              ]}
            >
              <Text style={[typography.caption, { color: colors.warning, fontWeight: '700' }]}>
                MYTH
              </Text>
              <Text style={[typography.body, { color: colors.textMuted, fontStyle: 'italic' }]}>
                {item.myth}
              </Text>
              <Text style={[typography.caption, { color: colors.safe, fontWeight: '700', marginTop: 4 }]}>
                FACT
              </Text>
              <Text style={[typography.body, { color: colors.text }]}>{item.fact}</Text>
            </View>
          ))}
        </SurfaceCard>
      </View>

      {/* Full Lesson Reader Modal */}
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
                  <StatusBadge label={selected.readTime.toUpperCase()} tone={selected.tone} />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Close lesson"
                    onPress={() => setSelected(null)}
                    style={[styles.closeBtn, { backgroundColor: colors.surfaceMuted }]}
                  >
                    <Ionicons name="close" size={18} color={colors.text} />
                  </Pressable>
                </View>

                <Text style={[typography.title, { color: colors.text }]}>{selected.title}</Text>
                <Text style={[typography.body, { color: colors.textSecondary }]}>
                  {selected.summary}
                </Text>

                <View style={styles.subSection}>
                  <Text style={[typography.micro, { color: colors.primary }]}>
                    COMMON SIGNS
                  </Text>
                  {selected.signs.map((sign, idx) => (
                    <View key={`s_${idx}`} style={styles.bulletRow}>
                      <Ionicons name="alert-circle-outline" size={16} color={colors.warning} style={styles.bulletIcon} />
                      <Text style={[typography.caption, { color: colors.text, flex: 1 }]}>{sign}</Text>
                    </View>
                  ))}
                </View>

                <View style={[styles.exampleBox, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
                  <Text style={[typography.micro, { color: colors.info }]}>REALISTIC EXAMPLE</Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    {selected.example}
                  </Text>
                </View>

                <View style={styles.subSection}>
                  <Text style={[typography.micro, { color: colors.safe }]}>
                    WHAT YOU CAN DO
                  </Text>
                  {selected.steps.map((step, idx) => (
                    <View key={`st_${idx}`} style={styles.bulletRow}>
                      <Ionicons name="checkmark-circle-outline" size={16} color={colors.safe} style={styles.bulletIcon} />
                      <Text style={[typography.caption, { color: colors.text, flex: 1 }]}>{step}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.modalActions}>
                  <PrimaryButton
                    label="Mark as Read"
                    variant="safe"
                    icon="checkmark"
                    onPress={handleMarkAndClose}
                    fullWidth
                  />
                  <PrimaryButton
                    label="Document Similar Event"
                    variant="secondary"
                    icon="document-text-outline"
                    onPress={handleDocumentSimilar}
                    fullWidth
                  />
                </View>
              </ScrollView>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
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
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  listStack: {
    gap: spacing.md,
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  mfBlock: {
    gap: 3,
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
  subSection: {
    gap: spacing.xs + 2,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  bulletIcon: {
    marginTop: 1,
  },
  exampleBox: {
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: 4,
  },
  modalActions: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
