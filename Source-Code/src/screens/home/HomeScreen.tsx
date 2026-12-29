import React from 'react';
import { Linking, Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { MetricCard } from '../../components/MetricCard';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SectionHeader } from '../../components/SectionHeader';
import { SOSButton } from '../../components/SOSButton';
import { StatusBadge } from '../../components/StatusBadge';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { MainTabParamList, RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';
import {
  formatCoordinates,
  formatCountdownLabel,
  formatRelativeTime,
  getInitials,
  sanitizePhoneForDial,
} from '../../utils/format';
import { buildSosBroadcastMessage } from '../../utils/safety';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'HomeTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const {
    snapshot,
    safetyState,
    activeTrip,
    latestPoint,
    primaryContactsCount,
    openIncidentsCount,
    startSos,
    recordCheckpoint,
    checkInTrip,
  } = useSafeTrace();

  const statusMeta = {
    safe: {
      title: 'You Are Safe',
      subtitle: 'Offline trace monitoring ready. Hold SOS anytime for instant help.',
      badge: 'ALL CLEAR',
      tone: 'safe' as const,
      icon: 'shield-checkmark' as const,
      bg: colors.safeSoft,
      accent: colors.safe,
    },
    trip_active: {
      title: 'SafeTrip In Progress',
      subtitle: activeTrip
        ? `${activeTrip.destination} · ${formatCountdownLabel(activeTrip.etaAt)}`
        : 'Live breadcrumb tracing active.',
      badge: 'TRIP ACTIVE',
      tone: 'primary' as const,
      icon: 'navigate-circle' as const,
      bg: colors.primarySoft,
      accent: colors.primary,
    },
    overdue: {
      title: 'Check-In Overdue',
      subtitle: 'Your trip ETA has passed. Check in safely or extend your arrival timer.',
      badge: 'ACTION NEEDED',
      tone: 'warning' as const,
      icon: 'alert-circle' as const,
      bg: colors.warningSoft,
      accent: colors.warning,
    },
    sos_active: {
      title: 'SOS Beacon Active',
      subtitle: 'Emergency alerts are active. Tap below to manage your live beacon.',
      badge: 'EMERGENCY',
      tone: 'danger' as const,
      icon: 'warning' as const,
      bg: colors.dangerSoft,
      accent: colors.danger,
    },
  }[safetyState];

  const handleTriggerSos = () => {
    if (!snapshot.activeSos) {
      startSos('home');
    }
    navigation.navigate('SOSActive', { source: 'home' });
  };

  const handleShareLocation = async () => {
    const message = buildSosBroadcastMessage(
      snapshot.profile.fullName,
      latestPoint.label,
      latestPoint.latitude,
      latestPoint.longitude
    );
    try {
      await Share.share({
        title: 'SafeTrace Live Location',
        message: message.replace('EMERGENCY SOS', 'Safety Check-In'),
      });
    } catch {
      // Ignore user cancellation
    }
  };

  const handleCallContact = (phone: string) => {
    const dial = `tel:${sanitizePhoneForDial(phone)}`;
    if (Platform.OS !== 'web') {
      Linking.openURL(dial).catch(() => undefined);
    } else {
      Linking.openURL(dial).catch(() => undefined);
    }
  };

  const recentIncidents = snapshot.incidents.slice(0, 2);
  const topContacts = snapshot.contacts.slice(0, 3);

  return (
    <ScreenContainer>
      <AppHeader
        title="SafeTrace"
        subtitle={`Hi, ${snapshot.profile.emergencyAlias || snapshot.profile.fullName}`}
        rightAction={{
          icon: 'settings-outline',
          label: 'Open settings',
          onPress: () => navigation.navigate('Settings'),
        }}
      />

      {/* Safety Status Banner */}
      <View
        style={[
          styles.statusBanner,
          { backgroundColor: statusMeta.bg, borderColor: statusMeta.accent },
        ]}
      >
        <View style={styles.bannerTop}>
          <StatusBadge label={statusMeta.badge} tone={statusMeta.tone} icon={statusMeta.icon} />
          <Text style={[typography.micro, { color: colors.textSecondary }]}>
            {formatRelativeTime(latestPoint.timestamp)}
          </Text>
        </View>
        <Text style={[typography.heading, { color: colors.text }]}>{statusMeta.title}</Text>
        <Text style={[typography.body, { color: colors.textSecondary }]}>{statusMeta.subtitle}</Text>
        <View style={styles.locationChip}>
          <Ionicons name="location" size={14} color={statusMeta.accent} />
          <Text style={[typography.caption, { color: colors.text, flex: 1 }]} numberOfLines={1}>
            {latestPoint.label} · {formatCoordinates(latestPoint.latitude, latestPoint.longitude)}
          </Text>
        </View>
      </View>

      {/* SOS Hero Action Card */}
      <View
        style={[
          styles.sosCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <SOSButton
          active={safetyState === 'sos_active'}
          onTrigger={handleTriggerSos}
        />
      </View>

      {/* Quick Actions Grid */}
      <SectionHeader title="Quick Actions" />
      <View style={styles.quickGrid}>
        <Pressable
          onPress={() => navigation.navigate('StartTrip')}
          style={({ pressed }) => [
            styles.quickCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <View style={[styles.quickIcon, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="walk" size={20} color={colors.primary} />
          </View>
          <Text style={[typography.bodyStrong, { color: colors.text }]}>Start Trip</Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>ETA & alerts</Text>
        </Pressable>

        <Pressable
          onPress={() => {
            if (activeTrip) {
              checkInTrip(activeTrip.id);
            } else {
              recordCheckpoint('Quick Safety Check-In');
            }
          }}
          style={({ pressed }) => [
            styles.quickCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <View style={[styles.quickIcon, { backgroundColor: colors.safeSoft }]}>
            <Ionicons name="checkmark-circle" size={20} color={colors.safe} />
          </View>
          <Text style={[typography.bodyStrong, { color: colors.text }]}>I&apos;m Safe</Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>Drop pin</Text>
        </Pressable>

        <Pressable
          onPress={() => navigation.navigate('ReportIncident', { presetLocation: latestPoint.label })}
          style={({ pressed }) => [
            styles.quickCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <View style={[styles.quickIcon, { backgroundColor: colors.warningSoft }]}>
            <Ionicons name="document-text" size={20} color={colors.warning} />
          </View>
          <Text style={[typography.bodyStrong, { color: colors.text }]}>Log Incident</Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>Add trace note</Text>
        </Pressable>

        <Pressable
          onPress={handleShareLocation}
          style={({ pressed }) => [
            styles.quickCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <View style={[styles.quickIcon, { backgroundColor: colors.infoSoft }]}>
            <Ionicons name="share-social" size={20} color={colors.info} />
          </View>
          <Text style={[typography.bodyStrong, { color: colors.text }]}>Share Pin</Text>
          <Text style={[typography.caption, { color: colors.textMuted }]}>Send coords</Text>
        </Pressable>
      </View>

      {/* Active Trip Card */}
      {activeTrip ? (
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <SectionHeader
            title="Current SafeTrip"
            actionLabel="Details"
            onActionPress={() => navigation.navigate('TripDetail', { tripId: activeTrip.id })}
          />
          <View style={styles.tripHeader}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[typography.subheading, { color: colors.text }]}>
                {activeTrip.title}
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                {activeTrip.origin} → {activeTrip.destination}
              </Text>
            </View>
            <StatusBadge
              label={formatCountdownLabel(activeTrip.etaAt)}
              tone={safetyState === 'overdue' ? 'warning' : 'primary'}
            />
          </View>
          <View style={styles.tripActions}>
            <PrimaryButton
              label="Check In Safe"
              variant="safe"
              icon="checkmark"
              onPress={() => checkInTrip(activeTrip.id)}
              style={{ flex: 1 }}
            />
            <PrimaryButton
              label="View Trace"
              variant="secondary"
              icon="map-outline"
              onPress={() => navigation.navigate('TraceTab')}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      ) : null}

      {/* Safety Overview Metrics */}
      <View style={styles.metricsRow}>
        <MetricCard
          icon="people"
          label="SOS Contacts"
          value={`${primaryContactsCount}`}
          subtitle="Ready for alert"
          tone="primary"
          onPress={() => navigation.navigate('CircleTab')}
        />
        <MetricCard
          icon="alert-circle"
          label="Open Logs"
          value={`${openIncidentsCount}`}
          subtitle="Active incident items"
          tone={openIncidentsCount > 0 ? 'warning' : 'safe'}
          onPress={() => navigation.navigate('LogTab')}
        />
      </View>

      {/* Trusted Circle Preview */}
      <SectionHeader
        title="Trusted Circle"
        actionLabel="Manage"
        onActionPress={() => navigation.navigate('CircleTab')}
      />
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {topContacts.map((contact, idx) => (
          <View
            key={contact.id}
            style={[
              styles.contactRow,
              idx > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: spacing.md },
            ]}
          >
            <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
              <Text style={[typography.bodyStrong, { color: colors.primary }]}>
                {getInitials(contact.name)}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyStrong, { color: colors.text }]}>{contact.name}</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                {contact.relationship} · {contact.priority.toUpperCase()}
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Call ${contact.name}`}
              onPress={() => handleCallContact(contact.phone)}
              style={[styles.callBtn, { backgroundColor: colors.safeSoft }]}
            >
              <Ionicons name="call" size={16} color={colors.safe} />
            </Pressable>
          </View>
        ))}
      </View>

      {/* Recent Incident Trace */}
      {recentIncidents.length > 0 ? (
        <>
          <SectionHeader
            title="Recent Incidents"
            actionLabel="View All"
            onActionPress={() => navigation.navigate('LogTab')}
          />
          <View style={styles.listStack}>
            {recentIncidents.map((inc) => (
              <Pressable
                key={inc.id}
                onPress={() => navigation.navigate('IncidentDetail', { incidentId: inc.id })}
                style={({ pressed }) => [
                  styles.incidentRow,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={styles.bannerTop}>
                    <StatusBadge
                      label={inc.severity.toUpperCase()}
                      tone={
                        inc.severity === 'critical' || inc.severity === 'high'
                          ? 'danger'
                          : inc.severity === 'medium'
                            ? 'warning'
                            : 'safe'
                      }
                    />
                    <Text style={[typography.micro, { color: colors.textMuted }]}>
                      {formatRelativeTime(inc.createdAt)}
                    </Text>
                  </View>
                  <Text style={[typography.bodyStrong, { color: colors.text }]} numberOfLines={1}>
                    {inc.title}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textMuted }]} numberOfLines={1}>
                    {inc.locationLabel}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </Pressable>
            ))}
          </View>
        </>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  statusBanner: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  bannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  locationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  sosCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  quickCard: {
    width: '47.5%',
    flexGrow: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: 4,
  },
  quickIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  tripHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  tripActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listStack: {
    gap: spacing.sm,
  },
  incidentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
});
