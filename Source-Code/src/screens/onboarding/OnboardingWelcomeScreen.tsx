import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PrimaryButton } from '../../components/PrimaryButton';
import { SafeTraceLogo } from '../../components/SafeTraceLogo';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StatusBadge } from '../../components/StatusBadge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { OnboardingStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'OnboardingWelcome'>;

const FEATURES = [
  {
    icon: 'document-text' as const,
    title: 'Capture Events Clearly',
    description:
      'Log abusive messages, DMs, comments, threats, or impersonation attempts with accurate timestamps and key details.',
    tone: 'primary' as const,
  },
  {
    icon: 'layers' as const,
    title: 'Organize Context & Notes',
    description:
      'Tag each incident by category and severity, mark sensitive entries private, and append follow-up observations anytime.',
    tone: 'info' as const,
  },
  {
    icon: 'time' as const,
    title: 'Build a Calm Timeline',
    description:
      'Keep everything in one chronological log to spot recurring patterns without scrolling back through distressing threads.',
    tone: 'warning' as const,
  },
  {
    icon: 'shield-checkmark' as const,
    title: 'Share Only When Ready',
    description:
      'Records remain offline on your device. Export clean, formatted summaries for trusted contacts or support channels on your terms.',
    tone: 'safe' as const,
  },
];

const DOCUMENT_TYPES = [
  { icon: 'chatbubbles-outline' as const, label: 'DMs & Threats' },
  { icon: 'megaphone-outline' as const, label: 'Harassing Comments' },
  { icon: 'person-remove-outline' as const, label: 'Impersonation' },
  { icon: 'eye-off-outline' as const, label: 'Doxxing Risks' },
  { icon: 'repeat-outline' as const, label: 'Repeated Contact' },
  { icon: 'warning-outline' as const, label: 'Cyberbullying' },
];

const WORKFLOW_STEPS = [
  { number: '1', label: 'Record', detail: 'Save what happened & when' },
  { number: '2', label: 'Review', detail: 'Track patterns & updates' },
  { number: '3', label: 'Export', detail: 'Share only if you choose' },
];

