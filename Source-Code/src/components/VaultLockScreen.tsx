import React, { useCallback, useEffect, useState } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import { BackHandler, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrimaryButton } from './PrimaryButton';
import { SafeTraceLogo } from './SafeTraceLogo';
import { useTheme } from '../context/ThemeContext';
import { radius, spacing, typography } from '../theme';

interface VaultLockScreenProps {
  expectedPin: string | null;
  biometricEnabled: boolean;
  onUnlock: () => void;
}

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['bio', '0', 'del'],
] as const;

export function VaultLockScreen({
  expectedPin,
  biometricEnabled,
  onUnlock,
}: VaultLockScreenProps) {
  const { colors } = useTheme();
  const [entered, setEntered] = useState('');
  const [error, setError] = useState('');
  const [bioAvailable, setBioAvailable] = useState(false);

  const attemptBiometric = useCallback(async () => {
    if (Platform.OS === 'web') {
      setError('Biometric unlock is available on Android and iOS devices.');
      return;
    }
    try {
      const hasHw = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hasHw || !enrolled) {
        setError('Biometric authentication is not set up on this device.');
        return;
      }
      const res = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock SafeTrace Vault',
        cancelLabel: expectedPin ? 'Use PIN' : 'Cancel',
        fallbackLabel: 'Use Device Passcode',
      });
      if (res.success) {
        setError('');
        onUnlock();
      } else {
        setError('Authentication cancelled or not recognized.');
      }
    } catch {
      setError('Unable to run biometric check right now.');
    }
  }, [expectedPin, onUnlock]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!biometricEnabled || Platform.OS === 'web') {
      setBioAvailable(false);
      return;
    }
    Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
    ])
      .then(([hasHw, enrolled]) => {
        const ok = hasHw && enrolled;
        setBioAvailable(ok);
        if (ok) {
          attemptBiometric();
        }
      })
      .catch(() => setBioAvailable(false));
  }, [biometricEnabled, attemptBiometric]);

  const handleDigit = (digit: string) => {
    if (!expectedPin || entered.length >= 4) return;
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
          {expectedPin
            ? 'Enter your local 4-digit PIN or use biometrics to continue.'
            : 'Authenticate with biometrics to access your private records.'}
        </Text>

        {expectedPin ? (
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
                      borderColor: error
                        ? colors.danger
                        : filled
                          ? colors.primary
                          : colors.borderStrong,
                    },
                  ]}
                />
              );
            })}
          </View>
        ) : null}

        <Text
          style={[
            typography.caption,
            { color: error ? colors.danger : 'transparent', minHeight: 18, textAlign: 'center' },
          ]}
        >
          {error || ' '}
        </Text>
      </View>

      {expectedPin ? (
        <View style={styles.keypad}>
          {KEYPAD_ROWS.map((row, rowIdx) => (
            <View key={`row_${rowIdx}`} style={styles.keypadRow}>
              {row.map((key) => {
                if (key === 'bio') {
                  if (!biometricEnabled || !bioAvailable) {
                    return <View key="bio_empty" style={styles.keySpacer} />;
                  }
                  return (
                    <Pressable
                      key="bio"
                      accessibilityRole="button"
                      accessibilityLabel="Unlock with biometrics"
                      onPress={attemptBiometric}
                      style={({ pressed }) => [
                        styles.keyBtn,
                        { backgroundColor: colors.primarySoft, opacity: pressed ? 0.65 : 1 },
                      ]}
                    >
                      <Ionicons name="finger-print" size={26} color={colors.primary} />
                    </Pressable>
                  );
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
                        { backgroundColor: colors.surfaceMuted, opacity: pressed ? 0.65 : 1 },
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
      ) : (
        <View style={styles.bioOnlyBox}>
          <PrimaryButton
            label="Unlock With Biometrics"
            icon="finger-print"
            fullWidth
            onPress={attemptBiometric}
          />
          {!bioAvailable ? (
            <PrimaryButton
              label="Continue (Biometrics Unavailable)"
              variant="secondary"
              fullWidth
              onPress={onUnlock}
            />
          ) : null}
        </View>
      )}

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
  bioOnlyBox: {
    width: '100%',
    maxWidth: 320,
    gap: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
