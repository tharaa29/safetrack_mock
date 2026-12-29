import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { EmptyState } from '../../components/EmptyState';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StatusBadge } from '../../components/StatusBadge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';
import type { IncidentSeverity, IncidentStatus } from '../../types/safetrace';
import { formatRelativeTime } from '../../utils/format';
import {
  filterIncidents,
  INCIDENT_CATEGORY_LABELS,
  INCIDENT_STATUS_LABELS,
} from '../../utils/safety';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const SEVERITY_FILTERS: Array<IncidentSeverity | 'all'> = ['all', 'critical', 'high', 'medium', 'low'];
const STATUS_FILTERS: Array<IncidentStatus | 'all'> = ['all', 'open', 'monitoring', 'resolved'];

export function IncidentsScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { snapshot, latestPoint, triggerQuickExit } = useSafeTrace();

  const [query, setQuery] = useState('');
  const [severity, setSeverity] = useState<IncidentSeverity | 'all'>('all');
  const [status, setStatus] = useState<IncidentStatus | 'all'>('all');

  const filtered = useMemo(
    () => filterIncidents(snapshot.incidents, { query, severity, status }),
    [snapshot.incidents, query, severity, status]
  );

  return (
    <ScreenContainer>
      <AppHeader
        title="Activity"
        subtitle={`${snapshot.incidents.length} documented event(s)`}
        leftAction={{
          icon: 'eye-off-outline',
          label: 'Quick exit and hide screen',
          onPress: triggerQuickExit,
        }}
        rightAction={{
          icon: 'add',
          label: 'Open guided record builder',
          onPress: () => navigation.navigate('RecordBuilder'),
        }}
      />

      {snapshot.incidents.length > 0 ? (
        <SurfaceCard
          tone="primary"
          elevated={false}
          padding="md"
          onPress={() => navigation.navigate('ExportReport', {})}
          style={styles.exportBanner}
        >
          <View style={[styles.exportIcon, { backgroundColor: colors.surface }]}>
            <Ionicons name="document-attach-outline" size={20} color={colors.primary} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>
              Export PDF / Text Report
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              Combine selected records into a clean, shareable report.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.primary} />
        </SurfaceCard>
      ) : null}

      {/* Search */}
      <View
        style={[
          styles.searchBar,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search incidents, locations, categories…"
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { color: colors.text }]}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {/* Severity Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {SEVERITY_FILTERS.map((item) => {
          const active = severity === item;
          return (
            <Pressable
              key={item}
              onPress={() => setSeverity(item)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  typography.caption,
                  { color: active ? colors.textInverse : colors.textSecondary },
                ]}
              >
                {item === 'all' ? 'All Severities' : item.toUpperCase()}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Status Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
        {STATUS_FILTERS.map((item) => {
          const active = status === item;
          return (
            <Pressable
              key={item}
              onPress={() => setStatus(item)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.text : colors.surface,
                  borderColor: active ? colors.text : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  typography.caption,
                  { color: active ? colors.background : colors.textSecondary },
                ]}
              >
                {item === 'all' ? 'All Statuses' : INCIDENT_STATUS_LABELS[item]}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {filtered.length === 0 ? (
        <EmptyState
          icon="document-text-outline"
          title="No Matching Incidents"
          description="Try clearing your search or filters, or log a new safety event with location trace attached."
          actionLabel="Report New Incident"
          onActionPress={() =>
            navigation.navigate('ReportIncident', { presetLocation: latestPoint.label })
          }
        />
      ) : (
        <View style={styles.listStack}>
          {filtered.map((item) => (
            <SurfaceCard
              key={item.id}
              onPress={() => navigation.navigate('IncidentDetail', { incidentId: item.id })}
            >
              <View style={styles.rowBetween}>
                <View style={styles.badges}>
                  <StatusBadge
                    label={item.severity.toUpperCase()}
                    tone={
                      item.severity === 'critical' || item.severity === 'high'
                        ? 'danger'
                        : item.severity === 'medium'
                          ? 'warning'
                          : 'safe'
                    }
                  />
                  <StatusBadge
                    label={INCIDENT_STATUS_LABELS[item.status].toUpperCase()}
                    tone={
                      item.status === 'resolved'
                        ? 'safe'
                        : item.status === 'monitoring'
                          ? 'info'
                          : 'warning'
                    }
                  />
                </View>
                <Text style={[typography.micro, { color: colors.textMuted }]}>
                  {formatRelativeTime(item.createdAt)}
                </Text>
              </View>

              <Text style={[typography.subheading, { color: colors.text }]}>{item.title}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={2}>
                {item.description}
              </Text>

              <View style={styles.metaRow}>
                <View style={styles.metaItem}>
                  <Ionicons name="location-outline" size={14} color={colors.textMuted} />
                  <Text style={[typography.caption, { color: colors.textMuted }]} numberOfLines={1}>
                    {item.locationLabel}
                  </Text>
                </View>
                <Text style={[typography.micro, { color: colors.primary }]}>
                  {INCIDENT_CATEGORY_LABELS[item.category]}
                </Text>
              </View>
            </SurfaceCard>
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    minHeight: 50,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  exportBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  exportIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterRow: {
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  listStack: {
    gap: spacing.md,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  badges: {
    flexDirection: 'row',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
});
