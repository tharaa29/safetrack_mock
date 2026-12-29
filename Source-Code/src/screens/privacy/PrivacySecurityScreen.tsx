import React, { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import { Platform, Pressable, Share, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SectionHeader } from '../../components/SectionHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';
import {
  computeLocalStorageAudit,
  formatByteSize,
  isValidVaultPin,
  redactSensitiveText,
  SAFETRACE_STORAGE_KEYS,
} from '../../utils/privacy';
import type { StorageAuditSummary } from '../../utils/privacy';

type Nav = NativeStackNavigationProp<RootStackParamList, 'PrivacySecurity'>;

export function PrivacySecurityScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const {
    snapshot,
    updatePreferences,
    lockVault,
    triggerQuickExit,
    clearAllData,
    getExportJson,
  } = useSafeTrace();

  const [audit, setAudit] = useState<StorageAuditSummary | null>(null);
  const [bioStatus, setBioStatus] = useState<string>('Checking device support…');
  const [bioSupported, setBioSupported] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'web') {
      setBioSupported(false);
      setBioStatus('Available on Android & iOS devices with Face ID / Fingerprint.');
      return;
    }
    Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
    ])
      .then(([hasHw, enrolled]) => {
        if (hasHw && enrolled) {
          setBioSupported(true);
          setBioStatus('Ready — Face ID / Fingerprint enrolled on this device.');
        } else if (hasHw) {
          setBioSupported(false);
          setBioStatus('Biometric sensor detected, but none enrolled in device settings.');
        } else {
          setBioSupported(false);
          setBioStatus('No biometric hardware detected; use the 4-digit PIN lock.');
        }
      })
      .catch(() => {
        setBioSupported(false);
        setBioStatus('Biometric status unavailable right now.');
      });
  }, []);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinNotice, setPinNotice] = useState('');
  const [showRedactor, setShowRedactor] = useState(false);
  const [sampleText, setSampleText] = useState(
    'Contacted by sender@example.com from +91 98450 11204 on Dec 29.'
  );
  const [confirmWipe, setConfirmWipe] = useState(false);

  const loadAudit = useCallback(() => {
    AsyncStorage.multiGet(SAFETRACE_STORAGE_KEYS.map((item) => item.key))
      .then((pairs) => {
        setAudit(computeLocalStorageAudit(pairs));
      })
      .catch(() => undefined);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAudit();
    }, [loadAudit])
  );

  const hasPin = Boolean(snapshot.preferences.vaultPin);
  const hasBiometric = Boolean(snapshot.preferences.biometricLockEnabled);
  const isLockConfigured = hasPin || hasBiometric;
  const privateCount = snapshot.incidents.filter((i) => i.isPrivate).length;

  const handleSavePin = () => {
    const trimmed = pinInput.trim();
    if (!isValidVaultPin(trimmed)) {
      setPinError('Enter exactly 4 digits (0–9) for your local Vault PIN.');
      return;
    }
    updatePreferences({ vaultPin: trimmed });
    setPinInput('');
    setPinError('');
    setPinNotice('Local 4-digit PIN saved on this device.');
    setTimeout(() => setPinNotice(''), 2500);
  };

  const handleRemovePin = () => {
    updatePreferences({ vaultPin: null });
    setPinError('');
    setPinNotice('Vault PIN removed.');
    setTimeout(() => setPinNotice(''), 2500);
  };

  const handleExportBackup = async () => {
    try {
      await Share.share({
        title: 'SafeTrace Offline Backup (JSON)',
        message: getExportJson(),
      });
    } catch {
      // ignore cancel
    }
  };

  const handleCompleteWipe = async () => {
    await clearAllData();
    setConfirmWipe(false);
    loadAudit();
    setPinNotice('All local SafeTrace records and progress wiped.');
    setTimeout(() => setPinNotice(''), 3000);
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Privacy & Security"
        subtitle="Zero-account local storage & vault lock"
        leftAction={{
          icon: 'arrow-back',
          label: 'Back',
          onPress: () => navigation.goBack(),
        }}
      />

      {/* Guarantee Hero */}
      <SurfaceCard tone="safe" elevated={false} padding="lg">
        <View style={styles.heroRow}>
          <View style={[styles.heroIcon, { backgroundColor: colors.surface }]}>
            <Ionicons name="shield-checkmark" size={28} color={colors.safe} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <StatusBadge label="NO ACCOUNT · 100% LOCAL" tone="safe" icon="lock-closed" />
            <Text style={[typography.heading, { color: colors.text }]}>
              Your Data Stays on This Device
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              SafeTrace requires zero sign-up, uploads nothing to external servers, and gives you
              full control to lock, export, or erase everything locally.
            </Text>
          </View>
        </View>

        <View style={styles.metricsRow}>
          <View style={[styles.pillStat, { backgroundColor: colors.surface }]}>
            <Text style={[typography.subheading, typography.tabular, { color: colors.safe }]}>
              0
            </Text>
            <Text style={[typography.micro, { color: colors.textMuted }]}>CLOUD SYNC</Text>
          </View>
          <View style={[styles.pillStat, { backgroundColor: colors.surface }]}>
            <Text style={[typography.subheading, typography.tabular, { color: colors.primary }]}>
              {privateCount}
            </Text>
            <Text style={[typography.micro, { color: colors.textMuted }]}>PRIVATE LOGS</Text>
          </View>
          <View style={[styles.pillStat, { backgroundColor: colors.surface }]}>
            <Text style={[typography.subheading, typography.tabular, { color: colors.text }]}>
              {audit?.formattedTotal ?? '0 B'}
            </Text>
            <Text style={[typography.micro, { color: colors.textMuted }]}>ON DEVICE</Text>
          </View>
        </View>
      </SurfaceCard>

      {pinNotice ? (
        <SurfaceCard tone="safe" elevated={false} padding="sm">
          <Text style={[typography.caption, { color: colors.safe, fontWeight: '700', textAlign: 'center' }]}>
            {pinNotice}
          </Text>
        </SurfaceCard>
      ) : null}

      {/* Optional Local 4-Digit Vault PIN */}
      <View style={styles.sectionBlock}>
        <SectionHeader title="Local Vault PIN Lock" />
        <SurfaceCard padding="lg">
          <View style={styles.rowBetween}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>
              App Lock Status
            </Text>
            <StatusBadge
              label={
                hasPin && hasBiometric
                  ? 'PIN + BIOMETRIC'
                  : hasPin
                    ? 'PIN ENABLED'
                    : hasBiometric
                      ? 'BIOMETRIC ON'
                      : 'OPTIONAL · OFF'
              }
              tone={isLockConfigured ? 'safe' : 'neutral'}
              icon={isLockConfigured ? 'lock-closed' : 'lock-open-outline'}
            />
          </View>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Set a 4-digit PIN stored strictly on this device to shield your records from casual
            access. No email or cloud recovery is used.
          </Text>

          <TextInput
            value={pinInput}
            onChangeText={(text) => {
              setPinInput(text.replace(/[^\d]/g, '').slice(0, 4));
              setPinError('');
            }}
            placeholder={hasPin ? 'Enter new 4-digit PIN to change' : 'Enter 4-digit PIN'}
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={4}
            style={[
              styles.input,
              { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
            ]}
          />

          {pinError ? (
            <Text style={[typography.caption, { color: colors.danger }]}>{pinError}</Text>
          ) : null}

          <View style={styles.btnRow}>
            <PrimaryButton
              label={hasPin ? 'Update PIN' : 'Enable PIN Lock'}
              icon="lock-closed-outline"
              onPress={handleSavePin}
              disabled={pinInput.length !== 4}
              style={{ flex: 1 }}
            />
            {isLockConfigured ? (
              <PrimaryButton
                label="Lock Now"
                variant="secondary"
                icon="key-outline"
                onPress={lockVault}
                style={{ flex: 1 }}
              />
            ) : null}
          </View>

          {hasPin ? (
            <PrimaryButton
              label="Remove Local PIN"
              variant="ghost"
              onPress={handleRemovePin}
              fullWidth
            />
          ) : null}

          <View style={[styles.toggleRow, styles.divider, { borderTopColor: colors.border }]}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[typography.bodyStrong, { color: colors.text }]}>
                Biometric Unlock (Face ID / Fingerprint)
              </Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                {bioStatus}
              </Text>
            </View>
            <Switch
              value={Boolean(snapshot.preferences.biometricLockEnabled)}
              disabled={!bioSupported && !snapshot.preferences.biometricLockEnabled}
              onValueChange={(value) => updatePreferences({ biometricLockEnabled: value })}
            />
          </View>
        </SurfaceCard>
      </View>

      {/* Quick Exit Discreet Cover */}
      <View style={styles.sectionBlock}>
        <SectionHeader title="Quick Exit" />
        <SurfaceCard tone="warning" elevated={false} padding="lg">
          <View style={styles.rowBetween}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>
              Instant Discreet Cover Screen
            </Text>
            <StatusBadge label="ONE TAP" tone="warning" icon="eye-off-outline" />
          </View>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Immediately hides sensitive SafeTrace records behind a neutral &quot;Daily Notes&quot;
            checklist and locks your vault (if PIN or biometrics are enabled).
          </Text>
          <PrimaryButton
            label="Trigger Quick Exit Now"
            icon="eye-off-outline"
            variant="secondary"
            onPress={triggerQuickExit}
            fullWidth
          />
        </SurfaceCard>
      </View>

      {/* Live On-Device Storage Audit */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="On-Device Storage Audit"
          actionLabel="Refresh"
          onActionPress={loadAudit}
        />
        <SurfaceCard padding="md">
          {audit ? (
            audit.items.map((item, idx) => (
              <View
                key={item.key}
                style={[
                  styles.auditRow,
                  idx > 0 && {
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: colors.border,
                    paddingTop: spacing.sm + 2,
                  },
                ]}
              >
                <Ionicons
                  name={item.hasData ? 'phone-portrait-outline' : 'ellipse-outline'}
                  size={16}
                  color={item.hasData ? colors.primary : colors.textMuted}
                />
                <View style={{ flex: 1 }}>
                  <Text style={[typography.caption, { color: colors.text, fontWeight: '600' }]}>
                    {item.label}
                  </Text>
                  <Text style={[typography.micro, { color: colors.textMuted }]}>
                    {item.hasData ? 'STORED LOCALLY' : 'EMPTY'}
                  </Text>
                </View>
                <Text style={[typography.caption, typography.tabular, { color: colors.textSecondary }]}>
                  {formatByteSize(item.bytes)}
                </Text>
              </View>
            ))
          ) : (
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Inspecting local storage…
            </Text>
          )}
        </SurfaceCard>
      </View>

      {/* Safe Redaction Preview Tool */}
      <View style={styles.sectionBlock}>
        <SurfaceCard padding="md">
          <Pressable
            onPress={() => setShowRedactor((prev) => !prev)}
            style={styles.rowBetween}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[typography.subheading, { color: colors.text }]}>
                Quick Redaction Helper
              </Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Mask phone numbers & emails before pasting outside SafeTrace
              </Text>
            </View>
            <Ionicons
              name={showRedactor ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={colors.textMuted}
            />
          </Pressable>

          {showRedactor ? (
            <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
              <TextInput
                value={sampleText}
                onChangeText={setSampleText}
                multiline
                placeholder="Paste text containing email or phone number…"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.input,
                  styles.multiline,
                  { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
                ]}
              />
              <SurfaceCard tone="muted" elevated={false} padding="sm">
                <Text style={[typography.micro, { color: colors.safe }]}>REDACTED OUTPUT</Text>
                <Text style={[typography.body, { color: colors.text }]}>
                  {redactSensitiveText(sampleText)}
                </Text>
              </SurfaceCard>
            </View>
          ) : null}
        </SurfaceCard>
      </View>

      {/* Backup & Complete Wipe */}
      <View style={styles.sectionBlock}>
        <SectionHeader title="Backup & Data Control" />
        <SurfaceCard padding="lg">
          <PrimaryButton
            label="Export Local Backup (JSON)"
            variant="secondary"
            icon="download-outline"
            onPress={handleExportBackup}
            fullWidth
          />
          <PrimaryButton
            label="Erase All Local Data & Progress"
            variant="danger"
            icon="trash-outline"
            onPress={() => setConfirmWipe(true)}
            fullWidth
          />
        </SurfaceCard>
      </View>

      <ConfirmDialog
        visible={confirmWipe}
        title="Erase All Local Data?"
        message="This permanently removes all incident records, contacts, trips, checklist states, quiz scores, and your Vault PIN from this device."
        confirmLabel="Erase Everything"
        destructive
        onConfirm={handleCompleteWipe}
        onCancel={() => setConfirmWipe(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionBlock: {
    gap: spacing.md,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  heroIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  pillStat: {
    flex: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    gap: 2,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  input: {
    minHeight: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 14,
  },
  multiline: {
    minHeight: 74,
    paddingTop: spacing.md,
    textAlignVertical: 'top',
  },
  btnRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  auditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  divider: {
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
