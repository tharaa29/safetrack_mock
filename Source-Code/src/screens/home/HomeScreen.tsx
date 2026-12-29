import React from 'react';
import { Linking, Pressable, Share, StyleSheet, Text, View } from 'react-native';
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
import { SurfaceCard } from '../../components/SurfaceCard';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { MainTabParamList, RootStackParamList } from '../../navigation/types';
import { cardShadow, radius, spacing, typography } from '../../theme';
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
  const { colors, isDark } = useTheme();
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
      subtitle: 'Offline trace ready. Take a calm breath — help is always one hold away.',
      badge: 'ALL CLEAR',
      tone: 'safe' as const,
      cardTone: 'safe' as const,
      accent: colors.safe,
    },
    trip_active: {
      title: 'SafeTrip In Progress',
      subtitle: activeTrip
        ? `Heading to ${activeTrip.destination} · ${formatCountdownLabel(activeTrip.etaAt)}`
        : 'Live breadcrumb tracing active.',
      badge: 'TRIP ACTIVE',
      tone: 'primary' as const,
      cardTone: 'primary' as const,
      accent: colors.primary,
    },
    overdue: {
      title: 'Check-In Overdue',
      subtitle: 'Your trip ETA has passed. Check in safely or extend your timer.',
      badge: 'ACTION NEEDED',
      tone: 'warning' as const,
      cardTone: 'warning' as const,
      accent: colors.warning,
    },
    sos_active: {
      title: 'SOS Beacon Active',
      subtitle: 'Emergency alerts are active. Tap below to manage your live beacon.',
      badge: 'EMERGENCY',
      tone: 'danger' as const,
      cardTone: 'danger' as const,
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
    Linking.openURL(`tel:${sanitizePhoneForDial(phone)}`).catch(() => undefined);
  };

  const recentIncidents = snapshot.incidents.slice(0, 2);
  const topContacts = snapshot.contacts.slice(0, 3);

  const quickActions = [
    {
      label: 'Start Trip',
      sub: 'ETA & check-ins',
      icon: 'walk' as const,
      bg: colors.primarySoft,
      fg: colors.primary,
      onPress: () => navigation.navigate('StartTrip'),
    },
    {
      label: "I'm Safe",
      sub: 'Drop quick pin',
      icon: 'checkmark-circle' as const,
      bg: colors.safeSoft,
      fg: colors.safe,
      onPress: () => {
        if (activeTrip) {
          checkInTrip(activeTrip.id);
        } else {
          recordCheckpoint('Quick Safety Check-In');
        }
      },
    },
    {
      label: 'Log Incident',
      sub: 'Attach trace note',
      icon: 'document-text' as const,
      bg: colors.warningSoft,
      fg: colors.warning,
      onPress: () =>
        navigation.navigate('ReportIncident', { presetLocation: latestPoint.label }),
    },
    {
      label: 'Share Pin',
      sub: 'Send coordinates',
      icon: 'share-social' as const,
      bg: colors.infoSoft,
      fg: colors.info,
      onPress: handleShareLocation,
    },
  ];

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

      {/* Calm Status Summary Card */}
      <SurfaceCard tone={statusMeta.cardTone} elevated={false} padding="lg">
        <View style={styles.bannerTop}>
          <StatusBadge label={statusMeta.badge} tone={statusMeta.tone} dot />
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            {formatRelativeTime(latestPoint.timestamp)}
          </Text>
        </View>
        <View style={styles.statusCopy}>
          <Text style={[typography.title, { color: colors.text }]}>{statusMeta.title}</Text>
          <Text style={[typography.body, { color: colors.textSecondary }]}>
            {statusMeta.subtitle}
          </Text>
        </View>
        <View
          style={[
            styles.locationPill,
            { backgroundColor: colors.surface, borderColor: `${statusMeta.accent}2B` },
          ]}
        >
          <Ionicons name="location" size={14} color={statusMeta.accent} />
          <Text style={[typography.caption, typography.tabular, { color: colors.text, flex: 1 }]} numberOfLines={1}>
            {latestPoint.label} · {formatCoordinates(latestPoint.latitude, latestPoint.longitude)}
          </Text>
        </View>
      </SurfaceCard>

      {/* Serene SOS Trigger Card */}
      <SurfaceCard padding="xl" style={styles.sosCard}>
        <SOSButton active={safetyState === 'sos_active'} onTrigger={handleTriggerSos} />
      </SurfaceCard>

      {/* Simple 2x2 Quick Actions */}
      <View style={styles.sectionBlock}>
        <SectionHeader title="Quick Actions" />
        <View style={styles.quickGrid}>
          {quickActions.map((action) => (
            <Pressable
              key={action.label}
              onPress={action.onPress}
              style={({ pressed }) => [
                styles.quickCard,
                !isDark && cardShadow(colors.shadow, 'soft'),
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  opacity: pressed ? 0.88 : 1,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                },
              ]}
            >
              <View style={[styles.quickIcon, { backgroundColor: action.bg }]}>
                <Ionicons name={action.icon} size={20} color={action.fg} />
              </View>
              <Text style={[typography.bodyStrong, { color: colors.text }]}>{action.label}</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>{action.sub}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Active Trip Summary */}
      {activeTrip ? (
        <SurfaceCard>
          <SectionHeader
            title="Current SafeTrip"
            actionLabel="Details"
            onActionPress={() => navigation.navigate('TripDetail', { tripId: activeTrip.id })}
          />
          <View style={styles.tripHeader}>
            <View style={{ flex: 1, gap: 3 }}>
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
        </SurfaceCard>
      ) : null}

      {/* Calm 2-Column Overview Metrics */}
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
          subtitle="Tracked incidents"
          tone={openIncidentsCount > 0 ? 'warning' : 'safe'}
          onPress={() => navigation.navigate('LogTab')}
        />
      </View>

      {/* Trusted Circle Preview */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Trusted Circle"
          actionLabel="Manage"
          onActionPress={() => navigation.navigate('CircleTab')}
        />
        <SurfaceCard>
          {topContacts.map((contact, idx) => (
            <View
              key={contact.id}
              style={[
                styles.contactRow,
                idx > 0 && {
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: colors.border,
                  paddingTop: spacing.md,
                },
              ]}
            >
              <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
                <Text style={[typography.bodyStrong, { color: colors.primary }]}>
                  {getInitials(contact.name)}
                </Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[typography.bodyStrong, { color: colors.text }]}>{contact.name}</Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  {contact.relationship} · {contact.priority.toUpperCase()}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Call ${contact.name}`}
                onPress={() => handleCallContact(contact.phone)}
                style={({ pressed }) => [
                  styles.callBtn,
                  { backgroundColor: colors.safeSoft, opacity: pressed ? 0.72 : 1 },
                ]}
              >
                <Ionicons name="call" size={16} color={colors.safe} />
              </Pressable>
            </View>
          ))}
        </SurfaceCard>
      </View>

      {/* Recent Incident Trace */}
      {recentIncidents.length > 0 ? (
        <View style={styles.sectionBlock}>
          <SectionHeader
            title="Recent Incidents"
            actionLabel="View All"
            onActionPress={() => navigation.navigate('LogTab')}
          />
          <View style={styles.listStack}>
            {recentIncidents.map((inc) => (
              <SurfaceCard
                key={inc.id}
                padding="md"
                onPress={() => navigation.navigate('IncidentDetail', { incidentId: inc.id })}
              >
                <View style={styles.incidentContent}>
                  <View style={{ flex: 1, gap: 6 }}>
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
                      <Text style={[typography.caption, { color: colors.textMuted }]}>
                        {formatRelativeTime(inc.createdAt)}
                      </Text>
                    </View>
                    <Text style={[typography.subheading, { color: colors.text }]} numberOfLines={1}>
                      {inc.title}
                    </Text>
                    <Text style={[typography.caption, { color: colors.textMuted }]} numberOfLines={1}>
                      {inc.locationLabel}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </View>
              </SurfaceCard>
            ))}
          </View>
        </View>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionBlock: {
    gap: spacing.md,
  },
  bannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  statusCopy: {
    gap: 4,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  sosCard: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  quickCard: {
    width: '47%',
    flexGrow: 1,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg,
    gap: 4,
  },
  quickIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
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
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listStack: {
    gap: spacing.md,
  },
  incidentContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
});