export function OnboardingWelcomeScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { completeOnboarding } = useSafeTrace();
  const useNative = Platform.OS !== 'web';

  const heroOpacity = useRef(new Animated.Value(0)).current;
  const heroY = useRef(new Animated.Value(14)).current;
  const bodyOpacity = useRef(new Animated.Value(0)).current;
  const bodyY = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    Animated.stagger(120, [
      Animated.parallel([
        Animated.timing(heroOpacity, {
          toValue: 1,
          duration: 460,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: useNative,
        }),
        Animated.timing(heroY, {
          toValue: 0,
          duration: 460,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: useNative,
        }),
      ]),
      Animated.parallel([
        Animated.timing(bodyOpacity, {
          toValue: 1,
          duration: 480,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: useNative,
        }),
        Animated.timing(bodyY, {
          toValue: 0,
          duration: 480,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: useNative,
        }),
      ]),
    ]).start();
  }, [bodyOpacity, bodyY, heroOpacity, heroY, useNative]);

  const getToneColors = (tone: 'primary' | 'info' | 'warning' | 'safe') =>
    ({
      primary: { bg: colors.primarySoft, fg: colors.primary },
      info: { bg: colors.infoSoft, fg: colors.info },
      warning: { bg: colors.warningSoft, fg: colors.warning },
      safe: { bg: colors.safeSoft, fg: colors.safe },
    })[tone];

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']} contentStyle={styles.scrollContent}>
      {/* Step indicator */}
      <View style={styles.stepDots} accessibilityLabel="Step 1 of 3">
        <View style={[styles.stepDotActive, { backgroundColor: colors.primary }]} />
        <View style={[styles.stepDot, { backgroundColor: colors.borderStrong }]} />
        <View style={[styles.stepDot, { backgroundColor: colors.borderStrong }]} />
      </View>

      {/* Hero Section */}
      <Animated.View
        style={[
          styles.hero,
          { opacity: heroOpacity, transform: [{ translateY: heroY }] },
        ]}
      >
        <StatusBadge label="SAFE & PRIVATE SPACE" tone="primary" icon="lock-closed" />
        <View style={styles.logoWrap}>
          <SafeTraceLogo size={102} />
        </View>
        <Text style={[typography.hero, { color: colors.text, textAlign: 'center' }]}>
          Welcome to SafeTrace
        </Text>
        <Text
          style={[
            typography.body,
            { color: colors.textSecondary, textAlign: 'center', maxWidth: 420 },
          ]}
        >
          Your calm, supportive companion for documenting online harassment. Safely capture what
          happened, organize clear timelines, and keep your records private until you decide to
          share them.
        </Text>
      </Animated.View>

      {/* Main Content */}
      <Animated.View
        style={[
          styles.body,
          { opacity: bodyOpacity, transform: [{ translateY: bodyY }] },
        ]}
      >
        {/* How It Works 3-Step Strip */}
        <SurfaceCard tone="primary" elevated={false} padding="md">
          <Text style={[typography.micro, { color: colors.primary, textAlign: 'center' }]}>
            HOW SAFETRACE WORKS
          </Text>
          <View style={styles.stepsRow}>
            {WORKFLOW_STEPS.map((step, index) => (
              <React.Fragment key={step.number}>
                <View style={styles.stepItem}>
                  <View style={[styles.stepBadge, { backgroundColor: colors.surface }]}>
                    <Text style={[typography.bodyStrong, { color: colors.primary }]}>
                      {step.number}
                    </Text>
                  </View>
                  <Text style={[typography.bodyStrong, { color: colors.text }]}>{step.label}</Text>
                  <Text
                    style={[typography.caption, { color: colors.textSecondary, textAlign: 'center' }]}
                  >
                    {step.detail}
                  </Text>
                </View>
                {index < WORKFLOW_STEPS.length - 1 ? (
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={`${colors.primary}80`}
                    style={styles.stepArrow}
                  />
                ) : null}
              </React.Fragment>
            ))}
          </View>
        </SurfaceCard>

        {/* Feature Cards */}
        <View style={styles.sectionHeader}>
          <Text style={[typography.heading, { color: colors.text }]}>
            How SafeTrace Helps You Document
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            Designed to reduce stress while preserving important details.
          </Text>
        </View>

        <View style={styles.featuresList}>
          {FEATURES.map((item) => {
            const palette = getToneColors(item.tone);
            return (
              <SurfaceCard key={item.title} padding="md" style={styles.featureCard}>
                <View style={[styles.featureIcon, { backgroundColor: palette.bg }]}>
                  <Ionicons name={item.icon} size={22} color={palette.fg} />
                </View>
                <View style={styles.featureCopy}>
                  <Text style={[typography.subheading, { color: colors.text }]}>{item.title}</Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    {item.description}
                  </Text>
                </View>
              </SurfaceCard>
            );
          })}
        </View>

        {/* Documentable Incident Types */}
        <SurfaceCard tone="muted" elevated={false} padding="md">
          <Text style={[typography.subheading, { color: colors.text }]}>
            What You Can Document
          </Text>
          <View style={styles.chipWrap}>
            {DOCUMENT_TYPES.map((item) => (
              <View
                key={item.label}
                style={[
                  styles.typeChip,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Ionicons name={item.icon} size={14} color={colors.primary} />
                <Text style={[typography.caption, { color: colors.text }]}>{item.label}</Text>
              </View>
            ))}
          </View>
        </SurfaceCard>

        {/* Privacy Reassurance Banner */}
        <SurfaceCard tone="safe" elevated={false} padding="md" style={styles.privacyRow}>
          <View style={[styles.privacyIcon, { backgroundColor: colors.surface }]}>
            <Ionicons name="shield-checkmark" size={20} color={colors.safe} />
          </View>
          <View style={styles.privacyCopy}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>
              Private by Design — No Login Required
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              Your notes and incident logs stay stored offline on this device. You stay in full
              control of what gets exported or shared.
            </Text>
          </View>
        </SurfaceCard>

        {/* CTAs */}
        <View style={styles.footer}>
          <PrimaryButton
            label="Get Started"
            icon="arrow-forward"
            fullWidth
            onPress={() => navigation.navigate('OnboardingContacts')}
          />
          <PrimaryButton
            label="Skip to App"
            variant="ghost"
            fullWidth
            onPress={completeOnboarding}
          />
        </View>
      </Animated.View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xxxl,
  },
  stepDots: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  stepDotActive: {
    width: 24,
    height: 6,
    borderRadius: 3,
  },
  stepDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  hero: {
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing.xs,
  },
  logoWrap: {
    marginVertical: spacing.xs,
  },
  body: {
    gap: spacing.xl,
  },
  stepsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  stepItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  stepBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  stepArrow: {
    marginTop: 10,
  },
  sectionHeader: {
    gap: 2,
    marginBottom: -spacing.sm,
  },
  featuresList: {
    gap: spacing.md,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  featureIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureCopy: {
    flex: 1,
    gap: 3,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  privacyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  privacyCopy: {
    flex: 1,
    gap: 2,
  },
  footer: {
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
});
