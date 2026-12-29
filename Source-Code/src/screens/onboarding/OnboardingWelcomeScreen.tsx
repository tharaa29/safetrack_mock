import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StatusBadge } from '../../components/StatusBadge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { OnboardingStackParamList } from '../../navigation/types';
import { spacing, typography } from '../../theme';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'OnboardingWelcome'>;

const PILLARS = [
  {
    icon: 'shield' as const,
    title: 'Calm Hold-to-SOS',
    description: 'Trigger a countdown emergency alert with live location in one reassuring gesture.',
  },
  {
    icon: 'navigate-circle' as const,
    title: 'Private Breadcrumb Trace',
    description: 'Record routes, safe zones, and manual check-in pins offline on your device.',
  },
  {
    icon: 'people' as const,
    title: 'Trusted Safety Circle',
    description: 'Stay connected with loved ones using timed SafeTrips and gentle check-in prompts.',
  },
];

export function OnboardingWelcomeScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { completeOnboarding } = useSafeTrace();

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']} contentStyle={styles.content}>
      <View style={styles.top}>
        <StatusBadge label="OFFLINE-FIRST PRIVACY" tone="primary" icon="lock-closed" />
        <View style={[styles.logoHalo, { backgroundColor: colors.primarySoft }]}>
          <View style={[styles.logoCircle, { backgroundColor: colors.surface }]}>
            <Ionicons name="shield-checkmark" size={44} color={colors.primary} />
          </View>
        </View>
        <Text style={[typography.hero, { color: colors.text, textAlign: 'center' }]}>
          Welcome to SafeTrace
        </Text>
        <Text
          style={[
            typography.body,
            { color: colors.textSecondary, textAlign: 'center', maxWidth: 380 },
          ]}
        >
          A calm, modern companion for personal safety, guided trip check-ins, and effortless
          incident tracing — kept privately on your device.
        </Text>
      </View>

      <View style={styles.pillars}>
        {PILLARS.map((item) => (
          <SurfaceCard key={item.title} padding="md" style={styles.pillarRow}>
            <View style={[styles.pillarIcon, { backgroundColor: colors.primarySoft }]}>
              <Ionicons name={item.icon} size={22} color={colors.primary} />
            </View>
            <View style={styles.pillarCopy}>
              <Text style={[typography.subheading, { color: colors.text }]}>{item.title}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                {item.description}
              </Text>
            </View>
          </SurfaceCard>
        ))}
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          label="Set Up Safety Circle"
          icon="arrow-forward"
          fullWidth
          onPress={() => navigation.navigate('OnboardingContacts')}
        />
        <PrimaryButton
          label="Skip & Explore Sample App"
          variant="ghost"
          fullWidth
          onPress={completeOnboarding}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  top: {
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing.xl,
  },
  logoHalo: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  logoCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillars: {
    gap: spacing.md,
  },
  pillarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  pillarIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillarCopy: {
    flex: 1,
    gap: 2,
  },
  footer: {
    gap: spacing.xs,
    paddingTop: spacing.sm,
  },
});
