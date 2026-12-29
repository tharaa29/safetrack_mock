import React, { useMemo, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { MetricCard } from '../../components/MetricCard';
import { PrimaryButton } from '../../components/PrimaryButton';
import { RouteMapCanvas } from '../../components/RouteMapCanvas';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SectionHeader } from '../../components/SectionHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';
import { formatCoordinates, formatRelativeTime, formatTimeShort } from '../../utils/format';
import { calculateTotalDistanceKm, formatDistance } from '../../utils/geo';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function TraceScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const {
    snapshot,
    latestPoint,
    toggleLiveTracking,
    simulateStepForward,
    recordCheckpoint,
  } = useSafeTrace();

  const [selectedId, setSelectedId] = useState<string | null>(latestPoint.id);
  const [showZones, setShowZones] = useState(true);
  const [pinLabel, setPinLabel] = useState('');

  const selectedPoint =
    snapshot.tracePoints.find((p) => p.id === selectedId) ?? latestPoint;

  const totalDistanceKm = useMemo(
    () => calculateTotalDistanceKm(snapshot.tracePoints),
    [snapshot.tracePoints]
  );

  const handleSavePin = () => {
    recordCheckpoint(pinLabel.trim() || `Checkpoint near ${latestPoint.label}`);
    setPinLabel('');
  };

  const handleShareSnapshot = async () => {
    const summary = [
      `SafeTrace Live Route Snapshot`,
      `Latest Location: ${latestPoint.label}`,
      `Coordinates: ${formatCoordinates(latestPoint.latitude, latestPoint.longitude)}`,
      `Distance Traced: ${formatDistance(totalDistanceKm)} across ${snapshot.tracePoints.length} pins`,
      `Status: ${snapshot.isTrackingLive ? 'Live Tracking Active' : 'Tracking Paused'}`,
    ].join('\n');
    try {
      await Share.share({ title: 'SafeTrace Route Snapshot', message: summary });
    } catch {
      // Ignore cancel
    }
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Live Trace"
        subtitle={`${snapshot.tracePoints.length} breadcrumb pins recorded`}
        leftAction={
          navigation.canGoBack()
            ? { icon: 'arrow-back', label: 'Back', onPress: () => navigation.goBack() }
            : undefined
        }
        rightAction={{
          icon: snapshot.isTrackingLive ? 'pause-circle-outline' : 'play-circle-outline',
          label: snapshot.isTrackingLive ? 'Pause tracking' : 'Resume tracking',
          onPress: toggleLiveTracking,
        }}
      />

      <RouteMapCanvas
        points={snapshot.tracePoints}
        safeZones={snapshot.safeZones}
        selectedPointId={selectedPoint.id}
        onSelectPoint={(point) => setSelectedId(point.id)}
        showZones={showZones}
        liveActive={snapshot.isTrackingLive}
        height={290}
      />

      {/* Selected Pin Readout */}
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.selectedHeader}>
          <StatusBadge
            label={selectedPoint.kind.replace('_', ' ').toUpperCase()}
            tone={
              selectedPoint.kind === 'sos'
                ? 'danger'
                : selectedPoint.kind === 'incident'
                  ? 'warning'
                  : selectedPoint.kind === 'checkpoint'
                    ? 'safe'
                    : 'primary'
            }
          />
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            {formatTimeShort(selectedPoint.timestamp)} · {formatRelativeTime(selectedPoint.timestamp)}
          </Text>
        </View>
        <Text style={[typography.subheading, { color: colors.text }]}>{selectedPoint.label}</Text>
        <Text style={[typography.caption, { color: colors.textSecondary }]}>
          {formatCoordinates(selectedPoint.latitude, selectedPoint.longitude)} · ±
          {selectedPoint.accuracyMeters}m · {selectedPoint.speedKmh} km/h
        </Text>

        <View style={styles.controlRow}>
          <PrimaryButton
            label="Simulate Step"
            icon="footsteps"
            onPress={simulateStepForward}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            label={showZones ? 'Hide Zones' : 'Show Zones'}
            variant="secondary"
            icon={showZones ? 'eye-off-outline' : 'eye-outline'}
            onPress={() => setShowZones((prev) => !prev)}
            style={{ flex: 1 }}
          />
        </View>
      </View>

      <View style={styles.metricsRow}>
        <MetricCard
          icon="analytics"
          label="Distance Traced"
          value={formatDistance(totalDistanceKm)}
          subtitle="Current route"
          tone="primary"
        />
        <MetricCard
          icon="radio"
          label="Safe Zones"
          value={`${snapshot.safeZones.length}`}
          subtitle="Home, work & help"
          tone="safe"
        />
      </View>

      {/* Manual Pin Logger */}
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[typography.subheading, { color: colors.text }]}>Log Manual Checkpoint</Text>
        <TextInput
          value={pinLabel}
          onChangeText={setPinLabel}
          placeholder="Optional note (e.g., Reached lit bus stop)"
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
        <View style={styles.controlRow}>
          <PrimaryButton
            label="Drop Safe Pin"
            variant="safe"
            icon="pin"
            onPress={handleSavePin}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            label="Share Trace"
            variant="secondary"
            icon="share-social"
            onPress={handleShareSnapshot}
            style={{ flex: 1 }}
          />
        </View>
      </View>

      {/* Breadcrumb History */}
      <SectionHeader
        title="Trace Timeline"
        actionLabel="Report Issue"
        onActionPress={() => navigation.navigate('ReportIncident', { presetLocation: latestPoint.label })}
      />
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {[...snapshot.tracePoints]
          .reverse()
          .slice(0, 8)
          .map((point, idx) => (
            <Pressable
              key={point.id}
              onPress={() => setSelectedId(point.id)}
              style={[
                styles.timelineRow,
                idx > 0 && {
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: colors.border,
                  paddingTop: spacing.md,
                },
              ]}
            >
              <View
                style={[
                  styles.timelineDot,
                  {
                    backgroundColor:
                      point.kind === 'sos'
                        ? colors.danger
                        : point.kind === 'incident'
                          ? colors.warning
                          : point.kind === 'checkpoint'
                            ? colors.safe
                            : colors.primary,
                  },
                ]}
              />
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyStrong, { color: colors.text }]} numberOfLines={1}>
                  {point.label}
                </Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  {formatCoordinates(point.latitude, point.longitude)}
                </Text>
              </View>
              <Ionicons
                name={selectedPoint.id === point.id ? 'checkmark-circle' : 'chevron-forward'}
                size={16}
                color={selectedPoint.id === point.id ? colors.primary : colors.textMuted}
              />
            </Pressable>
          ))}
      </View>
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
  selectedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  controlRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  input: {
    minHeight: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 14,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
