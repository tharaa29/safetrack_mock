import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { OnboardingProgress } from '../../components/OnboardingProgress';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StatusBadge } from '../../components/StatusBadge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { OnboardingStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'OnboardingFeatures'>;

const FEATURE_GROUPS = [
  {
    icon: 'document-text' as const,
    tag: 'DOCUMENT',
    title: 'Structured Incident Log',
    description:
      'Record abusive messages, threats, impersonation, or unwanted contact with exact timestamps, category, severity, and follow-up notes.',
    tone: 'primary' as const,
  },
  {
    icon: 'search' as const,
    tag: 'ORGANIZE',
    title: 'Calm Search & Timeline Filters',
    description:
      'Filter incidents by severity, status, or keywords to spot recurring patterns without revisiting distressing chat threads.',
    tone: 'info' as const,
  },
  {
    icon: 'share-social' as const,
    tag: 'EXPORT',
    title: 'One-Tap Report Summaries',
    description:
      'Generate clean, formatted summaries ready to share with HR, platform moderators, support services, or trusted friends when you choose.',
    tone: 'safe' as const,
  },
  {
    icon: 'people' as const,
    tag: 'SUPPORT',
    title: 'Safety Circle & SafeTrips',
    description:
      'Keep trusted contacts ready for one-tap call or SMS, and run timed check-in trips whenever you want extra peace of mind.',
    tone: 'warning' as const,
  },
  {
    icon: 'shield' as const,
    tag: 'BACKUP',
    title: 'Hold-to-SOS & Route Trace',
    description:
      'Trigger a calm countdown SOS beacon and record offline location breadcrumbs whenever personal safety feels uncertain.',
    tone: 'danger' as const,
  },
];

export function OnboardingFeaturesScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { completeOnboarding } = useSafeTrace();

  const getToneColors = (tone: 'primary' | 'info' | 'safe' | 'warning' | 'danger') =>
    ({
      primary: { bg: colors.primarySoft, fg: colors.primary },
      info: { bg: colors.infoSoft, fg: colors.info },
      safe: { bg: colors.safeSoft, fg: colors.safe },
      warning: { bg: colors.warningSoft, fg: colors.warning },
      danger: { bg: colors.dangerSoft, fg: colors.danger },
    })[tone];

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Key Features"
        subtitle="Tools built for calm, clear documentation"
        leftAction={{
          icon: 'arrow-back',
          label: 'Back to welcome',
          onPress: () => navigation.goBack(),
        }}
      />

      <OnboardingProgress currentStep={2} totalSteps={4} label="Features" />

      <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
        SafeTrace brings documentation, timeline organization, and personal safety tools into one
        quiet, easy-to-use workspace.
      </Text>

      <View style={styles.list}>
        {FEATURE_GROUPS.map((item) => {
          const palette = getToneColors(item.tone);
          return (
            <SurfaceCard key={item.title} padding="md" style={styles.featureCard}>
              <View style={[styles.iconWrap, { backgroundColor: palette.bg }]}>
                <Ionicons name={item.icon} size={22} color={palette.fg} />
              </View>
              <View style={styles.copy}>
                <View style={styles.titleRow}>
                  <Text style={[typography.subheading, { color: colors.text, flex: 1 }]}>
                    {item.title}
                  </Text>
                  <StatusBadge label={item.tag} tone={item.tone} />
                </View>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  {item.description}
                </Text>
              </View>
            </SurfaceCard>
          );
        })}
      </View>

      <SurfaceCard tone="muted" elevated={false} padding="md" style={styles.tipRow}>
        <Ionicons name="sparkles-outline" size={20} color={colors.primary} />
        <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>
          Tip: Sample contacts, trips, and incidents are preloaded so you can explore every feature
          right away — and clear them anytime in Settings.
        </Text>
      </SurfaceCard>

      <View style={styles.footer}>
        <PrimaryButton
          label="Next: Your Privacy"
          icon="arrow-forward"
          fullWidth
          onPress={() => navigation.navigate('OnboardingPrivacy')}
        />
        <PrimaryButton
          label="Skip to App"
          variant="ghost"
          fullWidth
          onPress={completeOnboarding}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.md,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: 5,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  footer: {
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
});
