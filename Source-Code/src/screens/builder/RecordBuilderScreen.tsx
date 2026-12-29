import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StatusBadge } from '../../components/StatusBadge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';
import type { IncidentCategory, IncidentSeverity } from '../../types/safetrace';
import {
  ACTION_OPTIONS,
  calculateRecordCompleteness,
  EVIDENCE_CHECK_OPTIONS,
  formatRecordDescription,
  PLATFORM_OPTIONS,
} from '../../utils/recordBuilder';
import type { RecordBuilderDraft } from '../../utils/recordBuilder';
import { INCIDENT_CATEGORY_LABELS } from '../../utils/safety';

type Nav = NativeStackNavigationProp<RootStackParamList, 'RecordBuilder'>;

const CATEGORIES: IncidentCategory[] = [
  'harassment',
  'unsafe_area',
  'suspicious_activity',
  'accident',
  'medical',
  'other',
];

const SEVERITIES: IncidentSeverity[] = ['low', 'medium', 'high', 'critical'];

function getDefaultDate(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function getDefaultTime(): string {
  const d = new Date();
  const hrs = d.getHours();
  const mins = String(d.getMinutes()).padStart(2, '0');
  const suffix = hrs >= 12 ? 'PM' : 'AM';
  const h12 = hrs % 12 === 0 ? 12 : hrs % 12;
  return `${h12}:${mins} ${suffix}`;
}

export function RecordBuilderScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { latestPoint, createIncident } = useSafeTrace();

  const [draft, setDraft] = useState<RecordBuilderDraft>({
    title: '',
    category: 'harassment',
    severity: 'medium',
    platform: 'Instagram',
    senderHandle: '',
    directUrl: '',
    incidentDate: getDefaultDate(),
    incidentTime: getDefaultTime(),
    witnesses: '',
    description: '',
    actionsTaken: ['No Action Yet'],
    ticketId: '',
    evidenceChecks: [],
    evidenceNotes: '',
    isPrivate: true,
    notifyPrimaryContacts: false,
  });

  const [error, setError] = useState('');

  const completeness = useMemo(() => calculateRecordCompleteness(draft), [draft]);

  const updateField = <K extends keyof RecordBuilderDraft>(
    key: K,
    value: RecordBuilderDraft[K]
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const toggleAction = (action: string) => {
    setDraft((prev) => {
      if (action === 'No Action Yet') {
        return { ...prev, actionsTaken: ['No Action Yet'] };
      }
      const withoutNone = prev.actionsTaken.filter((item) => item !== 'No Action Yet');
      const next = withoutNone.includes(action)
        ? withoutNone.filter((item) => item !== action)
        : [...withoutNone, action];
      return { ...prev, actionsTaken: next };
    });
  };

  const toggleEvidence = (id: string) => {
    setDraft((prev) => {
      const next = prev.evidenceChecks.includes(id)
        ? prev.evidenceChecks.filter((item) => item !== id)
        : [...prev.evidenceChecks, id];
      return { ...prev, evidenceChecks: next };
    });
  };

  const handleSave = () => {
    if (!draft.title.trim()) {
      setError('Please add an incident headline so you can find this record later.');
      return;
    }
    if (!draft.description.trim()) {
      setError('Please add a brief factual description of what happened.');
      return;
    }
    setError('');
    const formattedDescription = formatRecordDescription(draft);
    const createdId = createIncident({
      title: draft.title.trim(),
      category: draft.category,
      severity: draft.severity,
      description: formattedDescription,
      locationLabel: `${draft.platform} (Online)`,
      latitude: latestPoint.latitude,
      longitude: latestPoint.longitude,
      isPrivate: draft.isPrivate,
      notifyPrimaryContacts: draft.notifyPrimaryContacts,
    });
    navigation.replace('IncidentDetail', { incidentId: createdId });
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Guided Record Builder"
        subtitle="Create a clear, structured incident log"
        leftAction={{
          icon: 'close',
          label: 'Close builder',
          onPress: () => navigation.goBack(),
        }}
      />

      {/* Live Completeness Card */}
      <SurfaceCard
        tone={completeness.percent === 100 ? 'safe' : 'primary'}
        elevated={false}
        padding="md"
      >
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, gap: 2 }}>
            <StatusBadge
              label={completeness.percent === 100 ? 'RECORD READY' : 'LIVE COMPLETENESS'}
              tone={completeness.percent === 100 ? 'safe' : 'primary'}
              dot
            />
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              {completeness.missingHints.length === 0
                ? 'All key evidence & platform fields completed!'
                : `Tip: ${completeness.missingHints[0]}`}
            </Text>
          </View>
          <Text
            style={[
              typography.title,
              typography.tabular,
              { color: completeness.percent === 100 ? colors.safe : colors.primary },
            ]}
          >
            {completeness.percent}%
          </Text>
        </View>
        <View style={[styles.progressTrack, { backgroundColor: colors.surface }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.max(completeness.percent, 5)}%`,
                backgroundColor:
                  completeness.percent === 100 ? colors.safe : colors.primary,
              },
            ]}
          />
        </View>
      </SurfaceCard>

      {/* Section 1: Incident Details */}
      <SurfaceCard padding="lg">
        <Text style={[typography.micro, { color: colors.primary }]}>1. INCIDENT DETAILS</Text>
        <TextInput
          value={draft.title}
          onChangeText={(text) => updateField('title', text)}
          placeholder="Incident headline (e.g., Repeated DMs on Instagram) *"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />

        <Text style={[typography.caption, { color: colors.textSecondary }]}>Category</Text>
        <View style={styles.chipWrap}>
          {CATEGORIES.map((cat) => {
            const active = draft.category === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => updateField('category', cat)}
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
            const active = draft.severity === sev;
            const bg =
              sev === 'critical' || sev === 'high'
                ? colors.danger
                : sev === 'medium'
                  ? colors.warning
                  : colors.safe;
            return (
              <Pressable
                key={sev}
                onPress={() => updateField('severity', sev)}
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
      </SurfaceCard>

      {/* Section 2: Platform Information */}
      <SurfaceCard padding="lg">
        <Text style={[typography.micro, { color: colors.info }]}>2. PLATFORM INFORMATION</Text>
        <View style={styles.chipWrap}>
          {PLATFORM_OPTIONS.map((platform) => {
            const active = draft.platform === platform;
            return (
              <Pressable
                key={platform}
                onPress={() => updateField('platform', platform)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.info : colors.surfaceMuted,
                    borderColor: active ? colors.info : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    typography.caption,
                    { color: active ? '#FFFFFF' : colors.text },
                  ]}
                >
                  {platform}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <TextInput
          value={draft.senderHandle}
          onChangeText={(text) => updateField('senderHandle', text)}
          placeholder="Sender @handle, phone number, email, or User ID"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          style={[
            styles.input,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />

        <TextInput
          value={draft.directUrl}
          onChangeText={(text) => updateField('directUrl', text)}
          placeholder="Direct profile / post / thread URL"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          keyboardType="url"
          style={[
            styles.input,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />
      </SurfaceCard>

      {/* Section 3: Dates & Context */}
      <SurfaceCard padding="lg">
        <Text style={[typography.micro, { color: colors.warning }]}>3. DATES & CONTEXT</Text>
        <View style={styles.twoCol}>
          <TextInput
            value={draft.incidentDate}
            onChangeText={(text) => updateField('incidentDate', text)}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              styles.flex,
              { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
            ]}
          />
          <TextInput
            value={draft.incidentTime}
            onChangeText={(text) => updateField('incidentTime', text)}
            placeholder="e.g., 9:30 PM"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              styles.flex,
              { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
            ]}
          />
        </View>

        <TextInput
          value={draft.witnesses}
          onChangeText={(text) => updateField('witnesses', text)}
          placeholder="Witnesses or affected contacts (optional)"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />

        <Text style={[typography.caption, { color: colors.textSecondary }]}>Actions Taken</Text>
        <View style={styles.chipWrap}>
          {ACTION_OPTIONS.map((action) => {
            const active = draft.actionsTaken.includes(action);
            return (
              <Pressable
                key={action}
                onPress={() => toggleAction(action)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primarySoft : colors.surfaceMuted,
                    borderColor: active ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    typography.caption,
                    { color: active ? colors.primary : colors.textSecondary },
                  ]}
                >
                  {action}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <TextInput
          value={draft.ticketId}
          onChangeText={(text) => updateField('ticketId', text)}
          placeholder="Platform report ticket / reference ID (optional)"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />
      </SurfaceCard>

      {/* Section 4: Factual Description */}
      <SurfaceCard padding="lg">
        <Text style={[typography.micro, { color: colors.primary }]}>4. DESCRIPTION</Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          Write calmly and objectively: what happened, how often, and any boundaries previously set.
        </Text>
        <TextInput
          value={draft.description}
          onChangeText={(text) => updateField('description', text)}
          placeholder="Describe what happened clearly and chronologically *"
          placeholderTextColor={colors.textMuted}
          multiline
          style={[
            styles.input,
            styles.multiline,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />
      </SurfaceCard>

      {/* Section 5: Evidence Details */}
      <SurfaceCard padding="lg">
        <Text style={[typography.micro, { color: colors.safe }]}>5. EVIDENCE DETAILS</Text>
        <View style={styles.evidenceList}>
          {EVIDENCE_CHECK_OPTIONS.map((opt) => {
            const checked = draft.evidenceChecks.includes(opt.id);
            return (
              <Pressable
                key={opt.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked }}
                onPress={() => toggleEvidence(opt.id)}
                style={styles.checkRow}
              >
                <View
                  style={[
                    styles.checkBox,
                    {
                      backgroundColor: checked ? colors.safe : colors.surfaceMuted,
                      borderColor: checked ? colors.safe : colors.borderStrong,
                    },
                  ]}
                >
                  {checked ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
                </View>
                <Text style={[typography.body, { color: colors.text, flex: 1 }]}>
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <TextInput
          value={draft.evidenceNotes}
          onChangeText={(text) => updateField('evidenceNotes', text)}
          placeholder="Where backups are stored or filenames (optional)"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />

        <View style={[styles.toggleRow, styles.divider, { borderTopColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>Private Vault Entry</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Keep this record marked private on your device
            </Text>
          </View>
          <Switch
            value={draft.isPrivate}
            onValueChange={(value) => updateField('isPrivate', value)}
          />
        </View>

        <View style={[styles.toggleRow, styles.divider, { borderTopColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>Notify Primary Circle</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Queue an alert record for primary SOS contacts
            </Text>
          </View>
          <Switch
            value={draft.notifyPrimaryContacts}
            onValueChange={(value) => updateField('notifyPrimaryContacts', value)}
          />
        </View>
      </SurfaceCard>

      {error ? (
        <SurfaceCard tone="danger" elevated={false} padding="sm">
          <Text style={[typography.caption, { color: colors.danger }]}>{error}</Text>
        </SurfaceCard>
      ) : null}

      <PrimaryButton
        label="Save Guided Incident Record"
        icon="save-outline"
        fullWidth
        onPress={handleSave}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: 8,
    borderRadius: radius.pill,
  },
  input: {
    minHeight: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 14,
  },
  multiline: {
    minHeight: 112,
    paddingTop: spacing.md,
    textAlignVertical: 'top',
  },
  twoCol: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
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
  evidenceList: {
    gap: spacing.sm,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  checkBox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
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
