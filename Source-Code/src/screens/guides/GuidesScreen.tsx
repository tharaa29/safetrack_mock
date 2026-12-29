import React, { useMemo, useState } from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { EmptyState } from '../../components/EmptyState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SectionHeader } from '../../components/SectionHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import { SAFETRACE_CATEGORIES, getItemsForCategory } from '../../data/categories';
import type { CategoryId } from '../../data/categories';
import { SEARCH_CATALOG } from '../../data/searchCatalog';
import type { SearchCatalogItem } from '../../data/searchCatalog';
import type { MainTabParamList, RootStackParamList } from '../../navigation/types';
import { cardShadow, radius, spacing, typography } from '../../theme';
import { sanitizePhoneForDial } from '../../utils/format';
import { searchCatalog } from '../../utils/search';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'GuidesTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type CategoryFilter = 'all' | CategoryId;

export function GuidesScreen() {
  const navigation = useNavigation<Nav>();
  const { colors, isDark } = useTheme();
  const { latestPoint } = useSafeTrace();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [selectedItem, setSelectedItem] = useState<SearchCatalogItem | null>(null);

  const pool = useMemo(
    () =>
      selectedCategory === 'all'
        ? SEARCH_CATALOG
        : getItemsForCategory(selectedCategory),
    [selectedCategory]
  );

  const filteredItems = useMemo(
    () => searchCatalog(pool, { query }),
    [pool, query]
  );

  const getTonePalette = (tone: 'primary' | 'info' | 'safe' | 'warning' | 'danger') =>
    ({
      primary: { bg: colors.primarySoft, fg: colors.primary },
      info: { bg: colors.infoSoft, fg: colors.info },
      safe: { bg: colors.safeSoft, fg: colors.safe },
      warning: { bg: colors.warningSoft, fg: colors.warning },
      danger: { bg: colors.dangerSoft, fg: colors.danger },
    })[tone];

  const handleAction = (item: SearchCatalogItem) => {
    setSelectedItem(null);
    const target = item.actionTarget;
    if (target.kind === 'report') {
      navigation.navigate('ReportIncident', {
        presetLocation: latestPoint.label,
        presetTitle: target.presetTitle,
        presetDescription: target.presetDescription,
        presetCategory: target.presetCategory,
      });
    } else if (target.kind === 'settings') {
      navigation.navigate('Settings');
    } else if (target.kind === 'circle') {
      navigation.navigate('Circle');
    } else if (target.kind === 'activity') {
      navigation.navigate('ActivityTab');
    } else if (target.kind === 'dial') {
      Linking.openURL(`tel:${sanitizePhoneForDial(target.number)}`).catch(() => undefined);
    }
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Guides"
        subtitle="Browse by category or filter offline resources"
        rightAction={{
          icon: 'search',
          label: 'Search all topics, examples, and resources',
          onPress: () => navigation.navigate('Search'),
        }}
      />

      {/* Online Harassment Awareness Hub Banner */}
      <SurfaceCard
        tone="primary"
        elevated={false}
        padding="md"
        onPress={() => navigation.navigate('Awareness')}
        style={styles.awarenessBanner}
      >
        <View style={[styles.catIcon, { backgroundColor: colors.surface }]}>
          <Ionicons name="school-outline" size={22} color={colors.primary} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[typography.subheading, { color: colors.text }]}>
            Online Harassment Awareness
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            5 short lessons: harassment, cyberbullying, impersonation, doxxing & unwanted contact.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.primary} />
      </SurfaceCard>

      {/* Interactive Safety Quiz Banner */}
      <SurfaceCard
        tone="safe"
        elevated={false}
        padding="md"
        onPress={() => navigation.navigate('Quiz')}
        style={styles.awarenessBanner}
      >
        <View style={[styles.catIcon, { backgroundColor: colors.surface }]}>
          <Ionicons name="help-circle-outline" size={22} color={colors.safe} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[typography.subheading, { color: colors.text }]}>
            Interactive Safety Quiz
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Test your knowledge with instant, supportive explanations.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.safe} />
      </SurfaceCard>

      {/* Spot the Missing Proof Game Banner */}
      <SurfaceCard
        tone="warning"
        elevated={false}
        padding="md"
        onPress={() => navigation.navigate('MissingProofGame')}
        style={styles.awarenessBanner}
      >
        <View style={[styles.catIcon, { backgroundColor: colors.surface }]}>
          <Ionicons name="search-circle-outline" size={22} color={colors.warning} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[typography.subheading, { color: colors.text }]}>
            Spot the Missing Proof
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Hands-on activity reviewing 5 sample harassment records.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.warning} />
      </SurfaceCard>

      {/* Interactive Evidence Checklist Banner */}
      <SurfaceCard
        tone="primary"
        elevated={false}
        padding="md"
        onPress={() => navigation.navigate('EvidenceChecklist')}
        style={styles.awarenessBanner}
      >
        <View style={[styles.catIcon, { backgroundColor: colors.surface }]}>
          <Ionicons name="checkbox-outline" size={22} color={colors.primary} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[typography.subheading, { color: colors.text }]}>
            Evidence Checklist
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Track screenshots, URLs, timestamps, account details & backups.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.primary} />
      </SurfaceCard>

      {/* Help & Support Directory Banner */}
      <SurfaceCard
        tone="safe"
        elevated={false}
        padding="md"
        onPress={() => navigation.navigate('HelpSupport')}
        style={styles.awarenessBanner}
      >
        <View style={[styles.catIcon, { backgroundColor: colors.surface }]}>
          <Ionicons name="heart-outline" size={22} color={colors.safe} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[typography.subheading, { color: colors.text }]}>
            Help & Support Directory
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Cyber safety, reporting desks, legal aid, workplace/campus & emotional care.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.safe} />
      </SurfaceCard>

      {/* Browse 5 Categories */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Categories"
          actionLabel="Search All"
          onActionPress={() => navigation.navigate('Search')}
        />
        <View style={styles.categoriesStack}>
          {SAFETRACE_CATEGORIES.map((category) => {
            const palette = getTonePalette(category.tone);
            return (
              <SurfaceCard
                key={category.id}
                padding="md"
                onPress={() => {
                  if (category.id === 'know_your_rights') {
                    navigation.navigate('Rights');
                  } else if (category.id === 'evidence_preservation') {
                    navigation.navigate('EvidenceGuide');
                  } else if (category.id === 'platform_reporting') {
                    navigation.navigate('PlatformGuides');
                  } else if (category.id === 'real_examples') {
                    navigation.navigate('RealExamples');
                  } else {
                    navigation.navigate('CategoryDetail', { categoryId: category.id });
                  }
                }}
                style={styles.categoryCard}
              >
                <View style={[styles.catIcon, { backgroundColor: palette.bg }]}>
                  <Ionicons name={category.icon} size={22} color={palette.fg} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={styles.rowBetween}>
                    <Text style={[typography.subheading, { color: colors.text }]}>
                      {category.title}
                    </Text>
                    <StatusBadge
                      label={`${category.itemIds.length} ITEMS`}
                      tone={category.tone}
                    />
                  </View>
                  <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={2}>
                    {category.description}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </SurfaceCard>
            );
          })}
        </View>
      </View>

      {/* Filter & Search Inline */}
      <View style={styles.sectionBlock}>
        <SectionHeader title="All Guides & Resources" />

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
            placeholder="Filter guides, rights, reporting, or examples…"
            placeholderTextColor={colors.textMuted}
            style={[styles.searchInput, { color: colors.text }]}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          <Pressable
            onPress={() => setSelectedCategory('all')}
            style={[
              styles.chip,
              {
                backgroundColor: selectedCategory === 'all' ? colors.primary : colors.surface,
                borderColor: selectedCategory === 'all' ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                typography.caption,
                { color: selectedCategory === 'all' ? colors.textInverse : colors.textSecondary },
              ]}
            >
              All
            </Text>
          </Pressable>
          {SAFETRACE_CATEGORIES.map((category) => {
            const active = selectedCategory === category.id;
            return (
              <Pressable
                key={category.id}
                onPress={() => setSelectedCategory(category.id)}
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
                  {category.title}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {filteredItems.length === 0 ? (
          <EmptyState
            icon="book-outline"
            title="No Matching Entries"
            description="Try clearing your search or choosing another category."
            actionLabel="Show All"
            onActionPress={() => {
              setQuery('');
              setSelectedCategory('all');
            }}
          />
        ) : (
          <View style={styles.listStack}>
            {filteredItems.map((item) => {
              const palette = getTonePalette(item.tone);
              return (
                <SurfaceCard
                  key={item.id}
                  padding="md"
                  onPress={() => setSelectedItem(item)}
                >
                  <View style={styles.rowTop}>
                    <View style={[styles.guideIcon, { backgroundColor: palette.bg }]}>
                      <Ionicons name={item.icon} size={20} color={palette.fg} />
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={[typography.subheading, { color: colors.text }]}>
                        {item.title}
                      </Text>
                      <Text style={[typography.caption, { color: colors.textMuted }]}>
                        {item.subtitle}
                      </Text>
                    </View>
                    <StatusBadge label={item.badgeLabel} tone={item.tone} />
                  </View>
                  <Text style={[typography.body, { color: colors.textSecondary }]} numberOfLines={2}>
                    {item.summary}
                  </Text>
                  <View style={styles.readFooter}>
                    <Text style={[typography.caption, { color: palette.fg, fontWeight: '700' }]}>
                      {item.type === 'example' ? 'Open template' : 'Open checklist'} ({item.details.length})
                    </Text>
                    <Ionicons name="arrow-forward" size={14} color={palette.fg} />
                  </View>
                </SurfaceCard>
              );
            })}
          </View>
        )}
      </View>

      {/* Reader Modal */}
      <Modal
        visible={selectedItem !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedItem(null)}
      >
        <Pressable
          style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}
          onPress={() => setSelectedItem(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalCard,
              !isDark && cardShadow(colors.shadow, 'medium'),
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            {selectedItem ? (
              <>
                <View style={styles.rowTop}>
                  <StatusBadge label={selectedItem.badgeLabel} tone={selectedItem.tone} />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Close guide"
                    onPress={() => setSelectedItem(null)}
                    style={[styles.closeBtn, { backgroundColor: colors.surfaceMuted }]}
                  >
                    <Ionicons name="close" size={18} color={colors.text} />
                  </Pressable>
                </View>
                <Text style={[typography.title, { color: colors.text }]}>
                  {selectedItem.title}
                </Text>
                <Text style={[typography.body, { color: colors.textSecondary }]}>
                  {selectedItem.summary}
                </Text>
                <View style={styles.tipsList}>
                  {selectedItem.details.map((tip, idx) => (
                    <View key={`g_tip_${idx}`} style={styles.tipItem}>
                      <View style={[styles.tipDot, { backgroundColor: colors.primarySoft }]}>
                        <Ionicons name="checkmark" size={13} color={colors.primary} />
                      </View>
                      <Text style={[typography.body, { color: colors.text, flex: 1 }]}>{tip}</Text>
                    </View>
                  ))}
                </View>
                <PrimaryButton
                  label={selectedItem.actionLabel}
                  icon="arrow-forward"
                  fullWidth
                  onPress={() => handleAction(selectedItem)}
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
  sectionBlock: {
    gap: spacing.md,
  },
  categoriesStack: {
    gap: spacing.sm + 2,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  awarenessBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  catIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    minHeight: 48,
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
