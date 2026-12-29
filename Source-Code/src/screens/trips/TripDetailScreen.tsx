import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { AppHeader } from '../../components/AppHeader';
import { EmptyState } from '../../components/EmptyState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StatusBadge } from '../../components/StatusBadge';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';
import { formatCountdownLabel, formatDateTime } from '../../utils/format';
import { isTripOverdue } from '../../utils/safety';

type Nav = NativeStackNavigationProp<RootStackParamList, 'TripDetail'>;
type Route = RouteProp<RootStackParamList, 'TripDetail'>;

export function TripDetailScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { colors } = useTheme();
  const { snapshot, checkInTrip, extendTripEta, endTrip, startSos } = useSafeTrace();
  const [checkInNote, setCheckInNote] = useState('');

  const tripId = route.params?.tripId;
  const trip = tripId
    ? snapshot.trips.find((t) => t.id === tripId)
    : undefined;

  if (!trip) {
    return (
      <ScreenContainer>
        <AppHeader
          title="Trip Details"
          leftAction={{
            icon: 'arrow-back',
            label: 'Back',
            onPress: () => navigation.goBack(),
          }}
        />
        <EmptyState
          icon="walk-outline"
          title="Trip Not Found"
          description="This trip record may have been cleared from local storage."
        />
      </ScreenContainer>
    );
  }

  const isRunning = trip.status === 'active' || trip.status === 'overdue';
  const overdue = isTripOverdue(trip);
  const notifiedContacts = snapshot.contacts.filter((c) => trip.contactIds.includes(c.id));

  const handleCheckIn = () => {
    checkInTrip(trip.id, checkInNote);
    setCheckInNote('');
  };

  const handleSos = () => {
    startSos('trip');
    navigation.navigate('SOSActive', { source: 'trip' });
  };

  return (
    <ScreenContainer>
      <AppHeader
        title={trip.title}
        subtitle={`${trip.origin} → ${trip.destination}`}
        leftAction={{
          icon: 'arrow-back',
          label: 'Back',
          onPress: () => navigation.goBack(),
        }}
      />

      <View
        style={[
          styles.summaryCard,
          {
            backgroundColor: overdue ? colors.warningSoft : colors.surface,
            borderColor: overdue ? colors.warning : colors.border,
          },
        ]}
      >
        <View style={styles.rowBetween}>
          <StatusBadge
            label={overdue ? 'OVERDUE' : trip.status.toUpperCase()}
            tone={
              overdue
                ? 'warning'
                : trip.status === 'active'
                  ? 'primary'
                  : trip.status === 'completed'
                    ? 'safe'
                    : 'neutral'
            }
          />
          <Text style={[typography.bodyStrong, { color: colors.text }]}>
            {isRunning ? formatCountdownLabel(trip.etaAt) : formatDateTime(trip.completedAt ?? trip.etaAt)}
          </Text>
        </View>
        <Text style={[typography.caption, { color: colors.textSecondary }]}>
          Started: {formatDateTime(trip.startedAt)} · ETA: {formatDateTime(trip.etaAt)}
        </Text>
        {trip.notes ? (
          <Text style={[typography.body, { color: colors.text }]}>{trip.notes}</Text>
        ) : null}
      </View>

      {isRunning ? (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[typography.subheading, { color: colors.text }]}>Trip Safety Controls</Text>
          <TextInput
            value={checkInNote}
            onChangeText={setCheckInNote}
            placeholder="Optional check-in message (e.g., Crossing park gate)"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              {
                backgroundColor: colors.surfaceMuted,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
          />
          <PrimaryButton
            label="Send Safe Check-In"
            variant="safe"
            icon="checkmark-circle"
            onPress={handleCheckIn}
            fullWidth
          />
          <View style={styles.row}>
            <PrimaryButton
              label="+15m ETA"
              variant="secondary"
              icon="time-outline"
              onPress={() => extendTripEta(trip.id, 15)}
              style={{ flex: 1 }}
            />
            <PrimaryButton
              label="+30m ETA"
              variant="secondary"
              icon="time-outline"
              onPress={() => extendTripEta(trip.id, 30)}
              style={{ flex: 1 }}
            />
          </View>
          <View style={styles.row}>
            <PrimaryButton
              label="Arrived Safely"
              variant="primary"
              icon="flag"
              onPress={() => endTrip(trip.id, 'completed')}
              style={{ flex: 1 }}
            />
            <PrimaryButton
              label="Trigger SOS"
              variant="danger"
              icon="warning"
              onPress={handleSos}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      ) : null}

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[typography.subheading, { color: colors.text }]}>
          Shared With ({notifiedContacts.length})
        </Text>
        {notifiedContacts.length === 0 ? (
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            No contacts assigned to this trip.
          </Text>
        ) : (
          notifiedContacts.map((c) => (
            <View key={c.id} style={styles.contactLine}>
              <Ionicons name="person-circle-outline" size={20} color={colors.primary} />
              <Text style={[typography.body, { color: colors.text, flex: 1 }]}>
                {c.name} ({c.relationship})
              </Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>{c.phone}</Text>
            </View>
          ))
        )}
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[typography.subheading, { color: colors.text }]}>Checkpoint Timeline</Text>
        {[...trip.checkpoints].reverse().map((cp, idx) => (
          <View
            key={cp.id}
            style={[
              styles.checkpointRow,
              idx > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: spacing.md },
            ]}
          >
            <View
              style={[
                styles.dot,
                {
                  backgroundColor:
                    cp.status === 'sos'
                      ? colors.danger
                      : cp.status === 'extended'
                        ? colors.warning
                        : cp.status === 'safe' || cp.status === 'completed'
                          ? colors.safe
                          : colors.primary,
                },
              ]}
            />
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyStrong, { color: colors.text }]}>{cp.label}</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                {formatDateTime(cp.timestamp)}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.sm,
  },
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
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  input: {
    minHeight: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 14,
  },
  contactLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  checkpointRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
