import React, { useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SectionHeader } from '../../components/SectionHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { useTheme } from '../../context/ThemeContext';
import {
  EMERGENCY_HELPLINES,
  HELP_CATEGORIES,
  HELP_RESOURCES,
} from '../../data/helpSupportData';
import type { HelpCategoryKey, HelpResourceItem } from '../../data/helpSupportData';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList, 'HelpSupport'>;
type FilterKey = 'all' | HelpCategoryKey;

export function HelpSupportScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const [filter, setFilter] = useState<FilterKey>('all');

  const filtered = useMemo(
    () =>
      filter === 'all'
        ? HELP_RESOURCES
        : HELP_RESOURCES.filter((item) => item.category === filter),
    [filter]
  );

  const getTonePalette = (tone: HelpResourceItem['tone']) =>
    ({
      primary: { bg: colors.primarySoft, fg: colors.primary },
      info: { bg: colors.infoSoft, fg: colors.info },
      warning: { bg: colors.warningSoft, fg: colors.warning },
      safe: { bg: colors.safeSoft, fg: colors.safe },
      danger: { bg: colors.dangerSoft, fg: colors.danger },
    })[tone];

  const handleAction = (actionType?: HelpResourceItem['actionType']) => {
    if (actionType === 'dial_112') {
      Linking.openURL('tel:112').catch(() => undefined);
    } else if (actionType === 'dial_1930') {
      Linking.openURL('tel:1930').catch(() => undefined);
    } else if (actionType === 'dial_1091') {
      Linking.openURL('tel:1091').catch(() => undefined);
    } else if (actionType === 'privacy') {
      navigation.navigate('PrivacySecurity');
    } else if (actionType === 'platforms') {
      navigation.navigate('PlatformGuides');
    } else if (actionType === 'checklist') {
      navigation.navigate('EvidenceChecklist');
    } else if (actionType === 'export') {
      navigation.navigate('ExportReport', {});
    } else if (actionType === 'builder') {
      navigation.navigate('RecordBuilder');
    } else if (actionType === 'rights') {
      navigation.navigate('Rights');
    } else if (actionType === 'circle') {
      navigation.navigate('Circle');
    }
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Help & Support"
        subtitle="Safety, reporting, legal, workplace & care"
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

      {/* Quick Urgent Helplines */}
      <SurfaceCard tone="danger" elevated={false} padding="md">
        <View style={styles.rowBetween}>
          <StatusBadge label="24/7 HELPLINES" tone="danger" icon="call" />
          <Text style={[typography.micro, { color: colors.textMuted }]}>TAP TO CALL</Text>
        </View>
        <View style={styles.dialRow}>
          {EMERGENCY_HELPLINES.map((svc) => (
            <Pressable
              key={svc.number}
              onPress={() => Linking.openURL(`tel:${svc.number}`).catch(() => undefined)}
              style={({ pressed }) => [
                styles.dialCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: `${colors.danger}40`,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <Text style={[typography.heading, typography.tabular, { color: colors.danger }]}>
                {svc.number}
              </Text>
              <Text style={[typography.micro, { color: colors.text, textAlign: 'center' }]} numberOfLines={1}>
                {svc.label}
              </Text>
              <Text style={[typography.micro, { color: colors.textMuted, textAlign: 'center', fontSize: 9.5 }]} numberOfLines={1}>
                {svc.detail}
              </Text>
            </Pressable>
          ))}
        </View>
      </SurfaceCard>

      {/* Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        <Pressable
          onPress={() => setFilter('all')}
          style={[
            styles.chip,
            {
              backgroundColor: filter === 'all' ? colors.primary : colors.surface,
              borderColor: filter === 'all' ? colors.primary : colors.border,
            },
          ]}
        >
          <Text
            style={[
              typography.caption,
              { color: filter === 'all' ? colors.textInverse : colors.textSecondary },
            ]}
          >
            All Resources
          </Text>
        </Pressable>
        {HELP_CATEGORIES.map((cat) => {
          const active = filter === cat.key;
          return (
            <Pressable
              key={cat.key}
              onPress={() => setFilter(cat.key)}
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
                {cat.shortLabel}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Resource Cards */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title={
            filter === 'all'
              ? `Support Directory (${filtered.length})`
              : `${HELP_CATEGORIES.find((c) => c.key === filter)?.label ?? 'Resources'} (${filtered.length})`
          }
        />

        <View style={styles.listStack}>
          {filtered.map((item) => {
            const palette = getTonePalette(item.tone);
            return (
              <SurfaceCard key={item.id} padding="lg">
                <View style={styles.rowBetween}>
                  <StatusBadge label={item.badge} tone={item.tone} />
                </View>
                <View style={{ gap: 2 }}>
                  <Text style={[typography.subheading, { color: colors.text }]}>{item.title}</Text>
                  <Text style={[typography.caption, { color: colors.textMuted }]}>
                    {item.subtitle}
                  </Text>
                </View>
                <Text style={[typography.body, { color: colors.textSecondary }]}>
                  {item.description}
                </Text>

                <View style={styles.bulletsList}>
                  {item.bullets.map((line, idx) => (
                    <View key={`hb_${idx}`} style={styles.bulletRow}>
                      <Ionicons
                        name="checkmark-circle-outline"
                        size={16}
                        color={palette.fg}
                        style={{ marginTop: 1 }}
                      />
                      <Text style={[typography.caption, { color: colors.text, flex: 1 }]}>
                        {line}
                      </Text>
                    </View>
                  ))}
                </View>

                {item.actionLabel ? (
                  <PrimaryButton
                    label={item.actionLabel}
                    variant={item.tone === 'danger' ? 'danger' : 'secondary'}
                    icon={item.actionType?.startsWith('dial_') ? 'call' : 'arrow-forward'}
                    onPress={() => handleAction(item.actionType)}
                    fullWidth
                  />
                ) : null}
              </SurfaceCard>
            );
          })}
        </View>
      </View>

      {/* Supportive Disclaimer */}
      <SurfaceCard tone="muted" elevated={false} padding="md" style={styles.noteRow}>
        <Ionicons name="information-circle-outline" size={20} color={colors.textMuted} />
        <Text style={[typography.caption, { color: colors.textMuted, flex: 1 }]}>
          SafeTrace shares general safety and support guidance. Helpline availability may vary by
          country or region — please contact local emergency services whenever in immediate danger.
        </Text>
      </SurfaceCard>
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
  dialRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  dialCard: {
    flex: 1,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    gap: 2,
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
  bulletsList: {
    gap: spacing.xs + 2,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
