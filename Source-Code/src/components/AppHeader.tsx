import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { cardShadow, radius, spacing, typography } from '../theme';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  leftAction?: {
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
    label: string;
  };
  rightAction?: {
    icon: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
    label: string;
    badgeCount?: number;
  };
}

export function AppHeader({ title, subtitle, leftAction, rightAction }: AppHeaderProps) {
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.leftRow}>
        {leftAction ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={leftAction.label}
            onPress={leftAction.onPress}
            style={({ pressed }) => [
              styles.iconButton,
              !isDark && cardShadow(colors.shadow, 'soft'),
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: pressed ? 0.72 : 1,
                transform: [{ scale: pressed ? 0.96 : 1 }],
              },
            ]}
          >
            <Ionicons name={leftAction.icon} size={20} color={colors.text} />
          </Pressable>
        ) : null}
        <View style={styles.titleBlock}>
          <Text style={[typography.title, { color: colors.text }]} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[typography.caption, { color: colors.textMuted }]} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      {rightAction ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={rightAction.label}
          onPress={rightAction.onPress}
          style={({ pressed }) => [
            styles.iconButton,
            !isDark && cardShadow(colors.shadow, 'soft'),
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: pressed ? 0.72 : 1,
              transform: [{ scale: pressed ? 0.96 : 1 }],
            },
          ]}
        >
          <Ionicons name={rightAction.icon} size={20} color={colors.text} />
          {rightAction.badgeCount && rightAction.badgeCount > 0 ? (
            <View style={[styles.badge, { backgroundColor: colors.danger }]}>
              <Text style={styles.badgeText}>
                {rightAction.badgeCount > 9 ? '9+' : rightAction.badgeCount}
              </Text>
            </View>
          ) : null}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xxs,
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
});
