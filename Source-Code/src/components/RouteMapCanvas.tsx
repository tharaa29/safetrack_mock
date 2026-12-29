import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { LayoutChangeEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { radius, spacing, typography } from '../theme';
import type { SafeZone, TracePoint } from '../types/safetrace';
import { computeBounds, projectCoordToCanvas } from '../utils/geo';

interface RouteMapCanvasProps {
  points: TracePoint[];
  safeZones: SafeZone[];
  selectedPointId?: string | null;
  onSelectPoint?: (point: TracePoint) => void;
  height?: number;
  showZones?: boolean;
  liveActive?: boolean;
}

export function RouteMapCanvas({
  points,
  safeZones,
  selectedPointId,
  onSelectPoint,
  height = 280,
  showZones = true,
  liveActive = true,
}: RouteMapCanvasProps) {
  const { colors } = useTheme();
  const [canvasWidth, setCanvasWidth] = useState(320);

  const handleLayout = (event: LayoutChangeEvent) => {
    const nextWidth = Math.floor(event.nativeEvent.layout.width);
    if (nextWidth > 0 && nextWidth !== canvasWidth) {
      setCanvasWidth(nextWidth);
    }
  };

  const bounds = useMemo(() => {
    const coords = [
      ...points.map((p) => ({ latitude: p.latitude, longitude: p.longitude })),
      ...(showZones
        ? safeZones.map((z) => ({ latitude: z.latitude, longitude: z.longitude }))
        : []),
    ];
    return computeBounds(coords, 0.18);
  }, [points, safeZones, showZones]);

  const projectedPoints = useMemo(
    () =>
      points.map((point) => ({
        point,
        pos: projectCoordToCanvas(point.latitude, point.longitude, bounds, canvasWidth, height),
      })),
    [points, bounds, canvasWidth, height]
  );

  const projectedZones = useMemo(
    () =>
      safeZones.map((zone) => ({
        zone,
        pos: projectCoordToCanvas(zone.latitude, zone.longitude, bounds, canvasWidth, height),
      })),
    [safeZones, bounds, canvasWidth, height]
  );

  const segments = useMemo(() => {
    const list: Array<{
      id: string;
      cx: number;
      cy: number;
      length: number;
      angleDeg: number;
    }> = [];
    for (let i = 1; i < projectedPoints.length; i += 1) {
      const a = projectedPoints[i - 1].pos;
      const b = projectedPoints[i].pos;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const length = Math.sqrt(dx * dx + dy * dy);
      const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      list.push({
        id: `${projectedPoints[i - 1].point.id}_${projectedPoints[i].point.id}`,
        cx: (a.x + b.x) / 2,
        cy: (a.y + b.y) / 2,
        length,
        angleDeg,
      });
    }
    return list;
  }, [projectedPoints]);

  const getMarkerStyle = (kind: TracePoint['kind'], isLatest: boolean) => {
    if (kind === 'sos') return { color: colors.danger, size: 18, icon: 'warning' as const };
    if (kind === 'incident') return { color: colors.warning, size: 16, icon: 'alert' as const };
    if (isLatest) return { color: colors.primary, size: 20, icon: 'navigate' as const };
    if (kind === 'trip_start') return { color: colors.info, size: 15, icon: 'flag' as const };
    if (kind === 'trip_end') return { color: colors.safe, size: 15, icon: 'checkmark' as const };
    if (kind === 'checkpoint') return { color: colors.safe, size: 14, icon: 'shield-checkmark' as const };
    return { color: colors.primary, size: 10, icon: null };
  };

  return (
    <View
      onLayout={handleLayout}
      style={[
        styles.canvas,
        {
          height,
          backgroundColor: colors.mapBg,
          borderColor: colors.border,
        },
      ]}
    >
      {/* Grid lines */}
      {[0.2, 0.4, 0.6, 0.8].map((ratio) => (
        <View
          key={`h_${ratio}`}
          style={[
            styles.gridHorizontal,
            { top: `${ratio * 100}%`, backgroundColor: colors.mapGrid },
          ]}
        />
      ))}
      {[0.2, 0.4, 0.6, 0.8].map((ratio) => (
        <View
          key={`v_${ratio}`}
          style={[
            styles.gridVertical,
            { left: `${ratio * 100}%`, backgroundColor: colors.mapGrid },
          ]}
        />
      ))}

      {/* Stylized arterial roads */}
      <View
        style={[
          styles.roadBand,
          {
            top: '56%',
            left: -20,
            right: -20,
            height: 10,
            backgroundColor: colors.mapRoad,
            transform: [{ rotate: '-6deg' }],
          },
        ]}
      />
      <View
        style={[
          styles.roadBand,
          {
            top: -10,
            bottom: -10,
            left: '60%',
            width: 8,
            backgroundColor: colors.mapRoad,
            transform: [{ rotate: '14deg' }],
          },
        ]}
      />

      {/* Safe zones */}
      {showZones
        ? projectedZones.map(({ zone, pos }) => {
            const diameter = zone.kind === 'home' || zone.kind === 'work' ? 56 : 44;
            const zoneColor =
              zone.kind === 'police'
                ? colors.info
                : zone.kind === 'hospital'
                  ? colors.danger
                  : colors.safe;
            return (
              <View
                key={zone.id}
                style={[
                  styles.zoneCircle,
                  {
                    width: diameter,
                    height: diameter,
                    borderRadius: diameter / 2,
                    left: pos.x - diameter / 2,
                    top: pos.y - diameter / 2,
                    borderColor: zoneColor,
                    backgroundColor: `${zoneColor}1A`,
                  },
                ]}
              >
                <Text style={[styles.zoneLabel, { color: zoneColor }]} numberOfLines={1}>
                  {zone.kind.toUpperCase()}
                </Text>
              </View>
            );
          })
        : null}

      {/* Route polyline segments */}
      {segments.map((seg) => (
        <View
          key={seg.id}
          style={[
            styles.segment,
            {
              width: seg.length,
              left: seg.cx - seg.length / 2,
              top: seg.cy - 2,
              backgroundColor: colors.primary,
              transform: [{ rotate: `${seg.angleDeg}deg` }],
            },
          ]}
        />
      ))}

      {/* Trace markers */}
      {projectedPoints.map(({ point, pos }, index) => {
        const isLatest = index === projectedPoints.length - 1;
        const isSelected = selectedPointId === point.id;
        const meta = getMarkerStyle(point.kind, isLatest);
        const touchSize = Math.max(meta.size + 12, 28);

        return (
          <Pressable
            key={point.id}
            accessibilityRole="button"
            accessibilityLabel={point.label}
            onPress={() => onSelectPoint?.(point)}
            style={[
              styles.markerTouch,
              {
                width: touchSize,
                height: touchSize,
                left: pos.x - touchSize / 2,
                top: pos.y - touchSize / 2,
              },
            ]}
          >
            {isLatest && liveActive ? (
              <View
                style={[
                  styles.latestHalo,
                  { backgroundColor: `${colors.primary}33` },
                ]}
              />
            ) : null}
            <View
              style={[
                styles.markerDot,
                {
                  width: meta.size,
                  height: meta.size,
                  borderRadius: meta.size / 2,
                  backgroundColor: meta.color,
                  borderColor: isSelected ? colors.text : '#FFFFFF',
                  borderWidth: isSelected ? 2.5 : 2,
                },
              ]}
            >
              {meta.icon ? (
                <Ionicons name={meta.icon} size={Math.max(meta.size - 8, 9)} color="#FFFFFF" />
              ) : null}
            </View>
          </Pressable>
        );
      })}

      {/* Overlay badge */}
      <View
        style={[
          styles.liveBadge,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        <View
          style={[
            styles.liveDot,
            { backgroundColor: liveActive ? colors.safe : colors.textMuted },
          ]}
        />
        <Text style={[typography.micro, { color: colors.text }]}>
          {liveActive ? 'LIVE TRACE (OFFLINE SIM)' : 'TRACE PAUSED'}
        </Text>
      </View>

      {/* Legend */}
      <View
        style={[
          styles.legend,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
          <Text style={[styles.legendText, { color: colors.textSecondary }]}>Route</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.safe }]} />
          <Text style={[styles.legendText, { color: colors.textSecondary }]}>Check-In</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.warning }]} />
          <Text style={[styles.legendText, { color: colors.textSecondary }]}>Incident</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    width: '100%',
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  gridHorizontal: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    opacity: 0.7,
  },
  gridVertical: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    opacity: 0.7,
  },
  roadBand: {
    position: 'absolute',
    opacity: 0.65,
  },
  zoneCircle: {
    position: 'absolute',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 4,
  },
  zoneLabel: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  segment: {
    position: 'absolute',
    height: 4,
    borderRadius: 2,
    opacity: 0.88,
  },
  markerTouch: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  latestHalo: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  markerDot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveBadge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  legend: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  legendText: {
    fontSize: 10,
    fontWeight: '600',
  },
});
