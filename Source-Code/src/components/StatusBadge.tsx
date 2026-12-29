import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { radius, spacing, typography } from '../theme';

export type BadgeTone = 'safe' | 'warning' | 'danger' | 'info' | 'primary' | 'neutral';

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: keyof typeof Ionicons.glyphMap;
  dot?: boolean;
}

export function StatusBadge({ label, tone = 'neutral', icon, dot = false }: StatusBadgeProps) {
  const { colors } = useTheme();

  const palette = {
    safe: { bg: colors.safeSoft, fg: colors.safe, border: `${colors.safe}2E` },
    warning: { bg: colors.warningSoft, fg: colors.warning, border: `${colors.warning}38` },
    danger: { bg: colors.dangerSoft, fg: colors.danger, border: `${colors.danger}38` },
    info: { bg: colors.infoSoft, fg: colors.info, border: `${colors.info}2E` },
    primary: { bg: colors.primarySoft, fg: colors.primary, border: `${colors.primary}2E` },
    neutral: { bg: colors.surfaceMuted, fg: colors.textSecondary, border: colors.border },
  }[tone];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg, borderColor: palette.border },
      ]}
    >
      {dot ? <View style={[styles.dot, { backgroundColor: palette.fg }]} /> : null}
      {icon ? <Ionicons name={icon} size={12} color={palette.fg} /> : null}
      <Text style={[typography.micro, { color: palette.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.md - 2,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
