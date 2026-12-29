import React, { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { OnboardingStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'OnboardingPermissions'>;

export function OnboardingPermissionsScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { snapshot, updatePreferences, completeOnboarding } = useSafeTrace();
  const [locationReady, setLocationReady] = useState(true);
  const [alertsReady, setAlertsReady] = useState(true);

  const handleFinish = () => {
    updatePreferences({
      shareLiveLocationByDefault: locationReady,
      hapticsEnabled: alertsReady,
    });
    completeOnboarding();
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']} contentStyle={styles.content}>
      <AppHeader
        title="Safety Readiness"
        subtitle="Step 3 of 3"
        leftAction={{
          icon: 'arrow-back',
          label: 'Back',
          onPress: () => navigation.goBack(),
        }}
      />

      <View style={styles.body}>
        <Text style={[typography.body, { color: colors.textSecondary }]}>
          Configure your offline-first defaults. You can update every preference later in Settings.
        </Text>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.row}>
            <View style={[styles.iconBox, { backgroundColor: colors.primarySoft }]}>
              <Ionicons name="location" size={20} color={colors.primary} />
            </View>
            <View style={styles.copy}>
              <Text style={[typography.subheading, { color: colors.text }]}>Live Trace Logging</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Record route breadcrumbs during active SafeTrips (simulated offline).
              </Text>
            </View>
            <Switch value={locationReady} onValueChange={setLocationReady} />
          </View>

          <View style={[styles.row, styles.divider, { borderTopColor: colors.border }]}>
            <View style={[styles.iconBox, { backgroundColor: colors.infoSoft }]}>
              <Ionicons name="notifications" size={20} color={colors.info} />
            </View>
            <View style={styles.copy}>
              <Text style={[typography.subheading, { color: colors.text }]}>Haptics & Reminders</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Tactile feedback on SOS holds, check-ins, and trip milestones.
              </Text>
            </View>
            <Switch value={alertsReady} onValueChange={setAlertsReady} />
          </View>

          <View style={[styles.row, styles.divider, { borderTopColor: colors.border }]}>
            <View style={[styles.iconBox, { backgroundColor: colors.warningSoft }]}>
              <Ionicons name="volume-mute" size={20} color={colors.warning} />
            </View>
            <View style={styles.copy}>
              <Text style={[typography.subheading, { color: colors.text }]}>Silent SOS Default</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Skip audio siren cue when triggering emergency mode discreetly.
              </Text>
            </View>
            <Switch
              value={snapshot.preferences.silentSosMode}
              onValueChange={(value) => updatePreferences({ silentSosMode: value })}
            />
          </View>
        </View>

        <View
          style={[
            styles.noteBox,
            { backgroundColor: colors.safeSoft, borderColor: colors.safe },
          ]}
        >
          <Ionicons name="shield-checkmark" size={20} color={colors.safe} />
          <Text style={[typography.caption, { color: colors.text, flex: 1 }]}>
            All traces, contacts, and incident logs stay stored locally on this device with zero
            login required.
          </Text>
        </View>
      </View>

      <PrimaryButton
        label="Launch SafeTrace"
        icon="shield-checkmark"
        fullWidth
        onPress={handleFinish}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: spacing.lg,
  },
  body: {
    gap: spacing.lg,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  divider: {
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
});
