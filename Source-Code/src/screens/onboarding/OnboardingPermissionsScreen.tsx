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

type Props = NativeStackScreenProps<OnboardingStackParamList, 'OnboardingPermissions'>;

const START_STEPS = [
  {
    number: '1',
    icon: 'add-circle-outline' as const,
    title: 'Log Your First Incident',
    description:
      'Open the Log tab (or tap Log Incident on Home) to save messages, timestamps, categories, and private context.',
    tone: 'primary' as const,
  },
  {
    number: '2',
    icon: 'people-outline' as const,
    title: 'Confirm Your Safety Circle',
    description:
      'Add at least one trusted contact in the Circle tab so you can reach out quickly or share a SafeTrip check-in.',
    tone: 'info' as const,
  },
  {
    number: '3',
    icon: 'share-social-outline' as const,
    title: 'Export When You Are Ready',
    description:
      'Review entries anytime in your timeline and share formatted summaries or a JSON backup from Settings.',
    tone: 'safe' as const,
  },
];

export function OnboardingPermissionsScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { snapshot, completeOnboarding } = useSafeTrace();

  const getToneColors = (tone: 'primary' | 'info' | 'safe') =>
    ({
      primary: { bg: colors.primarySoft, fg: colors.primary },
      info: { bg: colors.infoSoft, fg: colors.info },
      safe: { bg: colors.safeSoft, fg: colors.safe },
    })[tone];

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="How to Get Started"
        subtitle="You are ready to use SafeTrace"
        leftAction={{
          icon: 'arrow-back',
          label: 'Back to privacy',
          onPress: () => navigation.goBack(),
        }}
      />

      <OnboardingProgress currentStep={4} totalSteps={4} label="Get Started" />

      <SurfaceCard tone="primary" elevated={false} padding="lg" style={styles.bannerCard}>
        <View style={[styles.checkCircle, { backgroundColor: colors.surface }]}>
          <Ionicons name="checkmark-done" size={28} color={colors.primary} />
        </View>
        <StatusBadge label="ALL SET — NO LOGIN NEEDED" tone="primary" />
        <Text style={[typography.heading, { color: colors.text, textAlign: 'center' }]}>
          Three Simple Steps Forward
        </Text>
        <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
          Take things at your own pace. Everything below is available immediately inside SafeTrace.
        </Text>
      </SurfaceCard>

      <View style={styles.stepsList}>
        {START_STEPS.map((step) => {
          const palette = getToneColors(step.tone);
          return (
            <SurfaceCard key={step.number} padding="md" style={styles.stepCard}>
              <View style={[styles.stepBadge, { backgroundColor: palette.bg }]}>
                <Ionicons name={step.icon} size={22} color={palette.fg} />
              </View>
              <View style={styles.copy}>
                <Text style={[typography.micro, { color: palette.fg }]}>
                  STEP {step.number}
                </Text>
                <Text style={[typography.subheading, { color: colors.text }]}>{step.title}</Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  {step.description}
                </Text>
              </View>
            </SurfaceCard>
          );
        })}
      </View>

      {/* Optional quick jump to add a trusted contact */}
      <SurfaceCard
        padding="md"
        onPress={() => navigation.navigate('OnboardingContacts')}
        style={styles.contactCard}
      >
        <View style={[styles.contactIcon, { backgroundColor: colors.safeSoft }]}>
          <Ionicons name="person-add-outline" size={20} color={colors.safe} />
        </View>
        <View style={styles.copy}>
          <Text style={[typography.bodyStrong, { color: colors.text }]}>
            Optional: Add a Trusted Contact Now
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {snapshot.contacts.length} contact(s) ready in your Safety Circle
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      </SurfaceCard>

      <View style={styles.footer}>
        <PrimaryButton
          label="Start Using SafeTrace"
          icon="shield-checkmark"
          fullWidth
          onPress={completeOnboarding}
        />
        <Text style={[typography.caption, { color: colors.textMuted, textAlign: 'center' }]}>
          You can replay this guide anytime from Settings.
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  bannerCard: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  checkCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  stepsList: {
    gap: spacing.md,
  },
  stepCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  stepBadge: {
    width: 46,
    height: 46,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  contactIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
});
