import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { EmptyState } from '../../components/EmptyState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SectionHeader } from '../../components/SectionHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';
import { formatCountdownLabel, formatDateTime } from '../../utils/format';
import { isTripOverdue } from '../../utils/safety';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function TripsScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { snapshot, checkInTrip, endTrip } = useSafeTrace();

  const activeTrips = snapshot.trips.filter((t) => t.status === 'active' || t.status === 'overdue');
  const pastTrips = snapshot.trips.filter((t) => t.status === 'completed' || t.status === 'cancelled');

  return (
    <ScreenContainer>
      <AppHeader
        title="SafeTrips"
        subtitle="Timed journeys with check-in protection"
        rightAction={{
          icon: 'add',
          label: 'Start a new trip',
          onPress: () => navigation.navigate('StartTrip'),
        }}
      />

      {activeTrips.length === 0 ? (
        <EmptyState
          icon="walk"
          title="No Active SafeTrip"
          description="Start a timed trip before commuting or walking solo so your Safety Circle stays informed."
          actionLabel="Start New SafeTrip"
          onActionPress={() => navigation.navigate('StartTrip')}
        />
      ) : (
        activeTrips.map((trip) => {
          const overdue = isTripOverdue(trip);
          return (
            <Pressable
              key={trip.id}
              onPress={() => navigation.navigate('TripDetail', { tripId: trip.id })}
              style={({ pressed }) => [
                styles.activeCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: overdue ? colors.warning : colors.primary,
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <View style={styles.rowBetween}>
                <StatusBadge
                  label={overdue ? 'OVERDUE CHECK-IN' : 'ACTIVE TRIP'}
                  tone={overdue ? 'warning' : 'primary'}
                  icon={overdue ? 'alert-circle' : 'navigate'}
                />
                <Text style={[typography.bodyStrong, { color: overdue ? colors.warning : colors.primary }]}>
                  {formatCountdownLabel(trip.etaAt)}
                </Text>
              </View>
              <Text style={[typography.heading, { color: colors.text }]}>{trip.title}</Text>
              <Text style={[typography.body, { color: colors.textSecondary }]}>
                {trip.origin} → {trip.destination}
              </Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Check-in every {trip.checkInIntervalMinutes}m · {trip.contactIds.length} circle contact(s) notified
              </Text>
              <View style={styles.actionRow}>
                <PrimaryButton
                  label="I'm Safe"
                  variant="safe"
                  icon="checkmark"
                  onPress={() => checkInTrip(trip.id)}
                  style={{ flex: 1 }}
                />
                <PrimaryButton
                  label="Arrived"
                  variant="secondary"
                  icon="flag"
                  onPress={() => endTrip(trip.id, 'completed')}
                  style={{ flex: 1 }}
                />
              </View>
            </Pressable>
          );
        })
      )}

      <SectionHeader
        title={`Trip History (${pastTrips.length})`}
        actionLabel="New Trip"
        onActionPress={() => navigation.navigate('StartTrip')}
      />

      {pastTrips.length === 0 ? (
        <EmptyState
          icon="time-outline"
          title="No Past Trips Yet"
          description="Completed and cancelled trips will appear here for reference."
        />
      ) : (
        <View style={styles.listStack}>
          {pastTrips.map((trip) => (
            <Pressable
              key={trip.id}
              onPress={() => navigation.navigate('TripDetail', { tripId: trip.id })}
              style={({ pressed }) => [
                styles.historyCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <View style={{ flex: 1, gap: 4 }}>
                <View style={styles.rowBetween}>
                  <StatusBadge
                    label={trip.status.toUpperCase()}
                    tone={trip.status === 'completed' ? 'safe' : 'neutral'}
                  />
                  <Text style={[typography.micro, { color: colors.textMuted }]}>
                    {formatDateTime(trip.startedAt)}
                  </Text>
                </View>
                <Text style={[typography.bodyStrong, { color: colors.text }]}>{trip.title}</Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  {trip.origin} → {trip.destination}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </Pressable>
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  activeCard: {
    borderRadius: radius.xl,
    borderWidth: 1.5,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  listStack: {
    gap: spacing.sm,
  },
  historyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
});
