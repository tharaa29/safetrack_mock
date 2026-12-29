import React, { useMemo, useState } from 'react';
import {
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { EmptyState } from '../../components/EmptyState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StatusBadge } from '../../components/StatusBadge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import { POPULAR_SEARCHES, SEARCH_CATALOG } from '../../data/searchCatalog';
import type { SearchCatalogItem } from '../../data/searchCatalog';
import type { RootStackParamList } from '../../navigation/types';
import { cardShadow, radius, spacing, typography } from '../../theme';
import { sanitizePhoneForDial } from '../../utils/format';
import { searchCatalog } from '../../utils/search';
import type { SearchFilterType } from '../../utils/search';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Search'>;

const FILTER_TABS: Array<{ key: SearchFilterType; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'topic', label: 'Topics' },
  { key: 'guide', label: 'Guides' },
  { key: 'example', label: 'Examples' },
  { key: 'resource', label: 'Resources' },
];

export function SearchScreen() {
  const navigation = useNavigation<Nav>();
  const { colors, isDark } = useTheme();
  const { latestPoint } = useSafeTrace();

  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<SearchFilterType>('all');
  const [selectedItem, setSelectedItem] = useState<SearchCatalogItem | null>(null);

  const results = useMemo(
    () => searchCatalog(SEARCH_CATALOG, { query, type: filterType }),
    [query, filterType]
  );

  const getTonePalette = (tone: SearchCatalogItem['tone']) =>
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
      navigation.navigate('MainTabs', { screen: 'ActivityTab' });
    } else if (target.kind === 'dial') {
      Linking.openURL(`tel:${sanitizePhoneForDial(target.number)}`).catch(() => undefined);
    }
  };

  const countLabel =
    query.trim().length > 0 || filterType !== 'all'
      ? `${results.length} result${results.length === 1 ? '' : 's'} found`
      : `Browse ${SEARCH_CATALOG.length} topics, guides, examples & resources`;

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Search"
        subtitle="Topics, guides, examples & resources"
        leftAction={{
          icon: 'arrow-back',
          label: 'Back',
          onPress: () => navigation.goBack(),
        }}
      />

      {/* Search Input */}
      <View
        style={[
          styles.searchBar,
          !isDark && cardShadow(colors.shadow, 'soft'),
          { backgroundColor: colors.surface, borderColor: colors.borderStrong },
        ]}
      >
        <Ionicons name="search" size={20} color={colors.primary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search doxxing, screenshots, template, helpline…"
          placeholderTextColor={colors.textMuted}
          autoFocus
          returnKeyType="search"
          style={[styles.searchInput, { color: colors.text }]}
        />
        {query ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            onPress={() => setQuery('')}
          >
            <Ionicons name="close-circle" size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {/* Type Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {FILTER_TABS.map((tab) => {
          const active = filterType === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setFilterType(tab.key)}
              style={[
                styles.filterChip,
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
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Suggested Searches when empty */}
      {!query.trim() ? (
        <SurfaceCard tone="muted" elevated={false} padding="md">
          <Text style={[typography.micro, { color: colors.textMuted }]}>POPULAR SEARCHES</Text>
          <View style={styles.popularWrap}>
            {POPULAR_SEARCHES.map((term) => (
              <Pressable
                key={term}
                onPress={() => setQuery(term)}
                style={({ pressed }) => [
                  styles.popularChip,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    opacity: pressed ? 0.72 : 1,
                  },
                ]}
              >
                <Ionicons name="search-outline" size={13} color={colors.primary} />
                <Text style={[typography.caption, { color: colors.text }]}>{term}</Text>
              </Pressable>
            ))}
          </View>
        </SurfaceCard>
      ) : null}

      {/* Result Count */}
      <Text style={[typography.caption, { color: colors.textMuted }]}>{countLabel}</Text>

      {/* Results List */}
      {results.length === 0 ? (
        <EmptyState
          icon="search-outline"
          title="No Matching Entries"
          description="Try a simpler keyword like doxxing, impersonation, screenshots, privacy, or helpline."
          actionLabel="Clear Search & Filters"
          onActionPress={() => {
            setQuery('');
            setFilterType('all');
          }}
        />
      ) : (
        <View style={styles.listStack}>
          {results.map((item) => {
            const palette = getTonePalette(item.tone);
            return (
              <SurfaceCard
                key={item.id}
                padding="md"
                onPress={() => setSelectedItem(item)}
              >
                <View style={styles.cardTop}>
                  <View style={[styles.itemIcon, { backgroundColor: palette.bg }]}>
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

                <View style={styles.cardFooter}>
                  <Text style={[typography.caption, { color: palette.fg, fontWeight: '700' }]}>
                    View {item.type === 'example' ? 'template' : 'details'}
                  </Text>
                  <Ionicons name="arrow-forward" size={14} color={palette.fg} />
                </View>
              </SurfaceCard>
            );
          })}
        </View>
      )}

      {/* Detail Reader Modal */}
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
                <View style={styles.cardTop}>
                  <StatusBadge label={selectedItem.badgeLabel} tone={selectedItem.tone} />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Close detail"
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

                <View style={styles.detailsList}>
                  {selectedItem.details.map((line, idx) => (
                    <View key={`det_${idx}`} style={styles.detailRow}>
                      <View style={[styles.detailDot, { backgroundColor: colors.primarySoft }]}>
                        <Ionicons name="checkmark" size={13} color={colors.primary} />
                      </View>
                      <Text style={[typography.body, { color: colors.text, flex: 1 }]}>{line}</Text>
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
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    paddingHorizontal: spacing.lg,
    minHeight: 52,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  chipRow: {
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.md + 2,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  popularWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  popularChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  listStack: {
    gap: spacing.md,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  itemIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardFooter: {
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
  detailsList: {
    gap: spacing.sm,
    marginVertical: spacing.xs,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  detailDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
});
