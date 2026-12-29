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
import { PLATFORM_GUIDES } from '../../data/platformGuidesData';
import type { PlatformGuide } from '../../data/platformGuidesData';
import type { RootStackParamList } from '../../navigation/types';
import { cardShadow, radius, spacing, typography } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList, 'PlatformGuides'>;

const REVIEWED_STORAGE_KEY = '@safetrace/platform_guides_reviewed_v1';

export function PlatformGuidesScreen() {
  const navigation = useNavigation<Nav>();
  const { colors, isDark } = useTheme();
  const { latestPoint } = useSafeTrace();

  const [reviewedIds, setReviewedIds] = useState<string[]>([]);
  const [selected, setSelected] = useState<PlatformGuide | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(REVIEWED_STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setReviewedIds(parsed.filter((item): item is string => typeof item === 'string'));
        }
      })
      .catch(() => undefined);
  }, []);

  const markReviewed = (id: string) => {
    setReviewedIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      AsyncStorage.setItem(REVIEWED_STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
      return next;
    });
  };

  const handleMarkAndClose = () => {
    if (selected) markReviewed(selected.id);
    setSelected(null);
  };

  const handleUseTemplate = () => {
    if (!selected) return;
    markReviewed(selected.id);
    const guide = selected;
    setSelected(null);
    navigation.navigate('ReportIncident', {
      presetLocation: latestPoint.label,
      presetTitle: `${guide.name} Harassment Report`,
      presetCategory: guide.reportCategory,
      presetDescription: guide.templateDescription,
    });
  };

  const getTonePalette = (tone: PlatformGuide['tone']) =>
    ({
      primary: { bg: colors.primarySoft, fg: colors.primary },
      info: { bg: colors.infoSoft, fg: colors.info },
      safe: { bg: colors.safeSoft, fg: colors.safe },
      warning: { bg: colors.warningSoft, fg: colors.warning },
      danger: { bg: colors.dangerSoft, fg: colors.danger },
    })[tone];

  const reviewedCount = reviewedIds.length;
  const totalCount = PLATFORM_GUIDES.length;
  const percent = Math.round((reviewedCount / totalCount) * 100);

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Platform Guides"
        subtitle="Reporting & privacy steps by platform"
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

      {/* Overview & Progress Card */}
      <SurfaceCard tone="primary" elevated={false} padding="lg">
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, gap: 4 }}>
            <StatusBadge
              label={percent === 100 ? 'ALL PLATFORMS REVIEWED' : '6 PLATFORM GUIDES'}
              tone={percent === 100 ? 'safe' : 'primary'}
              dot
            />
            <Text style={[typography.title, { color: colors.text }]}>
              Report With Confidence
            </Text>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Choose a platform below for step-by-step instructions to save evidence, submit
              reports, and tighten privacy settings.
            </Text>
          </View>
        </View>

        <View style={styles.rowBetween}>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Guides reviewed
          </Text>
          <Text
            style={[
              typography.caption,
              typography.tabular,
              { color: colors.primary, fontWeight: '700' },
            ]}
          >
            {reviewedCount}/{totalCount} ({percent}%)
          </Text>
        </View>
        <View style={[styles.progressTrack, { backgroundColor: colors.surface }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${reviewedCount > 0 ? Math.max(percent, 8) : 0}%`,
                backgroundColor: percent === 100 ? colors.safe : colors.primary,
              },
            ]}
          />
        </View>
      </SurfaceCard>

      {/* Platform Cards */}
      <View style={styles.sectionBlock}>
        <SectionHeader title="Choose a Platform" />
        <View style={styles.listStack}>
          {PLATFORM_GUIDES.map((guide) => {
            const palette = getTonePalette(guide.tone);
            const reviewed = reviewedIds.includes(guide.id);
            return (
              <SurfaceCard
                key={guide.id}
                padding="md"
                onPress={() => setSelected(guide)}
              >
                <View style={styles.rowTop}>
                  <View style={[styles.iconWrap, { backgroundColor: palette.bg }]}>
                    <Ionicons name={guide.icon} size={23} color={palette.fg} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typography.subheading, { color: colors.text }]}>
                      {guide.name}
                    </Text>
                    <Text style={[typography.micro, { color: colors.textMuted }]}>
                      {guide.readTime.toUpperCase()}
                    </Text>
                  </View>
                  {reviewed ? (
                    <StatusBadge label="REVIEWED" tone="safe" icon="checkmark" />
                  ) : (
                    <StatusBadge label="GUIDE" tone={guide.tone} />
                  )}
                </View>

                <Text style={[typography.body, { color: colors.textSecondary }]} numberOfLines={2}>
                  {guide.tagline}
                </Text>

                <View style={styles.footerRow}>
                  <Text style={[typography.caption, { color: palette.fg, fontWeight: '700' }]}>
                    Evidence, reporting & privacy steps
                  </Text>
                  <Ionicons name="arrow-forward" size={14} color={palette.fg} />
                </View>
              </SurfaceCard>
            );
          })}
        </View>
      </View>

      {/* Reminder Banner */}
      <SurfaceCard tone="muted" elevated={false} padding="md" style={styles.tipBanner}>
        <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
        <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>
          App menus can vary slightly by version or device. Look for Safety Center, Privacy, or
          the ⋯ menu next to any post or profile.
        </Text>
      </SurfaceCard>

      {/* Platform Detail Modal */}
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
                  <View style={styles.modalTitleLeft}>
                    <View
                      style={[
                        styles.modalIcon,
                        { backgroundColor: getTonePalette(selected.tone).bg },
                      ]}
                    >
                      <Ionicons
                        name={selected.icon}
                        size={20}
                        color={getTonePalette(selected.tone).fg}
                      />
                    </View>
                    <StatusBadge label={selected.readTime.toUpperCase()} tone={selected.tone} />
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Close platform guide"
                    onPress={() => setSelected(null)}
                    style={[styles.closeBtn, { backgroundColor: colors.surfaceMuted }]}
                  >
                    <Ionicons name="close" size={18} color={colors.text} />
                  </Pressable>
                </View>

                <View style={{ gap: 2 }}>
                  <Text style={[typography.title, { color: colors.text }]}>{selected.name}</Text>
                  <Text style={[typography.body, { color: colors.textSecondary }]}>
                    {selected.tagline}
                  </Text>
                </View>

                <View style={styles.subSection}>
                  <Text style={[typography.micro, { color: colors.primary }]}>
                    1. SAVE EVIDENCE FIRST
                  </Text>
                  {selected.saveEvidence.map((item, idx) => (
                    <View key={`ev_${idx}`} style={styles.bulletRow}>
                      <Ionicons
                        name="camera-outline"
                        size={16}
                        color={colors.primary}
                        style={styles.bulletIcon}
                      />
                      <Text style={[typography.caption, { color: colors.text, flex: 1 }]}>
                        {item}
                      </Text>
                    </View>
                  ))}
                </View>

                <View style={styles.subSection}>
                  <Text style={[typography.micro, { color: colors.warning }]}>
                    2. HOW TO REPORT
                  </Text>
                  {selected.reportSteps.map((item, idx) => (
                    <View key={`rp_${idx}`} style={styles.bulletRow}>
                      <Ionicons
                        name="flag-outline"
                        size={16}
                        color={colors.warning}
                        style={styles.bulletIcon}
                      />
                      <Text style={[typography.caption, { color: colors.text, flex: 1 }]}>
                        {item}
                      </Text>
                    </View>
                  ))}
                </View>

                <View style={styles.subSection}>
                  <Text style={[typography.micro, { color: colors.safe }]}>
                    3. PRIVACY CONTROLS
                  </Text>
                  {selected.privacyControls.map((item, idx) => (
                    <View key={`pv_${idx}`} style={styles.bulletRow}>
                      <Ionicons
                        name="shield-checkmark-outline"
                        size={16}
                        color={colors.safe}
                        style={styles.bulletIcon}
                      />
                      <Text style={[typography.caption, { color: colors.text, flex: 1 }]}>
                        {item}
                      </Text>
                    </View>
                  ))}
                </View>

                <View style={styles.modalActions}>
                  <PrimaryButton
                    label={`Log ${selected.name} Incident`}
                    icon="document-text-outline"
                    onPress={handleUseTemplate}
                    fullWidth
                  />
                  <PrimaryButton
                    label="Mark Guide as Reviewed"
                    variant="secondary"
                    icon="checkmark"
                    onPress={handleMarkAndClose}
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
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  tipBanner: {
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
  modalTitleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  modalIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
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
  modalActions: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
