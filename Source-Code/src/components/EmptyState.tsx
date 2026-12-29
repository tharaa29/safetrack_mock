import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { cardShadow, radius, spacing, typography } from '../theme';
import { PrimaryButton } from './PrimaryButton';

interface EmptyStateProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  actionLabel?: string;
  onActionPress?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onActionPress,
}: EmptyStateProps) {
  const { colors, isDark } = useTheme();

  return (
    <View
      style={[
        styles.card,
        !isDark && cardShadow(colors.shadow, 'soft'),
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
        <Ionicons name={icon} size={26} color={colors.primary} />
      </View>
      <Text style={[typography.heading, { color: colors.text, textAlign: 'center' }]}>
        {title}
      </Text>
      <Text style={[typography.body, { color: colors.textMuted, textAlign: 'center', maxWidth: 320 }]}>
        {description}
      </Text>
      {actionLabel && onActionPress ? (
        <View style={styles.actionWrap}>
          <PrimaryButton label={actionLabel} onPress={onActionPress} variant="secondary" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  actionWrap: {
    marginTop: spacing.md,
    alignSelf: 'stretch',
  },
});
