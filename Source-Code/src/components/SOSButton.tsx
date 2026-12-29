import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { spacing, typography } from '../theme';

interface SOSButtonProps {
  onTrigger: () => void;
  active?: boolean;
  label?: string;
  helperText?: string;
  holdDurationMs?: number;
}

export function SOSButton({
  onTrigger,
  active = false,
  label = 'SOS',
  helperText = 'Hold for 1.2s to trigger emergency alert',
  holdDurationMs = 1200,
}: SOSButtonProps) {
  const { colors } = useTheme();
  const [holding, setHolding] = useState(false);
  const progress = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: active ? 750 : 1800,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [active, pulse]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handlePressIn = () => {
    if (active) {
      onTrigger();
      return;
    }
    setHolding(true);
    Animated.timing(progress, {
      toValue: 1,
      duration: holdDurationMs,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start();

    timerRef.current = setTimeout(() => {
      setHolding(false);
      progress.setValue(0);
      onTrigger();
    }, holdDurationMs);
  };

  const handlePressOut = () => {
    if (active) return;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setHolding(false);
    progress.stopAnimation();
    Animated.timing(progress, {
      toValue: 0,
      duration: 180,
      useNativeDriver: true,
    }).start();
  };

  const pulseScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, active ? 1.48 : 1.28],
  });
  const pulseOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [active ? 0.45 : 0.22, 0],
  });
  const fillScale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.01, 1],
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.ringContainer}>
        <Animated.View
          style={[
            styles.pulseRing,
            {
              backgroundColor: colors.danger,
              transform: [{ scale: pulseScale }],
              opacity: pulseOpacity,
            },
          ]}
        />
        <View style={[styles.outerRing, { borderColor: colors.dangerSoft }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              active ? 'Open active emergency SOS screen' : 'Hold to trigger emergency SOS'
            }
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={[
              styles.button,
              {
                backgroundColor: holding ? colors.dangerStrong : colors.danger,
                transform: [{ scale: holding ? 0.94 : 1 }],
              },
            ]}
          >
            <Animated.View
              style={[
                styles.holdFill,
                {
                  transform: [{ scale: fillScale }],
                  opacity: holding ? 0.28 : 0,
                },
              ]}
            />
            <Ionicons name={active ? 'radio' : 'warning'} size={28} color="#FFFFFF" />
            <Text style={styles.buttonText}>{active ? 'ACTIVE' : label}</Text>
          </Pressable>
        </View>
      </View>
      <Text style={[typography.caption, { color: holding ? colors.danger : colors.textMuted }]}>
        {active
          ? 'Emergency beacon active — tap to manage'
          : holding
            ? 'Keep holding to activate SOS…'
            : helperText}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  ringContainer: {
    width: 164,
    height: 164,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 132,
    height: 132,
    borderRadius: 66,
  },
  outerRing: {
    width: 146,
    height: 146,
    borderRadius: 73,
    borderWidth: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    width: 124,
    height: 124,
    borderRadius: 62,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    gap: 2,
    elevation: 6,
  },
  holdFill: {
    position: 'absolute',
    width: 124,
    height: 124,
    borderRadius: 62,
    backgroundColor: '#FFFFFF',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
});
