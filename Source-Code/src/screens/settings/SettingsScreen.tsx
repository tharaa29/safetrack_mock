import React, { useMemo, useState } from 'react';
import { Pressable, Share, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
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
import type { ThemeMode } from '../../types/safetrace';
import { buildRecentActivities } from '../../utils/dashboard';
import { formatRelativeTime, getInitials } from '../../utils/format';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Settings'>;

const THEME_MODES: ThemeMode[] = ['system', 'light', 'dark'];
const SOS_TIMERS: Array<3 | 5 | 10> = [3, 5, 10];
const CHECKIN_INTERVALS: Array<15 | 30 | 45 | 60> = [15, 30, 45, 60];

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
  const [phone, setPhone] = useState(snapshot.profile.phone);
  const [email, setEmail] = useState(snapshot.profile.email);
  const [bloodGroup, setBloodGroup] = useState(snapshot.profile.bloodGroup);
  const [medicalNotes, setMedicalNotes] = useState(snapshot.profile.medicalNotes);
  const [savedBanner, setSavedBanner] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [dialogMode, setDialogMode] = useState<'none' | 'reset' | 'clear'>('none');

  const savedActivities = useMemo(() => buildRecentActivities(snapshot, 4), [snapshot]);
  const completedTripsCount = snapshot.trips.filter((t) => t.status === 'completed').length;
  const privateLogsCount = snapshot.incidents.filter((i) => i.isPrivate).length;

  const handleSaveProfile = () => {
    const cleanName = fullName.trim() || snapshot.profile.fullName;
    updateProfile({
      fullName: cleanName,
      emergencyAlias: cleanName.split(' ')[0],
      phone: phone.trim(),
      email: email.trim(),
      bloodGroup: bloodGroup.trim(),
      medicalNotes: medicalNotes.trim(),
    });
    setEditingProfile(false);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2400);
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

  const getActivityTone = (tone: 'primary' | 'safe' | 'warning' | 'danger' | 'info') =>
    ({
      primary: { bg: colors.primarySoft, fg: colors.primary },
      safe: { bg: colors.safeSoft, fg: colors.safe },
      warning: { bg: colors.warningSoft, fg: colors.warning },
      danger: { bg: colors.dangerSoft, fg: colors.danger },
      info: { bg: colors.infoSoft, fg: colors.info },
    })[tone];

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Profile"
        subtitle="Preferences, saved activities & privacy"
        leftAction={{
          icon: 'arrow-back',
          label: 'Back',
          onPress: () => navigation.goBack(),
        }}
      />

      {/* Profile Hero Card */}
      <SurfaceCard tone="primary" elevated={false} padding="lg">
        <View style={styles.profileTop}>
          <View style={[styles.avatar, { backgroundColor: colors.surface, borderColor: colors.primary }]}>
            <Text style={[typography.title, { color: colors.primary }]}>
              {getInitials(snapshot.profile.fullName)}
            </Text>
          </View>
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={[typography.title, { color: colors.text }]} numberOfLines={1}>
              {snapshot.profile.fullName}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
              {snapshot.profile.email || snapshot.profile.phone || 'Local offline profile'}
            </Text>
            <View style={styles.badgesRow}>
              <StatusBadge label="OFFLINE VAULT" tone="safe" icon="lock-closed" />
              {snapshot.profile.bloodGroup ? (
                <StatusBadge label={`BLOOD ${snapshot.profile.bloodGroup}`} tone="danger" />
              ) : null}
            </View>
          </View>
        </View>

        <View style={styles.statsRow}>
          <Pressable
            onPress={() => navigation.navigate('MainTabs', { screen: 'ActivityTab' })}
            style={[styles.statPill, { backgroundColor: colors.surface }]}
          >
            <Text style={[typography.subheading, typography.tabular, { color: colors.text }]}>
              {snapshot.incidents.length}
            </Text>
            <Text style={[typography.micro, { color: colors.textMuted }]}>SAVED LOGS</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Circle')}
            style={[styles.statPill, { backgroundColor: colors.surface }]}
          >
            <Text style={[typography.subheading, typography.tabular, { color: colors.text }]}>
              {snapshot.contacts.length}
            </Text>
            <Text style={[typography.micro, { color: colors.textMuted }]}>CIRCLE</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.navigate('Trips')}
            style={[styles.statPill, { backgroundColor: colors.surface }]}
          >
            <Text style={[typography.subheading, typography.tabular, { color: colors.text }]}>
              {completedTripsCount}
            </Text>
            <Text style={[typography.micro, { color: colors.textMuted }]}>TRIPS</Text>
          </Pressable>
        </View>
      </SurfaceCard>

      {/* Personal Details & Emergency ID */}
      <SurfaceCard padding="lg">
        <View style={styles.rowBetween}>
          <Text style={[typography.subheading, { color: colors.text }]}>
            Emergency Profile
          </Text>
          <View style={styles.headerActions}>
            {savedBanner ? <StatusBadge label="SAVED" tone="safe" icon="checkmark" /> : null}
            <Pressable
              accessibilityRole="button"
              onPress={() => setEditingProfile((prev) => !prev)}
            >
              <Text style={[typography.bodyStrong, { color: colors.primary }]}>
                {editingProfile ? 'Cancel' : 'Edit'}
              </Text>
            </Pressable>
          </View>
        </View>

        {editingProfile ? (
          <View style={styles.formStack}>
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
              value={phone}
              onChangeText={setPhone}
              placeholder="Phone number"
              keyboardType="phone-pad"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
              ]}
            />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email address (optional)"
              keyboardType="email-address"
              autoCapitalize="none"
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
              icon="checkmark"
              onPress={handleSaveProfile}
              fullWidth
            />
          </View>
        ) : (
          <View style={styles.infoList}>
            <View style={styles.infoLine}>
              <Ionicons name="call-outline" size={16} color={colors.textMuted} />
              <Text style={[typography.body, { color: colors.textSecondary, flex: 1 }]}>
                {snapshot.profile.phone || 'No phone added'}
              </Text>
            </View>
            <View style={styles.infoLine}>
              <Ionicons name="medkit-outline" size={16} color={colors.textMuted} />
              <Text style={[typography.body, { color: colors.textSecondary, flex: 1 }]}>
                {snapshot.profile.medicalNotes || 'No medical notes recorded'}
              </Text>
            </View>
          </View>
        )}
      </SurfaceCard>

      {/* Saved Activities */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Saved Activities"
          actionLabel="View All"
          onActionPress={() => navigation.navigate('MainTabs', { screen: 'ActivityTab' })}
        />
        <SurfaceCard padding="md">
          {savedActivities.length === 0 ? (
            <Text style={[typography.body, { color: colors.textMuted, textAlign: 'center' }]}>
              No saved activities yet.
            </Text>
          ) : (
            savedActivities.map((item, idx) => {
              const palette = getActivityTone(item.tone);
              const iconName =
                item.kind === 'incident'
                  ? 'document-text-outline'
                  : item.kind === 'trip'
                    ? 'walk-outline'
                    : 'location-outline';

              return (
                <Pressable
                  key={item.id}
                  onPress={() => {
                    if (item.kind === 'incident' && item.targetId) {
                      navigation.navigate('IncidentDetail', { incidentId: item.targetId });
                    } else if (item.kind === 'trip' && item.targetId) {
                      navigation.navigate('TripDetail', { tripId: item.targetId });
                    } else {
                      navigation.navigate('Trace');
                    }
                  }}
                  style={({ pressed }) => [
                    styles.activityRow,
                    idx > 0 && {
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: colors.border,
                      paddingTop: spacing.md,
                    },
                    { opacity: pressed ? 0.72 : 1 },
                  ]}
                >
                  <View style={[styles.activityIcon, { backgroundColor: palette.bg }]}>
                    <Ionicons name={iconName} size={18} color={palette.fg} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typography.bodyStrong, { color: colors.text }]} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={[typography.caption, { color: colors.textMuted }]} numberOfLines={1}>
                      {item.subtitle}
                    </Text>
                  </View>
                  <Text style={[typography.micro, { color: colors.textMuted }]}>
                    {formatRelativeTime(item.timestamp)}
                  </Text>
                </Pressable>
              );
            })
          )}
        </SurfaceCard>
      </View>

      {/* User Preferences */}
      <View style={styles.sectionBlock}>
        <SectionHeader title="App Preferences" />
        <SurfaceCard padding="lg">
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

          <Text style={[typography.subheading, { color: colors.text, marginTop: spacing.xs }]}>
            SOS Countdown Timer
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

          <Text style={[typography.subheading, { color: colors.text, marginTop: spacing.xs }]}>
            Default Check-In Interval
          </Text>
          <View style={styles.chipRow}>
            {CHECKIN_INTERVALS.map((mins) => {
              const active = snapshot.preferences.defaultCheckInIntervalMinutes === mins;
              return (
                <Pressable
                  key={mins}
                  onPress={() => updatePreferences({ defaultCheckInIntervalMinutes: mins })}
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
                    {mins}m
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={[styles.toggleRow, styles.divider, { borderTopColor: colors.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyStrong, { color: colors.text }]}>Haptic Feedback</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Gentle vibration on SOS holds and check-ins
              </Text>
            </View>
            <Switch
              value={snapshot.preferences.hapticsEnabled}
              onValueChange={(value) => updatePreferences({ hapticsEnabled: value })}
            />
          </View>
        </SurfaceCard>
      </View>

      {/* Privacy Options */}
      <View style={styles.sectionBlock}>
        <SectionHeader title="Privacy & Data" />
        <SurfaceCard padding="lg">
          <SurfaceCard tone="safe" elevated={false} padding="md" style={styles.privacyBanner}>
            <Ionicons name="shield-checkmark" size={20} color={colors.safe} />
            <Text style={[typography.caption, { color: colors.text, flex: 1 }]}>
              Stored offline on your device ({privateLogsCount} private log(s)). Nothing leaves
              SafeTrace unless you choose to export or share it.
            </Text>
          </SurfaceCard>

          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyStrong, { color: colors.text }]}>Silent SOS Mode</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Skip audio siren cue when triggering alerts discreetly
              </Text>
            </View>
            <Switch
              value={snapshot.preferences.silentSosMode}
              onValueChange={(value) => updatePreferences({ silentSosMode: value })}
            />
          </View>

          <View style={[styles.toggleRow, styles.divider, { borderTopColor: colors.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyStrong, { color: colors.text }]}>
                Share Live Trace by Default
              </Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Record offline breadcrumb pins during active SafeTrips
              </Text>
            </View>
            <Switch
              value={snapshot.preferences.shareLiveLocationByDefault}
              onValueChange={(value) => updatePreferences({ shareLiveLocationByDefault: value })}
            />
          </View>

          <View style={styles.buttonStack}>
            <PrimaryButton
              label="Privacy & Security Center (Vault PIN)"
              icon="shield-checkmark-outline"
              onPress={() => navigation.navigate('PrivacySecurity')}
              fullWidth
            />
            <PrimaryButton
              label="Notifications & Learning Reminders"
              variant="secondary"
              icon="notifications-outline"
              onPress={() => navigation.navigate('Reminders')}
              fullWidth
            />
            <PrimaryButton
              label="Help & Support Resources"
              variant="secondary"
              icon="medkit-outline"
              onPress={() => navigation.navigate('HelpSupport')}
              fullWidth
            />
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
        </SurfaceCard>
      </View>

      <Text style={[typography.caption, { color: colors.textMuted, textAlign: 'center' }]}>
        SafeTrace v1.0.0 · Offline-First Personal Safety & Documentation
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
  sectionBlock: {
    gap: spacing.md,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statPill: {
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  formStack: {
    gap: spacing.sm,
  },
  infoList: {
    gap: spacing.sm,
  },
  infoLine: {
    flexDirection: 'row',
    alignItems: 'center',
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
    minHeight: 72,
    paddingTop: spacing.md,
    textAlignVertical: 'top',
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  activityIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm + 1,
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
  privacyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  buttonStack: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
