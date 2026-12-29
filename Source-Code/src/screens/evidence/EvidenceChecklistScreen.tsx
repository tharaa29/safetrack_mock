import React, { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StatusBadge } from '../../components/StatusBadge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { useTheme } from '../../context/ThemeContext';
import {
  buildChecklistShareSummary,
  computeChecklistProgress,
  EVIDENCE_CHECKLIST_SECTIONS,
} from '../../data/evidenceChecklistData';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList, 'EvidenceChecklist'>;
type FilterMode = 'all' | 'remaining' | 'completed';

const STORAGE_KEY = '@safetrace/standalone_evidence_checklist_v1';

export function EvidenceChecklistScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();

  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [filter, setFilter] = useState<FilterMode>('all');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setCheckedIds(parsed.filter((item): item is string => typeof item === 'string'));
        }
      })
      .catch(() => undefined);
  }, []);

  const persist = (next: string[]) => {
    setCheckedIds(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
  };

  const toggleItem = (id: string) => {
    const next = checkedIds.includes(id)
      ? checkedIds.filter((item) => item !== id)
      : [...checkedIds, id];
    persist(next);
  };

  const checkAll = () => {
    const allIds = EVIDENCE_CHECKLIST_SECTIONS.flatMap((sec) => sec.items.map((i) => i.id));
    persist(allIds);
  };

  const resetAll = () => {
    persist([]);
  };

  const progress = useMemo(
    () => computeChecklistProgress(EVIDENCE_CHECKLIST_SECTIONS, checkedIds),
    [checkedIds]
  );

  const handleShare = async () => {
    try {
      await Share.share({
        title: 'SafeTrace Evidence Checklist',
        message: buildChecklistShareSummary(EVIDENCE_CHECKLIST_SECTIONS, checkedIds),
      });
    } catch {
      // Ignore cancel
    }
  };

  const getTonePalette = (tone: 'primary' | 'info' | 'warning' | 'danger' | 'safe') =>
    ({
      primary: { bg: colors.primarySoft, fg: colors.primary },
      info: { bg: colors.infoSoft, fg: colors.info },
      warning: { bg: colors.warningSoft, fg: colors.warning },
      danger: { bg: colors.dangerSoft, fg: colors.danger },
      safe: { bg: colors.safeSoft, fg: colors.safe },
    })[tone];

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Evidence Checklist"
        subtitle="Screenshots, URLs, timestamps & backups"
        leftAction={{
          icon: 'arrow-back',
          label: 'Back',
          onPress: () => navigation.goBack(),
        }}
        rightAction={{
          icon: 'share-social-outline',
          label: 'Share checklist summary',
          onPress: handleShare,
        }}
      />

      {/* Overall Progress Hero */}
      <SurfaceCard
        tone={progress.percent === 100 ? 'safe' : 'primary'}
        elevated={false}
        padding="lg"
      >
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, gap: 4 }}>
            <StatusBadge
              label={progress.percent === 100 ? 'ALL EVIDENCE CHECKED' : 'OFFLINE CHECKLIST'}
              tone={progress.percent === 100 ? 'safe' : 'primary'}
              dot
            />
            <Text style={[typography.title, { color: colors.text }]}>
              {progress.completedCount} of {progress.totalCount} Ready
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              Progress saves automatically on your device as you check items off.
            </Text>
          </View>
          <View
            style={[
              styles.percentCircle,
              {
                backgroundColor: colors.surface,
                borderColor: progress.percent === 100 ? colors.safe : colors.primary,
              },
            ]}
          >
            <Text
              style={[
                typography.heading,
                typography.tabular,
                { color: progress.percent === 100 ? colors.safe : colors.primary },
              ]}
            >
              {progress.percent}%
            </Text>
          </View>
        </View>

        <View style={[styles.progressTrack, { backgroundColor: colors.surface }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${progress.completedCount > 0 ? Math.max(progress.percent, 6) : 0}%`,
                backgroundColor: progress.percent === 100 ? colors.safe : colors.primary,
              },
            ]}
          />
        </View>

        <View style={styles.quickBtnRow}>
          <Pressable
            onPress={checkAll}
            style={[styles.miniBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Ionicons name="checkmark-done" size={14} color={colors.primary} />
            <Text style={[typography.caption, { color: colors.primary, fontWeight: '700' }]}>
              Check All
            </Text>
          </Pressable>
          <Pressable
            onPress={resetAll}
            style={[styles.miniBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Ionicons name="refresh" size={14} color={colors.textMuted} />
            <Text style={[typography.caption, { color: colors.textSecondary, fontWeight: '600' }]}>
              Reset
            </Text>
          </Pressable>
        </View>
      </SurfaceCard>

      {/* Filter Tabs */}
      <View
        style={[
          styles.filterBar,
          { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
        ]}
      >
        {(
          [
            { key: 'all', label: 'All Items' },
            { key: 'remaining', label: 'Remaining' },
            { key: 'completed', label: 'Completed' },
          ] as Array<{ key: FilterMode; label: string }>
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setFilter(tab.key)}
              style={[styles.filterBtn, active && { backgroundColor: colors.surface }]}
            >
              <Text
                style={[
                  typography.caption,
                  {
                    color: active ? colors.primary : colors.textMuted,
                    fontWeight: active ? '700' : '600',
                  },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* 5 Checklist Sections */}
      {EVIDENCE_CHECKLIST_SECTIONS.map((section) => {
        const palette = getTonePalette(section.tone);
        const stat = progress.sectionStats.find((s) => s.id === section.id);
        const visibleItems = section.items.filter((item) => {
          const done = checkedIds.includes(item.id);
          if (filter === 'remaining') return !done;
          if (filter === 'completed') return done;
          return true;
        });

        if (visibleItems.length === 0) return null;

        return (
          <SurfaceCard key={section.id} padding="lg">
            <View style={styles.sectionHeader}>
              <View style={[styles.secIcon, { backgroundColor: palette.bg }]}>
                <Ionicons name={section.icon} size={20} color={palette.fg} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[typography.subheading, { color: colors.text }]}>
                  {section.title}
                </Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  {section.subtitle}
                </Text>
              </View>
              <StatusBadge
                label={`${stat?.done ?? 0}/${stat?.total ?? section.items.length}`}
                tone={stat?.isComplete ? 'safe' : section.tone}
              />
            </View>

            <View style={styles.itemsStack}>
              {visibleItems.map((item, idx) => {
                const checked = checkedIds.includes(item.id);
                return (
                  <Pressable
                    key={item.id}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked }}
                    onPress={() => toggleItem(item.id)}
                    style={({ pressed }) => [
                      styles.itemRow,
                      idx > 0 && {
                        borderTopWidth: StyleSheet.hairlineWidth,
                        borderTopColor: colors.border,
                        paddingTop: spacing.md,
                      },
                      { opacity: pressed ? 0.72 : 1 },
                    ]}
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
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text
                        style={[
                          typography.bodyStrong,
                          {
                            color: checked ? colors.textSecondary : colors.text,
                            textDecorationLine: checked ? 'line-through' : 'none',
                          },
                        ]}
                      >
                        {item.label}
                      </Text>
                      <Text style={[typography.caption, { color: colors.textMuted }]}>
                        {item.detail}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </SurfaceCard>
        );
      })}

      {/* Actions */}
      <View style={styles.footer}>
        <PrimaryButton
          label="Open Guided Record Builder"
          icon="document-text-outline"
          fullWidth
          onPress={() => navigation.navigate('RecordBuilder')}
        />
        <PrimaryButton
          label="Share Checklist Summary"
          variant="secondary"
          icon="share-social-outline"
          fullWidth
          onPress={handleShare}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  percentCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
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
  quickBtnRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  miniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  filterBar: {
    flexDirection: 'row',
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  filterBtn: {
    flex: 1,
    paddingVertical: spacing.sm + 1,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  secIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemsStack: {
    gap: spacing.md,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  checkBox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  footer: {
    gap: spacing.sm,
  },
});
