import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList, 'StartTrip'>;

const DURATION_OPTIONS = [15, 30, 45, 60, 90];
const CHECKIN_OPTIONS = [10, 15, 20, 30];

export function StartTripScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { snapshot, latestPoint, startTrip } = useSafeTrace();

  const [title, setTitle] = useState('');
  const [origin, setOrigin] = useState(latestPoint.label);
  const [destination, setDestination] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [checkInIntervalMinutes, setCheckInIntervalMinutes] = useState<number>(
    snapshot.preferences.defaultCheckInIntervalMinutes
  );
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>(
    snapshot.contacts.filter((c) => c.receiveTripAlerts).map((c) => c.id)
  );
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const toggleContact = (id: string) => {
    setSelectedContactIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleStart = () => {
    if (!destination.trim()) {
      setError('Please enter a destination so your Safety Circle knows where you are headed.');
      return;
    }
    setError('');
    startTrip({
      title: title.trim() || `Trip to ${destination.trim()}`,
      origin: origin.trim() || latestPoint.label,
      destination: destination.trim(),
      durationMinutes,
      checkInIntervalMinutes,
      contactIds: selectedContactIds,
      notes,
    });
    navigation.goBack();
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Start SafeTrip"
        subtitle="Set your route, ETA & check-in circle"
        leftAction={{
          icon: 'close',
          label: 'Close',
          onPress: () => navigation.goBack(),
        }}
      />

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[typography.subheading, { color: colors.text }]}>Route Details</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Trip label (optional, e.g., Walk Home)"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />
        <TextInput
          value={origin}
          onChangeText={setOrigin}
          placeholder="Starting location"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />
        <TextInput
          value={destination}
          onChangeText={setDestination}
          placeholder="Destination *"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Safety note (cab plate, route preference...)"
          placeholderTextColor={colors.textMuted}
          multiline
          style={[
            styles.input,
            styles.multiline,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[typography.subheading, { color: colors.text }]}>Expected Duration (ETA)</Text>
        <View style={styles.chipRow}>
          {DURATION_OPTIONS.map((mins) => {
            const active = durationMinutes === mins;
            return (
              <Pressable
                key={mins}
                onPress={() => setDurationMinutes(mins)}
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

        <Text style={[typography.subheading, { color: colors.text, marginTop: spacing.xs }]}>
          Check-In Reminder Interval
        </Text>
        <View style={styles.chipRow}>
          {CHECKIN_OPTIONS.map((mins) => {
            const active = checkInIntervalMinutes === mins;
            return (
              <Pressable
                key={mins}
                onPress={() => setCheckInIntervalMinutes(mins)}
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
                  Every {mins}m
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[typography.subheading, { color: colors.text }]}>
          Notify Safety Circle ({selectedContactIds.length})
        </Text>
        {snapshot.contacts.map((contact) => {
          const selected = selectedContactIds.includes(contact.id);
          return (
            <Pressable
              key={contact.id}
              onPress={() => toggleContact(contact.id)}
              style={[
                styles.contactRow,
                {
                  borderColor: selected ? colors.primary : colors.border,
                  backgroundColor: selected ? colors.primarySoft : colors.surfaceMuted,
                },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyStrong, { color: colors.text }]}>{contact.name}</Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  {contact.relationship} · {contact.priority.toUpperCase()}
                </Text>
              </View>
              <Ionicons
                name={selected ? 'checkmark-circle' : 'ellipse-outline'}
                size={22}
                color={selected ? colors.primary : colors.textMuted}
              />
            </Pressable>
          );
        })}
      </View>

      {error ? <Text style={[typography.caption, { color: colors.danger }]}>{error}</Text> : null}

      <PrimaryButton
        label="Start SafeTrip Now"
        icon="navigate-circle"
        fullWidth
        onPress={handleStart}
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
  input: {
    minHeight: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 14,
  },
  multiline: {
    minHeight: 76,
    paddingTop: spacing.md,
    textAlignVertical: 'top',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.md,
  },
});
