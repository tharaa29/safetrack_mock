import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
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
import {
  BASIC_DIGITAL_RIGHTS,
  REPORTING_OPTIONS,
  SUPPORT_RESOURCES,
} from '../../data/rightsData';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Rights'>;

type SectionTab = 'rights' | 'reporting' | 'support';

const SECTION_TABS: Array<{ key: SectionTab; label: string }> = [
  { key: 'rights', label: 'Digital Rights' },
  { key: 'reporting', label: 'Reporting' },
  { key: 'support', label: 'Support' },
];

export function RightsScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { latestPoint } = useSafeTrace();
  const [activeTab, setActiveTab] = useState<SectionTab>('rights');
  const [expandedId, setExpandedId] = useState<string | null>(BASIC_DIGITAL_RIGHTS[0].id);

  const getTonePalette = (tone: 'primary' | 'safe' | 'info' | 'warning' | 'danger') =>
    ({
      primary: { bg: colors.primarySoft, fg: colors.primary },
      safe: { bg: colors.safeSoft, fg: colors.safe },
      info: { bg: colors.infoSoft, fg: colors.info },
      warning: { bg: colors.warningSoft, fg: colors.warning },
      danger: { bg: colors.dangerSoft, fg: colors.danger },
    })[tone];

  const handleAction = (
    actionType?: 'activity' | 'report' | 'dial_112' | 'dial_100' | 'dial_1930' | 'circle'
  ) => {
    if (actionType === 'dial_112') {
      Linking.openURL('tel:112').catch(() => undefined);
    } else if (actionType === 'dial_100') {
      Linking.openURL('tel:100').catch(() => undefined);
    } else if (actionType === 'dial_1930') {
      Linking.openURL('tel:1930').catch(() => undefined);
    } else if (actionType === 'circle') {
      navigation.navigate('Circle');
    } else if (actionType === 'activity') {
      navigation.navigate('MainTabs', { screen: 'ActivityTab' });
    } else if (actionType === 'report') {
      navigation.navigate('ReportIncident', {
        presetLocation: latestPoint.label,
        presetCategory: 'harassment',
      });
    }
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Know Your Rights"
        subtitle="Plain-language rights, reporting & support"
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

      {/* Hero Intro Card */}
      <SurfaceCard tone="primary" elevated={false} padding="lg">
        <View style={styles.heroRow}>
          <View style={[styles.heroIcon, { backgroundColor: colors.surface }]}>
            <Ionicons name="scale-outline" size={26} color={colors.primary} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <StatusBadge label="CLEAR & SUPPORTIVE GUIDE" tone="primary" />
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Simple explanations of your basic digital rights, how reporting works, and where to
              find calm, dependable support.
            </Text>
          </View>
        </View>
      </SurfaceCard>

      {/* Segmented Section Tabs */}
      <View style={[styles.tabBar, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
        {SECTION_TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={[
                styles.tabBtn,
                active && { backgroundColor: colors.surface },
              ]}
            >
              <Text
                style={[
                  typography.caption,
                  {
                    color: active ? colors.primary : colors.textMuted,
                    fontWeight: active ? '700' : '600',
                  },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Section 1: Basic Digital Rights */}
      {activeTab === 'rights' ? (
        <View style={styles.sectionBlock}>
          <SectionHeader title="Your Basic Digital Rights" />
          <View style={styles.listStack}>
            {BASIC_DIGITAL_RIGHTS.map((item) => {
              const palette = getTonePalette(item.tone);
              const isExpanded = expandedId === item.id;
              return (
                <SurfaceCard
                  key={item.id}
                  padding="md"
                  onPress={() => setExpandedId(isExpanded ? null : item.id)}
                >
                  <View style={styles.rowTop}>
                    <View style={[styles.itemIcon, { backgroundColor: palette.bg }]}>
                      <Ionicons name={item.icon} size={20} color={palette.fg} />
                    </View>
                    <Text style={[typography.subheading, { color: colors.text, flex: 1 }]}>
                      {item.title}
                    </Text>
                    <Ionicons
                      name={isExpanded ? 'chevron-up' : 'chevron-down'}
                      size={18}
                      color={colors.textMuted}
                    />
                  </View>

                  <Text style={[typography.body, { color: colors.textSecondary }]}>
                    {item.summary}
                  </Text>

                  {isExpanded ? (
                    <View
                      style={[
                        styles.exampleBox,
                        { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
                      ]}
                    >
                      <Text style={[typography.micro, { color: palette.fg }]}>
                        IN PRACTICE
                      </Text>
                      <Text style={[typography.caption, { color: colors.textSecondary }]}>
                        {item.example}
                      </Text>
                    </View>
                  ) : null}
                </SurfaceCard>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* Section 2: Reporting Options */}
      {activeTab === 'reporting' ? (
        <View style={styles.sectionBlock}>
          <SectionHeader title="Reporting Options" />
          <View style={styles.listStack}>
            {REPORTING_OPTIONS.map((opt) => {
              const palette = getTonePalette(opt.tone);
              return (
                <SurfaceCard key={opt.id} padding="lg">
                  <View style={styles.rowTop}>
                    <View style={[styles.itemIcon, { backgroundColor: palette.bg }]}>
                      <Ionicons name={opt.icon} size={20} color={palette.fg} />
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={[typography.subheading, { color: colors.text }]}>
                        {opt.title}
                      </Text>
                      <Text style={[typography.caption, { color: colors.textMuted }]}>
                        Best for: {opt.bestFor}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.prepList}>
                    <Text style={[typography.micro, { color: palette.fg }]}>
                      WHAT TO PREPARE
                    </Text>
                    {opt.whatToPrepare.map((line, idx) => (
                      <View key={`prep_${idx}`} style={styles.bulletRow}>
                        <Ionicons
                          name="checkmark-circle-outline"
                          size={16}
                          color={colors.safe}
                          style={{ marginTop: 1 }}
                        />
                        <Text style={[typography.caption, { color: colors.text, flex: 1 }]}>
                          {line}
                        </Text>
                      </View>
                    ))}
                  </View>

                  {opt.actionLabel ? (
                    <PrimaryButton
                      label={opt.actionLabel}
                      variant={opt.tone === 'danger' ? 'danger' : 'secondary'}
                      icon={opt.tone === 'danger' ? 'call' : 'arrow-forward'}
                      onPress={() => handleAction(opt.actionType)}
                      fullWidth
                    />
                  ) : null}
                </SurfaceCard>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* Section 3: Support Resources */}
      {activeTab === 'support' ? (
        <View style={styles.sectionBlock}>
          <SectionHeader title="Available Support Resources" />
          <View style={styles.listStack}>
            {SUPPORT_RESOURCES.map((res) => {
              const palette = getTonePalette(res.tone);
              return (
                <SurfaceCard key={res.id} padding="lg">
                  <View style={styles.rowTop}>
                    <View style={[styles.itemIcon, { backgroundColor: palette.bg }]}>
                      <Ionicons name={res.icon} size={20} color={palette.fg} />
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={[typography.subheading, { color: colors.text }]}>
                        {res.title}
                      </Text>
                      <Text style={[typography.caption, { color: colors.textMuted }]}>
                        {res.subtitle}
                      </Text>
                    </View>
                    <StatusBadge label={res.badge} tone={res.tone} />
                  </View>
                  <Text style={[typography.body, { color: colors.textSecondary }]}>
                    {res.description}
                  </Text>
                  <PrimaryButton
                    label={res.actionLabel}
                    variant={res.tone === 'danger' ? 'danger' : 'primary'}
                    icon={res.actionType.startsWith('dial_') ? 'call' : 'arrow-forward'}
                    onPress={() => handleAction(res.actionType)}
                    fullWidth
                  />
                </SurfaceCard>
              );
            })}
            <PrimaryButton
              label="Open Full Help & Support Directory"
              variant="secondary"
              icon="medkit-outline"
              onPress={() => navigation.navigate('HelpSupport')}
              fullWidth
            />
          </View>
        </View>
      ) : null}

      {/* Reassuring Disclaimer */}
      <SurfaceCard tone="muted" elevated={false} padding="md" style={styles.disclaimerRow}>
        <Ionicons name="information-circle-outline" size={20} color={colors.textMuted} />
        <Text style={[typography.caption, { color: colors.textMuted, flex: 1 }]}>
          SafeTrace provides general educational information to support personal safety and
          documentation — it is not formal legal advice.
        </Text>
      </SurfaceCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionBlock: {
    gap: spacing.md,
  },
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
  tabBar: {
    flexDirection: 'row',
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listStack: {
    gap: spacing.md,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  itemIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exampleBox: {
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: 4,
  },
  prepList: {
    gap: spacing.xs + 2,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  disclaimerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
