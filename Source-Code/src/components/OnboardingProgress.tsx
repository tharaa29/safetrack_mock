import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { spacing, typography } from '../theme';

interface OnboardingProgressProps {
  currentStep: number;
  totalSteps: number;
  label?: string;
}

export function OnboardingProgress({
  currentStep,
  totalSteps,
  label,
}: OnboardingProgressProps) {
  const { colors } = useTheme();

  return (
    <View
      style={styles.container}
      accessibilityLabel={`Step ${currentStep} of ${totalSteps}${label ? `, ${label}` : ''}`}
    >
      <View style={styles.dotsRow}>
        {Array.from({ length: totalSteps }).map((_, index) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === currentStep;
          const isCompleted = stepNumber < currentStep;
          return (
            <View
              key={`step_${stepNumber}`}
              style={[
                isActive ? styles.dotActive : styles.dot,
                {
                  backgroundColor: isActive
                    ? colors.primary
                    : isCompleted
                      ? `${colors.primary}70`
                      : colors.borderStrong,
                },
              ]}
            />
          );
        })}
      </View>
      <Text style={[typography.micro, { color: colors.textMuted }]}>
        {label ? `${label.toUpperCase()} · ` : ''}STEP {currentStep} OF {totalSteps}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dotActive: {
    width: 26,
    height: 6,
    borderRadius: 3,
  },
  dot: {
    width: 7,
    height: 6,
    borderRadius: 3,
  },
});
