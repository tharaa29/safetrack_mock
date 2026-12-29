import React, { useMemo, useState } from 'react';
import { Linking, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { AppHeader } from '../../components/AppHeader';
import { EmptyState } from '../../components/EmptyState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StatusBadge } from '../../components/StatusBadge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import { getCategoryById, getItemsForCategory } from '../../data/categories';
import type { SearchCatalogItem } from '../../data/searchCatalog';
import type { RootStackParamList } from '../../navigation/types';
import { cardShadow, radius, spacing, typography } from '../../theme';
import { sanitizePhoneForDial } from '../../utils/format';
import { searchCatalog } from '../../utils/search';

type Nav = NativeStackNavigationProp<RootStackParamList, 'CategoryDetail'>;
type Route = RouteProp<RootStackParamList, 'CategoryDetail'>;

export function CategoryDetailScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { colors, isDark } = useTheme();
  const { latestPoint } = useSafeTrace();

  const category = route.params?.categoryId
    ? getCategoryById(route.params.categoryId)
    : undefined;
  const items = useMemo(
    () => (category ? getItemsForCategory(category.id) : []),
    [category]
  );

  const [query, setQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<SearchCatalogItem | null>(null);

  const filteredItems = useMemo(
    () => searchCatalog(items, { query }),
    [items, query]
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
      navigation.navigate('MainTabs', { screen: 'ActivityTab' });
    } else if (target.kind === 'dial') {
      Linking.openURL(`tel:${sanitizePhoneForDial(target.number)}`).catch(() => undefined);
    }
  };

  if (!category) {
    return (
      <ScreenContainer>
        <AppHeader
          title="Category"
          leftAction={{
            icon: 'arrow-back',
            label: 'Back',
            onPress: () => navigation.goBack(),
          }}
        />
        <EmptyState
          icon="folder-outline"
          title="Category Not Found"
          description="This category could not be loaded."
        />
      </ScreenContainer>
    );
  }

  const categoryPalette = getTonePalette(category.tone);

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title={category.title}
        subtitle={`${items.length} curated item${items.length === 1 ? '' : 's'}`}
        leftAction={{
          icon: 'arrow-back',
          label: 'Back',
          onPress: () => navigation.goBack(),
        }}
        rightAction={{
          icon: 'search',
          label: 'Search everything',
          onPress: () => navigation.navigate('Search'),
        }}
      />

      {/* Category Hero Card */}
      <SurfaceCard
        tone={category.tone === 'info' ? 'default' : category.tone}
        elevated={category.tone === 'info'}
        padding="lg"
      >
        <View style={styles.heroRow}>
          <View style={[styles.heroIcon, { backgroundColor: colors.surface }]}>
            <Ionicons name={category.icon} size={26} color={categoryPalette.fg} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <StatusBadge
              label={`${items.length} RESOURCE${items.length === 1 ? '' : 'S'}`}
              tone={category.tone}
            />
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              {category.description}
            </Text>
          </View>
        </View>
      </SurfaceCard>

      {/* Filter within category */}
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
          placeholder={`Filter inside ${category.title}…`}
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { color: colors.text }]}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {/* Items List */}
      {filteredItems.length === 0 ? (
        <EmptyState
          icon="search-outline"
          title="No Matching Items"
          description="Clear your filter to view everything inside this category."
          actionLabel="Clear Filter"
          onActionPress={() => setQuery('')}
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
                    {item.type === 'example' ? 'Open template' : 'Read checklist'} ({item.details.length})
                  </Text>
                  <Ionicons name="arrow-forward" size={14} color={palette.fg} />
                </View>
              </SurfaceCard>
            );
          })}
        </View>
      )}

      {/* Quick Action Footer */}
      <PrimaryButton
        label="Log an Incident"
        icon="add-circle-outline"
        fullWidth
        onPress={() =>
          navigation.navigate('ReportIncident', { presetLocation: latestPoint.label })
        }
      />

      {/* Detail Modal */}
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
                    <View key={`cat_det_${idx}`} style={styles.detailRow}>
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
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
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
    fontSize: 14.5,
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
