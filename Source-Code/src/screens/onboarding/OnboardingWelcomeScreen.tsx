import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StatusBadge } from '../../components/StatusBadge';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { OnboardingStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'OnboardingWelcome'>;

const PILLARS = [
  {
    icon: 'warning' as const,
    title: 'Instant Hold-to-SOS',
    description: 'Trigger a countdown emergency beacon with live location alerts in one gesture.',
  },
  {
    icon: 'navigate-circle' as const,
    title: 'Live Breadcrumb Trace',
    description: 'Track routes, safe zones, and manual check-in pins offline on your device.',
  },
  {
    icon: 'people' as const,
    title: 'Trusted Safety Circle',
    description: 'Keep family and friends coordinated with timed SafeTrips and overdue prompts.',
  },
];

export function OnboardingWelcomeScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { completeOnboarding } = useSafeTrace();

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']} contentStyle={styles.content}>
      <View style={styles.top}>
        <StatusBadge label="OFFLINE-FIRST PRIVACY" tone="primary" icon="lock-closed" />
        <View style={[styles.logoCircle, { backgroundColor: colors.primarySoft }]}>
          <Ionicons name="shield-checkmark" size={44} color={colors.primary} />
        </View>
        <Text style={[typography.hero, { color: colors.text, textAlign: 'center' }]}>
          Welcome to SafeTrace
        </Text>
        <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
          Your calm, reliable companion for personal safety, guided trip check-ins, and clear
          incident tracing — stored locally on your device.
        </Text>
      </View>

      <View style={styles.pillars}>
        {PILLARS.map((item) => (
          <View
            key={item.title}
            style={[
              styles.pillarCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={[styles.pillarIcon, { backgroundColor: colors.primarySoft }]}>
              <Ionicons name={item.icon} size={20} color={colors.primary} />
            </View>
            <View style={styles.pillarCopy}>
              <Text style={[typography.subheading, { color: colors.text }]}>{item.title}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                {item.description}
              </Text>
            </View>
          </View>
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
    justifyContent: 'space-between',
    gap: spacing.xl,
  },
  top: {
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing.xl,
  },
  logoCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  pillars: {
    gap: spacing.md,
  },
  pillarCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
  },
  pillarIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillarCopy: {
    flex: 1,
    gap: 2,
  },
  footer: {
    gap: spacing.xs,
    paddingTop: spacing.md,
  },
});
