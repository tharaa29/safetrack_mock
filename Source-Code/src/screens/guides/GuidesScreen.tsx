import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { EmptyState } from '../../components/EmptyState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StatusBadge } from '../../components/StatusBadge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import { FEATURED_TOPICS } from '../../data/featuredTopics';
import type { FeaturedTopic } from '../../data/featuredTopics';
import type { MainTabParamList, RootStackParamList } from '../../navigation/types';
import { cardShadow, radius, spacing, typography } from '../../theme';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'GuidesTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type GuideFilter = 'all' | 'documentation' | 'privacy' | 'support';

const EXTRA_GUIDES: Array<FeaturedTopic & { category: Exclude<GuideFilter, 'all'> }> = [
  {
    id: 'guide_screenshots',
    title: 'Evidence Capture Checklist',
    subtitle: 'What makes a record reliable',
    readTime: '3 min guide',
    icon: 'checkbox-outline' as FeaturedTopic['icon'],
    tone: 'primary',
    category: 'documentation',
    summary:
      'Consistent, unedited records help reviewers understand events quickly without guesswork.',
    tips: [
      'Include usernames, profile URLs, and platform names in each note.',
      'Avoid cropping out timestamps or surrounding conversation context.',
      'Log the emotional or practical impact briefly if relevant to workplace or legal reports.',
      'Keep backup copies in a safe, password-protected folder outside social apps.',
    ],
    actionLabel: 'Log an Incident',
    actionTarget: 'ReportIncident',
  },
  {
    id: 'guide_digital_hygiene',
    title: 'Account Privacy Tune-Up',
    subtitle: 'Reduce unwanted contact calmly',
    readTime: '3 min guide',
    icon: 'shield-outline' as FeaturedTopic['icon'],
    tone: 'safe',
    category: 'privacy',
    summary:
      'Small privacy adjustments can create breathing room while keeping your documentation intact.',
    tips: [
      'Enable two-factor authentication on email and social accounts.',
      'Limit who can send direct messages or tag you on active platforms.',
      'Review location-sharing permissions on photos and public posts.',
      'Mute rather than delete threads if you still need to document messages.',
    ],
    actionLabel: 'Review Privacy Settings',
    actionTarget: 'Settings',
  },
];

const ALL_GUIDES: Array<FeaturedTopic & { category: Exclude<GuideFilter, 'all'> }> = [
  { ...FEATURED_TOPICS[0], category: 'documentation' },
  { ...FEATURED_TOPICS[1], category: 'documentation' },
  { ...FEATURED_TOPICS[2], category: 'privacy' },
  { ...FEATURED_TOPICS[3], category: 'support' },
  ...EXTRA_GUIDES,
];

const FILTER_OPTIONS: Array<{ key: GuideFilter; label: string }> = [
  { key: 'all', label: 'All Guides' },
  { key: 'documentation', label: 'Documentation' },
  { key: 'privacy', label: 'Privacy' },
  { key: 'support', label: 'Support' },
];

