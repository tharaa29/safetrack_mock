import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { cardShadow, radius, spacing, typography } from '../theme';

interface MetricCardProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  subtitle?: string;
  tone?: 'primary' | 'safe' | 'warning' | 'danger' | 'info';
  onPress?: () => void;
}

export function MetricCard({
  icon,
  label,
  value,
  subtitle,
  tone = 'primary',
  onPress,
}: MetricCardProps) {
  const { colors, isDark } = useTheme();
  const palette = {
    primary: { bg: colors.primarySoft, fg: colors.primary },
    safe: { bg: colors.safeSoft, fg: colors.safe },
    warning: { bg: colors.warningSoft, fg: colors.warning },
    danger: { bg: colors.dangerSoft, fg: colors.danger },
    info: { bg: colors.infoSoft, fg: colors.info },
  }[tone];

  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        !isDark && cardShadow(colors.shadow, 'soft'),
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed && onPress ? 0.88 : 1,
          transform: [{ scale: pressed && onPress ? 0.985 : 1 }],
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={[styles.iconWrap, { backgroundColor: palette.bg }]}>
          <Ionicons name={icon} size={18} color={palette.fg} />
        </View>
        {onPress ? (
          <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
        ) : null}
      </View>
      <Text style={[typography.title, typography.tabular, { color: colors.text }]} numberOfLines={1}>
        {value}
      </Text>
      <Text style={[typography.bodyStrong, { color: colors.textSecondary }]} numberOfLines={1}>
        {label}
      </Text>
      {subtitle ? (
        <Text style={[typography.caption, { color: colors.textMuted }]} numberOfLines={1}>
          {subtitle}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 140,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg,
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
