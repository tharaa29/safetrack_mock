import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { cardShadow, radius, spacing } from '../theme';

export type CardTone = 'default' | 'muted' | 'primary' | 'safe' | 'warning' | 'danger';

interface SurfaceCardProps {
  children: React.ReactNode;
  tone?: CardTone;
  elevated?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  padding?: 'sm' | 'md' | 'lg' | 'xl';
}

export function SurfaceCard({
  children,
  tone = 'default',
  elevated = true,
  onPress,
  style,
  padding = 'lg',
}: SurfaceCardProps) {
  const { colors, isDark } = useTheme();

  const palette = {
    default: { bg: colors.surface, border: colors.border },
    muted: { bg: colors.surfaceMuted, border: colors.border },
    primary: { bg: colors.primarySoft, border: `${colors.primary}38` },
    safe: { bg: colors.safeSoft, border: `${colors.safe}38` },
    warning: { bg: colors.warningSoft, border: `${colors.warning}45` },
    danger: { bg: colors.dangerSoft, border: `${colors.danger}45` },
  }[tone];

  const padValue = {
    sm: spacing.md,
    md: spacing.lg,
    lg: spacing.xl,
    xl: spacing.xxl,
  }[padding];

  const baseStyle = [
    styles.card,
    {
      backgroundColor: palette.bg,
      borderColor: palette.border,
      padding: padValue,
    },
    elevated && !isDark && tone === 'default' ? cardShadow(colors.shadow, 'soft') : null,
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          ...baseStyle,
          pressed ? styles.pressed : null,
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={baseStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    borderWidth: 1,
    gap: spacing.md,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.988 }],
  },
});
