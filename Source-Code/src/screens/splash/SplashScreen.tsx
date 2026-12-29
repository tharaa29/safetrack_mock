import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SafeTraceLogo } from '../../components/SafeTraceLogo';
import { useTheme } from '../../context/ThemeContext';
import { radius, spacing, typography } from '../../theme';

interface SplashScreenProps {
  ready: boolean;
  onFinish: () => void;
  minimumDurationMs?: number;
}

const STATUS_MESSAGES = [
  'Securing offline safety vault…',
  'Checking trusted circle…',
  'Ready to trace safely',
];

const PROGRESS_TRACK_WIDTH = 220;

export function SplashScreen({
  ready,
  onFinish,
  minimumDurationMs = 2200,
}: SplashScreenProps) {
  const { colors, isDark } = useTheme();
  const useNative = Platform.OS !== 'web';

  const [minElapsed, setMinElapsed] = useState(false);
  const [statusIndex, setStatusIndex] = useState(0);
  const finishedRef = useRef(false);

  // Entrance & exit animations
  const screenOpacity = useRef(new Animated.Value(1)).current;
  const screenScale = useRef(new Animated.Value(1)).current;

  const logoScale = useRef(new Animated.Value(0.68)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;

  const titleOpacity = useRef(new Animated.Value(0)).current;
  const titleTranslateY = useRef(new Animated.Value(16)).current;

  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineTranslateY = useRef(new Animated.Value(12)).current;

  const footerOpacity = useRef(new Animated.Value(0)).current;

  // Continuous ambient animations
  const ringPulseA = useRef(new Animated.Value(0)).current;
  const ringPulseB = useRef(new Animated.Value(0)).current;
  const progressTranslate = useRef(new Animated.Value(-PROGRESS_TRACK_WIDTH)).current;

  const dot1 = useRef(new Animated.Value(0.35)).current;
  const dot2 = useRef(new Animated.Value(0.35)).current;
  const dot3 = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    // 1. Minimum display timer so the animation finishes gracefully
    const minTimer = setTimeout(() => setMinElapsed(true), minimumDurationMs);

    // 2. Gentle status message progression
    const msgTimer1 = setTimeout(() => setStatusIndex(1), Math.round(minimumDurationMs * 0.42));
    const msgTimer2 = setTimeout(() => setStatusIndex(2), Math.round(minimumDurationMs * 0.8));

    // 3. Staggered entrance sequence
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 6,
          tension: 65,
          useNativeDriver: useNative,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 500,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: useNative,
        }),
      ]),
      Animated.parallel([
        Animated.timing(titleOpacity, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: useNative,
        }),
        Animated.timing(titleTranslateY, {
          toValue: 0,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: useNative,
        }),
      ]),
      Animated.parallel([
        Animated.timing(taglineOpacity, {
          toValue: 1,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: useNative,
        }),
        Animated.timing(taglineTranslateY, {
          toValue: 0,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: useNative,
        }),
        Animated.timing(footerOpacity, {
          toValue: 1,
          duration: 400,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: useNative,
        }),
      ]),
    ]).start();

    // 4. Smooth progress bar fill
    Animated.timing(progressTranslate, {
      toValue: 0,
      duration: Math.max(minimumDurationMs - 250, 900),
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      useNativeDriver: useNative,
    }).start();

    // 5. Calm dual-ring radar pulse
    const createPulseLoop = (value: Animated.Value, delayMs: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delayMs),
          Animated.timing(value, {
            toValue: 1,
            duration: 2400,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: useNative,
          }),
          Animated.timing(value, {
            toValue: 0,
            duration: 0,
            useNativeDriver: useNative,
          }),
        ])
      );

    const pulseA = createPulseLoop(ringPulseA, 0);
    const pulseB = createPulseLoop(ringPulseB, 1100);
    pulseA.start();
    pulseB.start();

    // 6. Soft three-dot breathing wave
    const createDotLoop = (value: Animated.Value, delayMs: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delayMs),
          Animated.timing(value, {
            toValue: 1,
            duration: 420,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: useNative,
          }),
          Animated.timing(value, {
            toValue: 0.35,
            duration: 420,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: useNative,
          }),
          Animated.delay(360),
        ])
      );

    const d1 = createDotLoop(dot1, 0);
    const d2 = createDotLoop(dot2, 180);
    const d3 = createDotLoop(dot3, 360);
    d1.start();
    d2.start();
    d3.start();

    return () => {
      clearTimeout(minTimer);
      clearTimeout(msgTimer1);
      clearTimeout(msgTimer2);
      pulseA.stop();
      pulseB.stop();
      d1.stop();
      d2.stop();
      d3.stop();
    };
  }, [
    dot1,
    dot2,
    dot3,
    footerOpacity,
    logoOpacity,
    logoScale,
    minimumDurationMs,
    progressTranslate,
    ringPulseA,
    ringPulseB,
    taglineOpacity,
    taglineTranslateY,
    titleOpacity,
    titleTranslateY,
    useNative,
  ]);

  // Smooth fade-out once hydrated AND minimum animation duration finished
  useEffect(() => {
    if (!ready || !minElapsed || finishedRef.current) return;
    finishedRef.current = true;

    Animated.parallel([
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: useNative,
      }),
      Animated.timing(screenScale, {
        toValue: 1.04,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: useNative,
      }),
    ]).start(() => {
      onFinish();
    });
  }, [minElapsed, onFinish, ready, screenOpacity, screenScale, useNative]);

  const pulseAScale = ringPulseA.interpolate({
    inputRange: [0, 1],
    outputRange: [0.95, 2.05],
  });
  const pulseAOpacity = ringPulseA.interpolate({
    inputRange: [0, 0.2, 1],
    outputRange: [0, 0.32, 0],
  });

  const pulseBScale = ringPulseB.interpolate({
    inputRange: [0, 1],
    outputRange: [0.95, 2.05],
  });
  const pulseBOpacity = ringPulseB.interpolate({
    inputRange: [0, 0.2, 1],
    outputRange: [0, 0.26, 0],
  });

  return (
    <Animated.View
      pointerEvents="auto"
      accessibilityLabel="SafeTrace loading screen"
      style={[
        styles.overlay,
        {
          backgroundColor: colors.background,
          opacity: screenOpacity,
          transform: [{ scale: screenScale }],
        },
      ]}
    >
      {/* Ambient calming backdrop circles */}
      <View
        style={[
          styles.orbTopRight,
          { backgroundColor: isDark ? `${colors.primary}1F` : `${colors.primary}14` },
        ]}
      />
      <View
        style={[
          styles.orbBottomLeft,
          { backgroundColor: isDark ? `${colors.safe}1C` : `${colors.safe}14` },
        ]}
      />
      <View
        style={[
          styles.orbCenterGlow,
          { backgroundColor: isDark ? `${colors.primary}14` : colors.primarySoft },
        ]}
      />

      <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={styles.safe}>
        {/* Top subtle trust pill */}
        <Animated.View style={[styles.topPillWrap, { opacity: footerOpacity }]}>
          <View
            style={[
              styles.trustPill,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <Ionicons name="lock-closed" size={12} color={colors.primary} />
            <Text style={[typography.micro, { color: colors.textSecondary }]}>
              OFFLINE-FIRST PRIVACY
            </Text>
          </View>
        </Animated.View>

        {/* Center Brand Showcase */}
        <View style={styles.center}>
          <View style={styles.logoStage}>
            <Animated.View
              style={[
                styles.radarRing,
                {
                  borderColor: colors.primary,
                  opacity: pulseAOpacity,
                  transform: [{ scale: pulseAScale }],
                },
              ]}
            />
            <Animated.View
              style={[
                styles.radarRing,
                {
                  borderColor: colors.safe,
                  opacity: pulseBOpacity,
                  transform: [{ scale: pulseBScale }],
                },
              ]}
            />
            <Animated.View
              style={{
                opacity: logoOpacity,
                transform: [{ scale: logoScale }],
              }}
            >
              <SafeTraceLogo size={118} />
            </Animated.View>
          </View>

          <Animated.View
            style={[
              styles.textGroup,
              {
                opacity: titleOpacity,
                transform: [{ translateY: titleTranslateY }],
              },
            ]}
          >
            <Text style={[styles.appName, { color: colors.text }]}>SafeTrace</Text>
          </Animated.View>

          <Animated.View
            style={[
              styles.taglineWrap,
              {
                opacity: taglineOpacity,
                transform: [{ translateY: taglineTranslateY }],
              },
            ]}
          >
            <Text style={[typography.subheading, { color: colors.primary, textAlign: 'center' }]}>
              Trace Safely. Stay Connected.
            </Text>
            <Text
              style={[
                typography.caption,
                { color: colors.textMuted, textAlign: 'center', maxWidth: 280 },
              ]}
            >
              Calm personal safety, live trip check-ins, and private incident logging.
            </Text>
          </Animated.View>
        </View>

        {/* Bottom Smooth Loading Indicator */}
        <Animated.View style={[styles.footer, { opacity: footerOpacity }]}>
          <View style={styles.dotsRow}>
            {[dot1, dot2, dot3].map((dotAnim, index) => (
              <Animated.View
                key={`dot_${index}`}
                style={[
                  styles.loadingDot,
                  {
                    backgroundColor: colors.primary,
                    opacity: dotAnim,
                    transform: [
                      {
                        scale: dotAnim.interpolate({
                          inputRange: [0.35, 1],
                          outputRange: [0.85, 1.18],
                        }),
                      },
                    ],
                  },
                ]}
              />
            ))}
          </View>

          <View
            style={[
              styles.progressTrack,
              { backgroundColor: isDark ? colors.surfaceMuted : colors.border },
            ]}
          >
            <Animated.View
              style={[
                styles.progressFill,
                {
                  backgroundColor: colors.primary,
                  transform: [{ translateX: progressTranslate }],
                },
              ]}
            />
          </View>

          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            {STATUS_MESSAGES[statusIndex]}
          </Text>
        </Animated.View>
      </SafeAreaView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 999,
    overflow: 'hidden',
  },
  safe: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  orbTopRight: {
    position: 'absolute',
    top: -110,
    right: -90,
    width: 310,
    height: 310,
    borderRadius: 155,
  },
  orbBottomLeft: {
    position: 'absolute',
    bottom: -120,
    left: -100,
    width: 320,
    height: 320,
    borderRadius: 160,
  },
  orbCenterGlow: {
    position: 'absolute',
    top: '28%',
    alignSelf: 'center',
    width: 280,
    height: 280,
    borderRadius: 140,
    opacity: 0.45,
  },
  topPillWrap: {
    paddingTop: spacing.sm,
  },
  trustPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  center: {
    alignItems: 'center',
    gap: spacing.lg,
  },
  logoStage: {
    width: 176,
    height: 176,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radarRing: {
    position: 'absolute',
    width: 118,
    height: 118,
    borderRadius: 59,
    borderWidth: 1.5,
  },
  textGroup: {
    alignItems: 'center',
  },
  appName: {
    fontSize: 38,
    fontWeight: '800',
    letterSpacing: -1,
    lineHeight: 44,
  },
  taglineWrap: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  footer: {
    alignItems: 'center',
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  progressTrack: {
    width: PROGRESS_TRACK_WIDTH,
    height: 5,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    width: PROGRESS_TRACK_WIDTH,
    height: 5,
    borderRadius: radius.pill,
  },
});
