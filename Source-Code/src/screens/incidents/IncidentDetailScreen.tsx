import React, { useState } from 'react';
import { Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { AppHeader } from '../../components/AppHeader';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { EmptyState } from '../../components/EmptyState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StatusBadge } from '../../components/StatusBadge';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';
import type { IncidentStatus } from '../../types/safetrace';
import { formatCoordinates, formatDateTime } from '../../utils/format';
import {
  buildIncidentShareText,
  INCIDENT_CATEGORY_LABELS,
  INCIDENT_STATUS_LABELS,
} from '../../utils/safety';

type Nav = NativeStackNavigationProp<RootStackParamList, 'IncidentDetail'>;
type Route = RouteProp<RootStackParamList, 'IncidentDetail'>;

const STATUS_OPTIONS: IncidentStatus[] = ['open', 'monitoring', 'resolved'];

export function IncidentDetailScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { colors } = useTheme();
  const { snapshot, updateIncidentStatus, addIncidentNote, deleteIncident } = useSafeTrace();
  const [noteText, setNoteText] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const incident = snapshot.incidents.find((item) => item.id === route.params.incidentId);

  if (!incident) {
    return (
      <ScreenContainer>
        <AppHeader
          title="Incident Report"
          leftAction={{
            icon: 'arrow-back',
            label: 'Back',
            onPress: () => navigation.goBack(),
          }}
        />
        <EmptyState
          icon="document-text-outline"
          title="Report Not Found"
          description="This incident record may have been deleted."
        />
      </ScreenContainer>
    );
  }

  const handleShare = async () => {
    try {
      await Share.share({
        title: incident.title,
        message: buildIncidentShareText(incident),
      });
    } catch {
      // Ignore cancel
    }
  };

  const handleAddNote = () => {
    if (!noteText.trim()) return;
    addIncidentNote(incident.id, noteText.trim());
    setNoteText('');
  };

  const handleDelete = () => {
    deleteIncident(incident.id);
    setConfirmDelete(false);
    navigation.goBack();
  };

  return (
    <ScreenContainer>
      <AppHeader
        title="Incident Detail"
        subtitle={INCIDENT_CATEGORY_LABELS[incident.category]}
        leftAction={{
          icon: 'arrow-back',
          label: 'Back',
          onPress: () => navigation.goBack(),
        }}
        rightAction={{
          icon: 'share-social-outline',
          label: 'Share report',
          onPress: handleShare,
        }}
      />

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.badgeRow}>
          <StatusBadge
            label={incident.severity.toUpperCase()}
            tone={
              incident.severity === 'critical' || incident.severity === 'high'
                ? 'danger'
                : incident.severity === 'medium'
                  ? 'warning'
                  : 'safe'
            }
          />
          <StatusBadge
            label={INCIDENT_STATUS_LABELS[incident.status].toUpperCase()}
            tone={
              incident.status === 'resolved'
                ? 'safe'
                : incident.status === 'monitoring'
                  ? 'info'
                  : 'warning'
            }
          />
          {incident.isPrivate ? (
            <StatusBadge label="PRIVATE" tone="neutral" icon="lock-closed" />
          ) : null}
        </View>
        <Text style={[typography.title, { color: colors.text }]}>{incident.title}</Text>
        <Text style={[typography.body, { color: colors.textSecondary }]}>{incident.description}</Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          {incident.locationLabel} · {formatCoordinates(incident.latitude, incident.longitude)}
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          Logged {formatDateTime(incident.createdAt)} · Updated {formatDateTime(incident.updatedAt)}
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[typography.subheading, { color: colors.text }]}>Update Status</Text>
        <View style={styles.statusRow}>
          {STATUS_OPTIONS.map((option) => {
            const active = incident.status === option;
            return (
              <Pressable
                key={option}
                onPress={() => updateIncidentStatus(incident.id, option)}
                style={[
                  styles.statusChip,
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
                  {INCIDENT_STATUS_LABELS[option]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[typography.subheading, { color: colors.text }]}>
          Follow-Up Notes ({incident.notes.length})
        </Text>
        {incident.notes.length === 0 ? (
          <Text style={[typography.caption, { color: colors.textMuted }]}>
            No updates recorded yet. Add observations below.
          </Text>
        ) : (
          incident.notes.map((note, idx) => (
            <View
              key={note.id}
              style={[
                styles.noteItem,
                idx > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: spacing.md },
              ]}
            >
              <Text style={[typography.body, { color: colors.text }]}>{note.text}</Text>
              <Text style={[typography.micro, { color: colors.textMuted }]}>
                {formatDateTime(note.createdAt)}
              </Text>
            </View>
          ))
        )}
        <TextInput
          value={noteText}
          onChangeText={setNoteText}
          placeholder="Add a follow-up observation…"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />
        <PrimaryButton
          label="Append Note"
          icon="add-circle-outline"
          variant="secondary"
          onPress={handleAddNote}
          disabled={!noteText.trim()}
          fullWidth
        />
      </View>

      <PrimaryButton
        label="Share Formatted Report"
        icon="share-social"
        onPress={handleShare}
        fullWidth
      />
      <PrimaryButton
        label="Delete Incident Report"
        variant="danger"
        icon="trash-outline"
        onPress={() => setConfirmDelete(true)}
        fullWidth
      />

      <ConfirmDialog
        visible={confirmDelete}
        title="Delete Report?"
        message="This permanently removes the incident record and all attached follow-up notes from your device."
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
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
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  statusRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statusChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  noteItem: {
    gap: 2,
  },
  input: {
    minHeight: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 14,
  },
});
