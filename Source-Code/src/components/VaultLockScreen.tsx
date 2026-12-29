import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SafeTraceLogo } from './SafeTraceLogo';
import { useTheme } from '../context/ThemeContext';
import { radius, spacing, typography } from '../theme';

interface VaultLockScreenProps {
  expectedPin: string;
  onUnlock: () => void;
}

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', 'del'],
] as const;

export function VaultLockScreen({ expectedPin, onUnlock }: VaultLockScreenProps) {
  const { colors } = useTheme();
  const [entered, setEntered] = useState('');
  const [error, setError] = useState('');

  const handleDigit = (digit: string) => {
    if (entered.length >= 4) return;
    const next = `${entered}${digit}`;
    setEntered(next);
    setError('');

    if (next.length === 4) {
      if (next === expectedPin) {
        setTimeout(() => {
          setEntered('');
          onUnlock();
        }, 120);
      } else {
        setTimeout(() => {
          setEntered('');
          setError('Incorrect PIN. Please try again.');
        }, 160);
      }
    }
  };

  const handleDelete = () => {
    setEntered((prev) => prev.slice(0, -1));
    setError('');
  };

  return (
    <SafeAreaView
      edges={['top', 'bottom', 'left', 'right']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={styles.top}>
        <SafeTraceLogo size={84} />
        <Text style={[typography.title, { color: colors.text }]}>SafeTrace Vault Locked</Text>
        <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
          Enter your local 4-digit PIN to view your private records.
        </Text>

        <View style={styles.dotsRow}>
          {[0, 1, 2, 3].map((index) => {
            const filled = index < entered.length;
            return (
              <View
                key={`pin_dot_${index}`}
                style={[
                  styles.pinDot,
                  {
                    backgroundColor: filled ? colors.primary : 'transparent',
                    borderColor: error ? colors.danger : filled ? colors.primary : colors.borderStrong,
                  },
                ]}
              />
            );
          })}
        </View>

        <Text style={[typography.caption, { color: error ? colors.danger : 'transparent', minHeight: 18 }]}>
          {error || ' '}
        </Text>
      </View>

      <View style={styles.keypad}>
        {KEYPAD_ROWS.map((row, rowIdx) => (
          <View key={`row_${rowIdx}`} style={styles.keypadRow}>
            {row.map((key, colIdx) => {
              if (key === '') {
                return <View key={`empty_${colIdx}`} style={styles.keySpacer} />;
              }
              if (key === 'del') {
                return (
                  <Pressable
                    key="del"
                    accessibilityRole="button"
                    accessibilityLabel="Delete digit"
                    onPress={handleDelete}
                    style={({ pressed }) => [
                      styles.keyBtn,
                      {
                        backgroundColor: colors.surfaceMuted,
                        opacity: pressed ? 0.65 : 1,
                      },
                    ]}
                  >
                    <Ionicons name="backspace-outline" size={22} color={colors.text} />
                  </Pressable>
                );
              }
              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={`Digit ${key}`}
                  onPress={() => handleDigit(key)}
                  style={({ pressed }) => [
                    styles.keyBtn,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      borderWidth: 1,
                      opacity: pressed ? 0.72 : 1,
                      transform: [{ scale: pressed ? 0.95 : 1 }],
                    },
                  ]}
                >
                  <Text style={[typography.title, typography.tabular, { color: colors.text }]}>
                    {key}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        <Ionicons name="lock-closed" size={13} color={colors.textMuted} />
        <Text style={[typography.micro, { color: colors.textMuted }]}>
          STORED LOCALLY · NO ACCOUNT REQUIRED
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 998,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  top: {
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing.xl,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginTop: spacing.sm,
  },
  pinDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
  },
  keypad: {
    width: '100%',
    maxWidth: 290,
    gap: spacing.md,
  },
  keypadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  keySpacer: {
    width: 74,
    height: 74,
  },
  keyBtn: {
    width: 74,
    height: 74,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