export function GuidesScreen() {
  const navigation = useNavigation<Nav>();
  const { colors, isDark } = useTheme();
  const { latestPoint } = useSafeTrace();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<GuideFilter>('all');
  const [selectedGuide, setSelectedGuide] = useState<FeaturedTopic | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_GUIDES.filter((guide) => {
      if (filter !== 'all' && guide.category !== filter) return false;
      if (!q) return true;
      return `${guide.title} ${guide.subtitle} ${guide.summary}`.toLowerCase().includes(q);
    });
  }, [filter, query]);

  const getTonePalette = (tone: FeaturedTopic['tone']) =>
    ({
      primary: { bg: colors.primarySoft, fg: colors.primary },
      info: { bg: colors.infoSoft, fg: colors.info },
      safe: { bg: colors.safeSoft, fg: colors.safe },
      warning: { bg: colors.warningSoft, fg: colors.warning },
    })[tone];

  const handleAction = (target: FeaturedTopic['actionTarget']) => {
    setSelectedGuide(null);
    if (target === 'ReportIncident') {
      navigation.navigate('ReportIncident', { presetLocation: latestPoint.label });
    } else if (target === 'Settings') {
      navigation.navigate('Settings');
    } else if (target === 'CircleTab') {
      navigation.navigate('Circle');
    } else {
      navigation.navigate('ActivityTab');
    }
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Guides"
        subtitle="Practical steps for documenting & staying safe"
        rightAction={{
          icon: 'add',
          label: 'Log new incident',
          onPress: () =>
            navigation.navigate('ReportIncident', { presetLocation: latestPoint.label }),
        }}
      />

      {/* Search */}
      <View
        style={[
          styles.searchBar,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search documentation & privacy guides…"
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { color: colors.text }]}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {/* Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {FILTER_OPTIONS.map((item) => {
          const active = filter === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => setFilter(item.key)}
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
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Quick Spotlight Card */}
      <SurfaceCard tone="primary" elevated={false} padding="md" style={styles.spotlightRow}>
        <View style={[styles.spotlightIcon, { backgroundColor: colors.surface }]}>
          <Ionicons name="bookmark-outline" size={20} color={colors.primary} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[typography.bodyStrong, { color: colors.text }]}>
            Offline Safety Library
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            All guides are available without internet so you can read calmly anytime.
          </Text>
        </View>
      </SurfaceCard>

      {/* Guide List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon="book-outline"
          title="No Matching Guides"
          description="Try clearing your search or selecting All Guides."
          actionLabel="Show All Guides"
          onActionPress={() => {
            setQuery('');
            setFilter('all');
          }}
        />
      ) : (
        <View style={styles.listStack}>
          {filtered.map((guide) => {
            const palette = getTonePalette(guide.tone);
            return (
              <SurfaceCard
                key={guide.id}
                padding="md"
                onPress={() => setSelectedGuide(guide)}
              >
                <View style={styles.rowTop}>
                  <View style={[styles.guideIcon, { backgroundColor: palette.bg }]}>
                    <Ionicons name={guide.icon} size={20} color={palette.fg} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typography.subheading, { color: colors.text }]}>
                      {guide.title}
                    </Text>
                    <Text style={[typography.caption, { color: colors.textMuted }]}>
                      {guide.subtitle}
                    </Text>
                  </View>
                  <StatusBadge label={guide.readTime.toUpperCase()} tone={guide.tone} />
                </View>
                <Text style={[typography.body, { color: colors.textSecondary }]} numberOfLines={2}>
                  {guide.summary}
                </Text>
                <View style={styles.readFooter}>
                  <Text style={[typography.caption, { color: palette.fg, fontWeight: '700' }]}>
                    Open checklist ({guide.tips.length} steps)
                  </Text>
                  <Ionicons name="arrow-forward" size={14} color={palette.fg} />
                </View>
              </SurfaceCard>
            );
          })}
        </View>
      )}

      {/* Reader Modal */}
      <Modal
        visible={selectedGuide !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedGuide(null)}
      >
        <Pressable
          style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}
          onPress={() => setSelectedGuide(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalCard,
              !isDark && cardShadow(colors.shadow, 'medium'),
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            {selectedGuide ? (
              <>
                <View style={styles.rowTop}>
                  <StatusBadge
                    label={selectedGuide.readTime.toUpperCase()}
                    tone={selectedGuide.tone}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Close guide"
                    onPress={() => setSelectedGuide(null)}
                    style={[styles.closeBtn, { backgroundColor: colors.surfaceMuted }]}
                  >
                    <Ionicons name="close" size={18} color={colors.text} />
                  </Pressable>
                </View>
                <Text style={[typography.title, { color: colors.text }]}>
                  {selectedGuide.title}
                </Text>
                <Text style={[typography.body, { color: colors.textSecondary }]}>
                  {selectedGuide.summary}
                </Text>
                <View style={styles.tipsList}>
                  {selectedGuide.tips.map((tip, idx) => (
                    <View key={`g_tip_${idx}`} style={styles.tipItem}>
                      <View style={[styles.tipDot, { backgroundColor: colors.primarySoft }]}>
                        <Ionicons name="checkmark" size={13} color={colors.primary} />
                      </View>
                      <Text style={[typography.body, { color: colors.text, flex: 1 }]}>{tip}</Text>
                    </View>
                  ))}
                </View>
                <PrimaryButton
                  label={selectedGuide.actionLabel}
                  icon="arrow-forward"
                  fullWidth
                  onPress={() => handleAction(selectedGuide.actionTarget)}
                />
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    minHeight: 50,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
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
  spotlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  spotlightIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listStack: {
    gap: spacing.md,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  guideIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  readFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    borderRadius: radius.xxl,
    borderWidth: 1,
    padding: spacing.xxl,
    gap: spacing.md,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipsList: {
    gap: spacing.sm,
    marginVertical: spacing.xs,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  tipDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
});
