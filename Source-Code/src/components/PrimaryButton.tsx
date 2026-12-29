import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { cardShadow, radius, spacing, typography } from '../theme';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'safe' | 'ghost';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function PrimaryButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  fullWidth = false,
  style,
}: PrimaryButtonProps) {
  const { colors, isDark } = useTheme();

  const stylesByVariant = {
    primary: {
      bg: colors.primary,
      border: colors.primary,
      fg: isDark ? '#0D1515' : '#FFFFFF',
      shadow: !isDark,
    },
    secondary: {
      bg: colors.surface,
      border: colors.borderStrong,
      fg: colors.text,
      shadow: false,
    },
    danger: {
      bg: colors.danger,
      border: colors.danger,
      fg: '#FFFFFF',
      shadow: !isDark,
    },
    safe: {
      bg: colors.safe,
      border: colors.safe,
      fg: isDark ? '#0D1515' : '#FFFFFF',
      shadow: !isDark,
    },
    ghost: {
      bg: 'transparent',
      border: 'transparent',
      fg: colors.primary,
      shadow: false,
    },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        fullWidth && styles.fullWidth,
        stylesByVariant.shadow && !disabled ? cardShadow(stylesByVariant.bg, 'soft') : null,
        {
          backgroundColor: stylesByVariant.bg,
          borderColor: stylesByVariant.border,
          opacity: disabled ? 0.48 : pressed ? 0.86 : 1,
          transform: [{ scale: pressed && !disabled ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={18} color={stylesByVariant.fg} /> : null}
      <Text style={[typography.bodyStrong, { color: stylesByVariant.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  fullWidth: {
    width: '100%',
  },
});
