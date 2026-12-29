import React, { useEffect, useState } from 'react';
import { Linking, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StatusBadge } from '../../components/StatusBadge';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';
import {
  formatCoordinates,
  formatDurationSeconds,
  sanitizePhoneForDial,
} from '../../utils/format';
import { buildSosBroadcastMessage } from '../../utils/safety';

type Nav = NativeStackNavigationProp<RootStackParamList, 'SOSActive'>;
type Route = RouteProp<RootStackParamList, 'SOSActive'>;

export function SOSActiveScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { colors } = useTheme();
  const {
    snapshot,
    latestPoint,
    startSos,
    activateSos,
    toggleSosSiren,
    resolveSos,
  } = useSafeTrace();

  const [countdown, setCountdown] = useState<number>(snapshot.preferences.sosCountdownSeconds);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const session = snapshot.activeSos;
  const isActive = session?.status === 'active';

  useEffect(() => {
    if (!session) {
      startSos(route.params?.source ?? 'home');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!session || session.status !== 'countdown') return;
    if (countdown <= 0) {
      activateSos();
      return;
    }
    const timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [session, countdown, activateSos]);

  useEffect(() => {
    if (!isActive || !session?.activatedAt) return;
    const activatedMs = new Date(session.activatedAt).getTime();
    const tick = () => {
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - activatedMs) / 1000)));
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [isActive, session?.activatedAt]);

  const sosContacts = snapshot.contacts.filter((c) => c.receiveSosAlerts);

  const handleBroadcastShare = async () => {
    const msg = buildSosBroadcastMessage(
      snapshot.profile.fullName,
      latestPoint.label,
      latestPoint.latitude,
      latestPoint.longitude
    );
    try {
      await Share.share({
        title: 'EMERGENCY SOS — SafeTrace',
        message: msg,
      });
    } catch {
      // Ignore cancel
    }
  };

  const handleDial = (number: string) => {
    Linking.openURL(`tel:${sanitizePhoneForDial(number)}`).catch(() => undefined);
  };

  const handleCancelOrResolve = () => {
    resolveSos(isActive ? 'resolved' : 'cancelled');
    navigation.goBack();
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']} contentStyle={styles.content}>
      <View
        style={[
          styles.heroCard,
          {
            backgroundColor: isActive ? colors.danger : colors.warning,
          },
        ]}
      >
        <StatusBadge
          label={isActive ? 'LIVE BEACON ACTIVE' : 'ACTIVATING SOS'}
          tone={isActive ? 'danger' : 'warning'}
          icon={isActive ? 'radio' : 'timer'}
        />
        <Text style={styles.heroNumber}>
          {isActive ? formatDurationSeconds(elapsedSeconds) : `${countdown}`}
        </Text>
        <Text style={styles.heroTitle}>
          {isActive ? 'Emergency Alert Broadcasted' : 'Sending SOS Alert Shortly'}
        </Text>
        <Text style={styles.heroSubtitle}>
          {isActive
            ? `Live location pinned at ${latestPoint.label} (${formatCoordinates(
                latestPoint.latitude,
                latestPoint.longitude
              )})`
            : 'Tap Cancel below if this was triggered accidentally.'}
        </Text>
        {!isActive ? (
          <PrimaryButton
            label="Trigger Immediately"
            variant="secondary"
            icon="flash"
            onPress={activateSos}
            fullWidth
          />
        ) : null}
      </View>

      {/* Emergency Helplines */}
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[typography.subheading, { color: colors.text }]}>Emergency Services</Text>
        <View style={styles.dialRow}>
          {[
            { label: 'National SOS', number: '112' },
            { label: 'Police', number: '100' },
            { label: 'Ambulance', number: '108' },
          ].map((svc) => (
            <Pressable
              key={svc.number}
              onPress={() => handleDial(svc.number)}
              style={({ pressed }) => [
                styles.dialChip,
                {
                  backgroundColor: colors.dangerSoft,
                  borderColor: colors.danger,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <Ionicons name="call" size={16} color={colors.danger} />
              <Text style={[typography.bodyStrong, { color: colors.danger }]}>{svc.number}</Text>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>{svc.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Broadcast Checklist */}
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[typography.subheading, { color: colors.text }]}>
          Safety Circle Notification Queue ({sosContacts.length})
        </Text>
        {sosContacts.map((contact) => (
          <View
            key={contact.id}
            style={[styles.contactRow, { borderTopColor: colors.border }]}
          >
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyStrong, { color: colors.text }]}>{contact.name}</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                {contact.relationship} · {contact.phone}
              </Text>
            </View>
            <StatusBadge
              label={isActive ? 'QUEUED' : 'STANDBY'}
              tone={isActive ? 'safe' : 'warning'}
              icon={isActive ? 'checkmark' : 'time'}
            />
          </View>
        ))}
        <View style={styles.utilityRow}>
          <PrimaryButton
            label={session?.sirenEnabled ? 'Mute Siren Cue' : 'Enable Siren Cue'}
            variant="secondary"
            icon={session?.sirenEnabled ? 'volume-high' : 'volume-mute'}
            onPress={toggleSosSiren}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            label="Share Alert"
            variant="primary"
            icon="share-social"
            onPress={handleBroadcastShare}
            style={{ flex: 1 }}
          />
        </View>
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          label={isActive ? "I'm Safe — End SOS Beacon" : 'Cancel SOS Countdown'}
          variant={isActive ? 'safe' : 'secondary'}
          icon={isActive ? 'shield-checkmark' : 'close-circle'}
          onPress={handleCancelOrResolve}
          fullWidth
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    gap: spacing.lg,
    justifyContent: 'space-between',
  },
  heroCard: {
    borderRadius: radius.xl,
    padding: spacing.xxl,
    alignItems: 'center',
    gap: spacing.md,
  },
  heroNumber: {
    color: '#FFFFFF',
    fontSize: 64,
    fontWeight: '800',
    lineHeight: 72,
    letterSpacing: 1,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  dialRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  dialChip: {
    flex: 1,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    gap: 2,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  utilityRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  footer: {
    paddingTop: spacing.sm,
  },
});
