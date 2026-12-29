import React, { useState } from 'react';
import { Pressable, Share, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StatusBadge } from '../../components/StatusBadge';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';
import type { ThemeMode } from '../../types/safetrace';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Settings'>;

const THEME_MODES: ThemeMode[] = ['system', 'light', 'dark'];
const SOS_TIMERS: Array<3 | 5 | 10> = [3, 5, 10];

export function SettingsScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const {
    snapshot,
    updateProfile,
    updatePreferences,
    resetOnboarding,
    resetSampleData,
    clearAllData,
    getExportJson,
  } = useSafeTrace();

  const [fullName, setFullName] = useState(snapshot.profile.fullName);
  const [bloodGroup, setBloodGroup] = useState(snapshot.profile.bloodGroup);
  const [medicalNotes, setMedicalNotes] = useState(snapshot.profile.medicalNotes);
  const [savedBanner, setSavedBanner] = useState(false);
  const [dialogMode, setDialogMode] = useState<'none' | 'reset' | 'clear'>('none');

  const handleSaveProfile = () => {
    updateProfile({
      fullName: fullName.trim() || snapshot.profile.fullName,
      emergencyAlias: (fullName.trim() || snapshot.profile.fullName).split(' ')[0],
      bloodGroup: bloodGroup.trim(),
      medicalNotes: medicalNotes.trim(),
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2000);
  };

  const handleExport = async () => {
    try {
      await Share.share({
        title: 'SafeTrace Offline Backup (JSON)',
        message: getExportJson(),
      });
    } catch {
      // Ignore cancel
    }
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Settings"
        subtitle="Profile, SOS behavior & offline privacy"
        leftAction={{
          icon: 'arrow-back',
          label: 'Back',
          onPress: () => navigation.goBack(),
        }}
      />

      {/* Profile & Emergency ID */}
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.rowBetween}>
          <Text style={[typography.subheading, { color: colors.text }]}>Emergency Profile</Text>
          {savedBanner ? <StatusBadge label="SAVED" tone="safe" icon="checkmark" /> : null}
        </View>
        <TextInput
          value={fullName}
          onChangeText={setFullName}
          placeholder="Full name"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />
        <TextInput
          value={bloodGroup}
          onChangeText={setBloodGroup}
          placeholder="Blood group (e.g., O+)"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />
        <TextInput
          value={medicalNotes}
          onChangeText={setMedicalNotes}
          placeholder="Allergies or medical notes"
          placeholderTextColor={colors.textMuted}
          multiline
          style={[
            styles.input,
            styles.multiline,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />
        <PrimaryButton
          label="Save Profile"
          variant="secondary"
          icon="checkmark"
          onPress={handleSaveProfile}
          fullWidth
        />
      </View>

      {/* Appearance */}
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[typography.subheading, { color: colors.text }]}>Appearance</Text>
        <View style={styles.chipRow}>
          {THEME_MODES.map((mode) => {
            const active = snapshot.preferences.themeMode === mode;
            return (
              <Pressable
                key={mode}
                onPress={() => updatePreferences({ themeMode: mode })}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.surfaceMuted,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    typography.caption,
                    { color: active ? colors.textInverse : colors.text },
                  ]}
                >
                  {mode.toUpperCase()}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* SOS Preferences */}
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[typography.subheading, { color: colors.text }]}>SOS & Check-In Controls</Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          Countdown before broadcast activates:
        </Text>
        <View style={styles.chipRow}>
          {SOS_TIMERS.map((sec) => {
            const active = snapshot.preferences.sosCountdownSeconds === sec;
            return (
              <Pressable
                key={sec}
                onPress={() => updatePreferences({ sosCountdownSeconds: sec })}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.danger : colors.surfaceMuted,
                    borderColor: active ? colors.danger : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    typography.caption,
                    { color: active ? '#FFFFFF' : colors.text },
                  ]}
                >
                  {sec} sec
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.toggleRow, styles.divider, { borderTopColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>Silent SOS Mode</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Disable audio siren cue by default during SOS
            </Text>
          </View>
          <Switch
            value={snapshot.preferences.silentSosMode}
            onValueChange={(value) => updatePreferences({ silentSosMode: value })}
          />
        </View>
        <View style={[styles.toggleRow, styles.divider, { borderTopColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>Haptic Feedback</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Vibration confirmation for SOS holds and check-ins
            </Text>
          </View>
          <Switch
            value={snapshot.preferences.hapticsEnabled}
            onValueChange={(value) => updatePreferences({ hapticsEnabled: value })}
          />
        </View>
      </View>

      {/* Data & Privacy */}
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[typography.subheading, { color: colors.text }]}>Offline Data & Privacy</Text>
        <PrimaryButton
          label="Export Local Backup (JSON)"
          variant="secondary"
          icon="download-outline"
          onPress={handleExport}
          fullWidth
        />
        <PrimaryButton
          label="Replay Onboarding Guide"
          variant="secondary"
          icon="sparkles-outline"
          onPress={resetOnboarding}
          fullWidth
        />
        <PrimaryButton
          label="Restore Sample Data"
          variant="secondary"
          icon="refresh-outline"
          onPress={() => setDialogMode('reset')}
          fullWidth
        />
        <PrimaryButton
          label="Clear All Local Records"
          variant="danger"
          icon="trash-outline"
          onPress={() => setDialogMode('clear')}
          fullWidth
        />
      </View>

      <Text style={[typography.caption, { color: colors.textMuted, textAlign: 'center' }]}>
        SafeTrace v1.0.0 · Offline-First Personal Safety Architecture
      </Text>

      <ConfirmDialog
        visible={dialogMode === 'reset'}
        title="Restore Sample Data?"
        message="This replaces current records with the default demo contacts, trip, route trace, and incidents."
        confirmLabel="Restore"
        onConfirm={async () => {
          await resetSampleData();
          setDialogMode('none');
        }}
        onCancel={() => setDialogMode('none')}
      />

      <ConfirmDialog
        visible={dialogMode === 'clear'}
        title="Clear All Local Data?"
        message="This removes all contacts, trips, and incident logs stored on this device."
        confirmLabel="Clear Data"
        destructive
        onConfirm={async () => {
          await clearAllData();
          setDialogMode('none');
        }}
        onCancel={() => setDialogMode('none')}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  input: {
    minHeight: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 14,
  },
  multiline: {
    minHeight: 72,
    paddingTop: spacing.md,
    textAlignVertical: 'top',
  },
  chipRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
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
