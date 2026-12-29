import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { AppHeader } from '../../components/AppHeader';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';
import type { IncidentCategory, IncidentSeverity } from '../../types/safetrace';
import { formatCoordinates } from '../../utils/format';
import { INCIDENT_CATEGORY_LABELS } from '../../utils/safety';

type Nav = NativeStackNavigationProp<RootStackParamList, 'ReportIncident'>;
type Route = RouteProp<RootStackParamList, 'ReportIncident'>;

const CATEGORIES: IncidentCategory[] = [
  'unsafe_area',
  'suspicious_activity',
  'harassment',
  'accident',
  'medical',
  'other',
];

const SEVERITIES: IncidentSeverity[] = ['low', 'medium', 'high', 'critical'];

export function ReportIncidentScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { colors } = useTheme();
  const { latestPoint, createIncident } = useSafeTrace();

  const [title, setTitle] = useState(route.params?.presetTitle ?? '');
  const [category, setCategory] = useState<IncidentCategory>(
    route.params?.presetCategory ?? 'unsafe_area'
  );
  const [severity, setSeverity] = useState<IncidentSeverity>('medium');
  const [locationLabel, setLocationLabel] = useState(
    route.params?.presetLocation ?? latestPoint.label
  );
  const [description, setDescription] = useState(route.params?.presetDescription ?? '');
  const [isPrivate, setIsPrivate] = useState(false);
  const [notifyPrimaryContacts, setNotifyPrimaryContacts] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!title.trim() || !description.trim()) {
      setError('Please add both a short title and description for this trace record.');
      return;
    }
    setError('');
    const createdId = createIncident({
      title: title.trim(),
      category,
      severity,
      description: description.trim(),
      locationLabel: locationLabel.trim() || latestPoint.label,
      latitude: latestPoint.latitude,
      longitude: latestPoint.longitude,
      isPrivate,
      notifyPrimaryContacts,
    });
    navigation.replace('IncidentDetail', { incidentId: createdId });
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Log Incident"
        subtitle="Saved locally with GPS trace pin"
        leftAction={{
          icon: 'close',
          label: 'Close',
          onPress: () => navigation.goBack(),
        }}
      />

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[typography.subheading, { color: colors.text }]}>Category</Text>
        <View style={styles.chipWrap}>
          {CATEGORIES.map((item) => {
            const active = category === item;
            return (
              <Pressable
                key={item}
                onPress={() => setCategory(item)}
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
                  {INCIDENT_CATEGORY_LABELS[item]}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[typography.subheading, { color: colors.text, marginTop: spacing.xs }]}>
          Severity
        </Text>
        <View style={styles.chipWrap}>
          {SEVERITIES.map((item) => {
            const active = severity === item;
            const activeBg =
              item === 'critical' || item === 'high'
                ? colors.danger
                : item === 'medium'
                  ? colors.warning
                  : colors.safe;
            return (
              <Pressable
                key={item}
                onPress={() => setSeverity(item)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? activeBg : colors.surfaceMuted,
                    borderColor: active ? activeBg : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    typography.caption,
                    { color: active ? '#FFFFFF' : colors.text },
                  ]}
                >
                  {item.toUpperCase()}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[typography.subheading, { color: colors.text }]}>Incident Details</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Short headline (e.g., Unlit alley near bus stop) *"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />
        <TextInput
          value={locationLabel}
          onChangeText={setLocationLabel}
          placeholder="Location landmark"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />
        <Text style={[typography.micro, { color: colors.textMuted }]}>
          Pinned coords: {formatCoordinates(latestPoint.latitude, latestPoint.longitude)}
        </Text>
        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Describe what happened, timing, vehicles or landmarks to remember *"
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
        <View style={styles.toggleRow}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>Keep Private Only</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Mark this record for personal evidence log only
            </Text>
          </View>
          <Switch value={isPrivate} onValueChange={setIsPrivate} />
        </View>
        <View style={[styles.toggleRow, styles.divider, { borderTopColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>Notify Primary Circle</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Queue an alert record for primary SOS contacts
            </Text>
          </View>
          <Switch value={notifyPrimaryContacts} onValueChange={setNotifyPrimaryContacts} />
        </View>
      </View>

      {error ? <Text style={[typography.caption, { color: colors.danger }]}>{error}</Text> : null}

      <PrimaryButton
        label="Save Incident Trace"
        icon="save-outline"
        fullWidth
        onPress={handleSubmit}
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
  chipWrap: {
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
  input: {
    minHeight: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 14,
  },
  multiline: {
    minHeight: 100,
    paddingTop: spacing.md,
    textAlignVertical: 'top',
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
