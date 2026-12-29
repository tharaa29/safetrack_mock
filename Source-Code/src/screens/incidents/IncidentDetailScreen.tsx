import React, { useState } from 'react';
import { Pressable, Share, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { AppHeader } from '../../components/AppHeader';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { EmptyState } from '../../components/EmptyState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StatusBadge } from '../../components/StatusBadge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';
import type { IncidentCategory, IncidentSeverity, IncidentStatus } from '../../types/safetrace';
import { formatCoordinates, formatDateTime } from '../../utils/format';
import {
  buildIncidentShareText,
  INCIDENT_CATEGORY_LABELS,
  INCIDENT_STATUS_LABELS,
} from '../../utils/safety';

type Nav = NativeStackNavigationProp<RootStackParamList, 'IncidentDetail'>;
type Route = RouteProp<RootStackParamList, 'IncidentDetail'>;

const STATUS_OPTIONS: IncidentStatus[] = ['open', 'monitoring', 'resolved'];
const CATEGORIES: IncidentCategory[] = [
  'harassment',
  'unsafe_area',
  'suspicious_activity',
  'accident',
  'medical',
  'other',
];
const SEVERITIES: IncidentSeverity[] = ['low', 'medium', 'high', 'critical'];

export function IncidentDetailScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { colors } = useTheme();
  const {
    snapshot,
    updateIncident,
    updateIncidentStatus,
    addIncidentNote,
    deleteIncident,
  } = useSafeTrace();

  const incidentId = route.params?.incidentId;
  const incident = incidentId
    ? snapshot.incidents.find((item) => item.id === incidentId)
    : undefined;

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(incident?.title ?? '');
  const [editCategory, setEditCategory] = useState<IncidentCategory>(
    incident?.category ?? 'harassment'
  );
  const [editSeverity, setEditSeverity] = useState<IncidentSeverity>(
    incident?.severity ?? 'medium'
  );
  const [editLocation, setEditLocation] = useState(incident?.locationLabel ?? '');
  const [editDescription, setEditDescription] = useState(incident?.description ?? '');
  const [editPrivate, setEditPrivate] = useState(incident?.isPrivate ?? false);
  const [editError, setEditError] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  const [noteText, setNoteText] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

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

  const startEditing = () => {
    setEditTitle(incident.title);
    setEditCategory(incident.category);
    setEditSeverity(incident.severity);
    setEditLocation(incident.locationLabel);
    setEditDescription(incident.description);
    setEditPrivate(incident.isPrivate);
    setEditError('');
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    if (!editTitle.trim() || !editDescription.trim()) {
      setEditError('Title and description cannot be empty.');
      return;
    }
    updateIncident(incident.id, {
      title: editTitle.trim(),
      category: editCategory,
      severity: editSeverity,
      locationLabel: editLocation.trim() || incident.locationLabel,
      description: editDescription.trim(),
      isPrivate: editPrivate,
    });
    setEditError('');
    setIsEditing(false);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2400);
  };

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
        title={isEditing ? 'Edit Record' : 'Incident Detail'}
        subtitle={INCIDENT_CATEGORY_LABELS[incident.category]}
        leftAction={{
          icon: isEditing ? 'close' : 'arrow-back',
          label: isEditing ? 'Cancel editing' : 'Back',
          onPress: () => {
            if (isEditing) setIsEditing(false);
            else navigation.goBack();
          },
        }}
        rightAction={{
          icon: isEditing ? 'checkmark' : 'create-outline',
          label: isEditing ? 'Save changes' : 'Edit incident',
          onPress: isEditing ? handleSaveEdit : startEditing,
        }}
      />

      {savedBanner ? (
        <SurfaceCard tone="safe" elevated={false} padding="sm">
          <Text style={[typography.caption, { color: colors.safe, fontWeight: '700', textAlign: 'center' }]}>
            Changes saved to your device ✓
          </Text>
        </SurfaceCard>
      ) : null}

      {/* EDIT MODE */}
      {isEditing ? (
        <SurfaceCard padding="lg">
          <Text style={[typography.subheading, { color: colors.text }]}>
            Edit Incident Details
          </Text>
          <TextInput
            value={editTitle}
            onChangeText={setEditTitle}
            placeholder="Incident headline *"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
            ]}
          />
          <TextInput
            value={editLocation}
            onChangeText={setEditLocation}
            placeholder="Platform or location landmark"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
            ]}
          />

          <Text style={[typography.caption, { color: colors.textSecondary }]}>Category</Text>
          <View style={styles.chipWrap}>
            {CATEGORIES.map((cat) => {
              const active = editCategory === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setEditCategory(cat)}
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
                    {INCIDENT_CATEGORY_LABELS[cat]}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[typography.caption, { color: colors.textSecondary }]}>Severity</Text>
          <View style={styles.chipWrap}>
            {SEVERITIES.map((sev) => {
              const active = editSeverity === sev;
              const bg =
                sev === 'critical' || sev === 'high'
                  ? colors.danger
                  : sev === 'medium'
                    ? colors.warning
                    : colors.safe;
              return (
                <Pressable
                  key={sev}
                  onPress={() => setEditSeverity(sev)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? bg : colors.surfaceMuted,
                      borderColor: active ? bg : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      typography.caption,
                      { color: active ? '#FFFFFF' : colors.text },
                    ]}
                  >
                    {sev.toUpperCase()}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[typography.caption, { color: colors.textSecondary }]}>Description</Text>
          <TextInput
            value={editDescription}
            onChangeText={setEditDescription}
            placeholder="Incident description *"
            placeholderTextColor={colors.textMuted}
            multiline
            style={[
              styles.input,
              styles.multiline,
              { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
            ]}
          />

          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyStrong, { color: colors.text }]}>Private Record</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>
                Mark strictly for personal offline documentation
              </Text>
            </View>
            <Switch value={editPrivate} onValueChange={setEditPrivate} />
          </View>

          {editError ? (
            <Text style={[typography.caption, { color: colors.danger }]}>{editError}</Text>
          ) : null}

          <View style={styles.editActions}>
            <PrimaryButton
              label="Cancel"
              variant="secondary"
              onPress={() => setIsEditing(false)}
              style={{ flex: 1 }}
            />
            <PrimaryButton
              label="Save Changes"
              icon="checkmark"
              onPress={handleSaveEdit}
              style={{ flex: 1 }}
            />
          </View>
        </SurfaceCard>
      ) : (
        /* VIEW MODE */
        <>
          <SurfaceCard padding="lg">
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
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              {incident.description}
            </Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              {incident.locationLabel} · {formatCoordinates(incident.latitude, incident.longitude)}
            </Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Logged {formatDateTime(incident.createdAt)} · Updated{' '}
              {formatDateTime(incident.updatedAt)}
            </Text>
          </SurfaceCard>

          <SurfaceCard padding="lg">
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
          </SurfaceCard>

          <SurfaceCard padding="lg">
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
                    idx > 0 && {
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: colors.border,
                      paddingTop: spacing.md,
                    },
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
          </SurfaceCard>

          <PrimaryButton
            label="Edit Incident Details"
            variant="secondary"
            icon="create-outline"
            onPress={startEditing}
            fullWidth
          />
          <PrimaryButton
            label="Export as PDF or Text Report"
            icon="document-attach-outline"
            onPress={() => navigation.navigate('ExportReport', { incidentId: incident.id })}
            fullWidth
          />
          <PrimaryButton
            label="Share Formatted Report"
            variant="secondary"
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
        </>
      )}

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
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs + 2,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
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
  multiline: {
    minHeight: 120,
    paddingTop: spacing.md,
    textAlignVertical: 'top',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  editActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
