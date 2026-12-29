import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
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

type Props = NativeStackScreenProps<OnboardingStackParamList, 'OnboardingPrivacy'>;

const PRIVACY_PROMISES = [
  {
    icon: 'phone-portrait-outline' as const,
    title: 'Stored Locally on Your Device',
    description:
      'All incident reports, follow-up notes, contacts, and route traces stay in offline local storage. Nothing is uploaded to external servers.',
  },
  {
    icon: 'person-outline' as const,
    title: 'No Account, Ads, or Tracking',
    description:
      'Use SafeTrace immediately with zero email signup, passwords, or behavioral tracking.',
  },
  {
    icon: 'lock-closed-outline' as const,
    title: 'You Control Every Share',
    description:
      'Mark sensitive entries as Private and decide if and when to export a formatted summary or notify a trusted contact.',
  },
  {
    icon: 'trash-outline' as const,
    title: 'Export or Erase Anytime',
    description:
      'Download a JSON backup of your records or wipe all local data in one tap from Settings.',
  },
];

export function OnboardingPrivacyScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { snapshot, updatePreferences, completeOnboarding } = useSafeTrace();

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Privacy & Control"
        subtitle="Your records belong strictly to you"
        leftAction={{
          icon: 'arrow-back',
          label: 'Back to features',
          onPress: () => navigation.goBack(),
        }}
      />

      <OnboardingProgress currentStep={3} totalSteps={4} label="Privacy" />

      <SurfaceCard tone="safe" elevated={false} padding="lg" style={styles.heroCard}>
        <View style={[styles.shieldCircle, { backgroundColor: colors.surface }]}>
          <Ionicons name="shield-checkmark" size={30} color={colors.safe} />
        </View>
        <StatusBadge label="OFFLINE-FIRST GUARANTEE" tone="safe" icon="lock-closed" />
        <Text style={[typography.heading, { color: colors.text, textAlign: 'center' }]}>
          Private by Default
        </Text>
        <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
          Documenting harassment takes courage. SafeTrace keeps every detail quiet, local, and
          completely under your control.
        </Text>
      </SurfaceCard>

      <View style={styles.list}>
        {PRIVACY_PROMISES.map((item) => (
          <SurfaceCard key={item.title} padding="md" style={styles.promiseRow}>
            <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
              <Ionicons name={item.icon} size={20} color={colors.primary} />
            </View>
            <View style={styles.copy}>
              <Text style={[typography.subheading, { color: colors.text }]}>{item.title}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                {item.description}
              </Text>
            </View>
          </SurfaceCard>
        ))}
      </View>

      <SurfaceCard padding="lg">
        <Text style={[typography.subheading, { color: colors.text }]}>
          Quick Privacy Defaults
        </Text>
        <View style={styles.toggleRow}>
          <View style={styles.copy}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>Silent SOS Mode</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Skip audio siren cue when triggering emergency alerts discreetly.
            </Text>
          </View>
          <Switch
            value={snapshot.preferences.silentSosMode}
            onValueChange={(value) => updatePreferences({ silentSosMode: value })}
          />
        </View>

        <View style={[styles.toggleRow, styles.divider, { borderTopColor: colors.border }]}>
          <View style={styles.copy}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>
              Live Trace Recording
            </Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Save simulated offline route breadcrumbs during active trips.
            </Text>
          </View>
          <Switch
            value={snapshot.preferences.shareLiveLocationByDefault}
            onValueChange={(value) => updatePreferences({ shareLiveLocationByDefault: value })}
          />
        </View>

        <View style={[styles.toggleRow, styles.divider, { borderTopColor: colors.border }]}>
          <View style={styles.copy}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>Haptic Feedback</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Gentle tactile confirmation for check-ins and SOS holds.
            </Text>
          </View>
          <Switch
            value={snapshot.preferences.hapticsEnabled}
            onValueChange={(value) => updatePreferences({ hapticsEnabled: value })}
          />
        </View>
      </SurfaceCard>

      <View style={styles.footer}>
        <PrimaryButton
          label="Next: How to Get Started"
          icon="arrow-forward"
          fullWidth
          onPress={() => navigation.navigate('OnboardingPermissions')}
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
  heroCard: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  shieldCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  list: {
    gap: spacing.md,
  },
  promiseRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  divider: {
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  footer: {
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
});
