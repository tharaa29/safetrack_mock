import React, { useMemo, useState } from 'react';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform, Pressable, Share, StyleSheet, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { AppHeader } from '../../components/AppHeader';
import { EmptyState } from '../../components/EmptyState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SectionHeader } from '../../components/SectionHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';
import {
  buildStructuredHtmlReport,
  buildStructuredTextReport,
} from '../../utils/reportExport';

type Nav = NativeStackNavigationProp<RootStackParamList, 'ExportReport'>;
type Route = RouteProp<RootStackParamList, 'ExportReport'>;
type ExportFormat = 'pdf' | 'text';

export function ExportReportScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { colors } = useTheme();
  const { snapshot } = useSafeTrace();

  const initialSelected = route.params?.incidentId
    ? [route.params.incidentId]
    : snapshot.incidents.map((inc) => inc.id);

  const [selectedIds, setSelectedIds] = useState<string[]>(initialSelected);
  const [format, setFormat] = useState<ExportFormat>('pdf');
  const [includeNotes, setIncludeNotes] = useState(true);
  const [includeContactDetails, setIncludeContactDetails] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedIncidents = useMemo(
    () => snapshot.incidents.filter((inc) => selectedIds.includes(inc.id)),
    [snapshot.incidents, selectedIds]
  );

  const textPreview = useMemo(
    () =>
      buildStructuredTextReport({
        incidents: selectedIncidents,
        profile: snapshot.profile,
        includeNotes,
        includeContactDetails,
      }),
    [selectedIncidents, snapshot.profile, includeNotes, includeContactDetails]
  );

  const toggleIncident = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectAll = () => setSelectedIds(snapshot.incidents.map((inc) => inc.id));
  const selectNone = () => setSelectedIds([]);

  const handleExport = async () => {
    if (selectedIncidents.length === 0) {
      setErrorMessage('Select at least one incident record to export.');
      return;
    }

    setBusy(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      if (format === 'text') {
        await Share.share({
          title: 'SafeTrace Harassment Incident Report',
          message: textPreview,
        });
        setStatusMessage('Text report opened for sharing / saving.');
      } else {
        const html = buildStructuredHtmlReport({
          incidents: selectedIncidents,
          profile: snapshot.profile,
          includeNotes,
          includeContactDetails,
        });

        if (Platform.OS === 'web') {
          await Print.printAsync({ html });
          setStatusMessage('Print / Save as PDF dialog opened.');
        } else {
          const { uri } = await Print.printToFileAsync({ html });
          const canShare = await Sharing.isAvailableAsync();
          if (canShare) {
            await Sharing.shareAsync(uri, {
              mimeType: 'application/pdf',
              dialogTitle: 'Export SafeTrace PDF Report',
              UTI: 'com.adobe.pdf',
            });
            setStatusMessage('PDF report generated and ready to share.');
          } else {
            await Print.printAsync({ uri });
            setStatusMessage('PDF report generated successfully.');
          }
        }
      }
    } catch {
      setErrorMessage('Could not finish export right now. Please try Text format or retry.');
    } finally {
      setBusy(false);
    }
  };

  if (snapshot.incidents.length === 0) {
    return (
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
        <AppHeader
          title="Export Report"
          subtitle="Generate PDF or text reports"
          leftAction={{
            icon: 'arrow-back',
            label: 'Back',
            onPress: () => navigation.goBack(),
          }}
        />
        <EmptyState
          icon="document-text-outline"
          title="No Saved Records Yet"
          description="Create at least one incident record before generating a PDF or text report."
          actionLabel="Open Guided Record Builder"
          onActionPress={() => navigation.navigate('RecordBuilder')}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Export Report"
        subtitle="Generate structured PDF or text files"
        leftAction={{
          icon: 'arrow-back',
          label: 'Back',
          onPress: () => navigation.goBack(),
        }}
      />

      {/* Format Selector */}
      <SurfaceCard padding="lg">
        <Text style={[typography.micro, { color: colors.primary }]}>1. CHOOSE FORMAT</Text>
        <View style={styles.formatRow}>
          <Pressable
            onPress={() => setFormat('pdf')}
            style={[
              styles.formatCard,
              {
                backgroundColor: format === 'pdf' ? colors.primarySoft : colors.surfaceMuted,
                borderColor: format === 'pdf' ? colors.primary : colors.border,
              },
            ]}
          >
            <Ionicons
              name="document-attach-outline"
              size={24}
              color={format === 'pdf' ? colors.primary : colors.textMuted}
            />
            <Text style={[typography.bodyStrong, { color: colors.text }]}>PDF Report</Text>
            <Text style={[typography.micro, { color: colors.textMuted }]}>FORMATTED FILE</Text>
          </Pressable>

          <Pressable
            onPress={() => setFormat('text')}
            style={[
              styles.formatCard,
              {
                backgroundColor: format === 'text' ? colors.primarySoft : colors.surfaceMuted,
                borderColor: format === 'text' ? colors.primary : colors.border,
              },
            ]}
          >
            <Ionicons
              name="reader-outline"
              size={24}
              color={format === 'text' ? colors.primary : colors.textMuted}
            />
            <Text style={[typography.bodyStrong, { color: colors.text }]}>Text Report</Text>
            <Text style={[typography.micro, { color: colors.textMuted }]}>PLAIN COPY / SHARE</Text>
          </Pressable>
        </View>
      </SurfaceCard>

      {/* Record Selection */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title={`2. Records Included (${selectedIncidents.length}/${snapshot.incidents.length})`}
          actionLabel={selectedIncidents.length === snapshot.incidents.length ? 'Clear' : 'Select All'}
          onActionPress={selectedIncidents.length === snapshot.incidents.length ? selectNone : selectAll}
        />
        <SurfaceCard padding="md">
          {snapshot.incidents.map((inc, idx) => {
            const picked = selectedIds.includes(inc.id);
            return (
              <Pressable
                key={inc.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: picked }}
                onPress={() => toggleIncident(inc.id)}
                style={[
                  styles.selectRow,
                  idx > 0 && {
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: colors.border,
                    paddingTop: spacing.md,
                  },
                ]}
              >
                <View
                  style={[
                    styles.checkBox,
                    {
                      backgroundColor: picked ? colors.primary : colors.surfaceMuted,
                      borderColor: picked ? colors.primary : colors.borderStrong,
                    },
                  ]}
                >
                  {picked ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[typography.bodyStrong, { color: colors.text }]} numberOfLines={1}>
                    {inc.title}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textMuted }]} numberOfLines={1}>
                    {inc.locationLabel}
                  </Text>
                </View>
                <StatusBadge
                  label={inc.severity.toUpperCase()}
                  tone={
                    inc.severity === 'critical' || inc.severity === 'high'
                      ? 'danger'
                      : inc.severity === 'medium'
                        ? 'warning'
                        : 'safe'
                  }
                />
              </Pressable>
            );
          })}
        </SurfaceCard>
      </View>

      {/* Export Privacy Options */}
      <SurfaceCard padding="lg">
        <Text style={[typography.micro, { color: colors.safe }]}>3. PRIVACY OPTIONS</Text>
        <View style={styles.toggleRow}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>Include Follow-Up Notes</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Attach timestamped notes & edits inside the report
            </Text>
          </View>
          <Switch value={includeNotes} onValueChange={setIncludeNotes} />
        </View>
        <View style={[styles.toggleRow, styles.divider, { borderTopColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>Include Contact Details</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Add your phone number and email to the header
            </Text>
          </View>
          <Switch value={includeContactDetails} onValueChange={setIncludeContactDetails} />
        </View>
      </SurfaceCard>

      {/* Live Text Preview */}
      {selectedIncidents.length > 0 ? (
        <View style={styles.sectionBlock}>
          <SectionHeader title="Live Preview" />
          <SurfaceCard tone="muted" elevated={false} padding="md">
            <Text style={[styles.previewText, { color: colors.textSecondary }]} numberOfLines={14}>
              {textPreview}
            </Text>
          </SurfaceCard>
        </View>
      ) : null}

      {statusMessage ? (
        <SurfaceCard tone="safe" elevated={false} padding="sm">
          <Text style={[typography.caption, { color: colors.safe, fontWeight: '700', textAlign: 'center' }]}>
            {statusMessage}
          </Text>
        </SurfaceCard>
      ) : null}

      {errorMessage ? (
        <SurfaceCard tone="danger" elevated={false} padding="sm">
          <Text style={[typography.caption, { color: colors.danger, textAlign: 'center' }]}>
            {errorMessage}
          </Text>
        </SurfaceCard>
      ) : null}

      <PrimaryButton
        label={
          busy
            ? 'Generating Report…'
            : format === 'pdf'
              ? `Generate & Export PDF (${selectedIncidents.length})`
              : `Share Text Report (${selectedIncidents.length})`
        }
        icon={format === 'pdf' ? 'document-attach-outline' : 'share-social-outline'}
        disabled={busy || selectedIncidents.length === 0}
        fullWidth
        onPress={handleExport}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionBlock: {
    gap: spacing.md,
  },
  formatRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  formatCard: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    padding: spacing.lg,
    alignItems: 'center',
    gap: 4,
  },
  selectRow: {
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
  previewText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 11.5,
    lineHeight: 17,
  },
});
