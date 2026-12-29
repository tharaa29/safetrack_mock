import React, { useMemo, useState } from 'react';
import {
  Linking,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SectionHeader } from '../../components/SectionHeader';
import { SOSButton } from '../../components/SOSButton';
import { StatusBadge } from '../../components/StatusBadge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import { SAFETRACE_CATEGORIES } from '../../data/categories';
import { FEATURED_TOPICS } from '../../data/featuredTopics';
import type { FeaturedTopic } from '../../data/featuredTopics';
import type { MainTabParamList, RootStackParamList } from '../../navigation/types';
import { cardShadow, radius, spacing, typography } from '../../theme';
import {
  buildRecentActivities,
  computeSafetyProgress,
  getTimeGreeting,
} from '../../utils/dashboard';
import {
  formatCoordinates,
  formatCountdownLabel,
  formatRelativeTime,
  getInitials,
  sanitizePhoneForDial,
} from '../../utils/format';
import { buildSosBroadcastMessage } from '../../utils/safety';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'DiscoverTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { colors, isDark } = useTheme();
  const {
    snapshot,
    safetyState,
    activeTrip,
    latestPoint,
    startSos,
    recordCheckpoint,
    checkInTrip,
    triggerQuickExit,
  } = useSafeTrace();

  const [selectedTopic, setSelectedTopic] = useState<FeaturedTopic | null>(null);
  const [checkInToast, setCheckInToast] = useState(false);

  const greeting = getTimeGreeting();
  const displayName = snapshot.profile.emergencyAlias || snapshot.profile.fullName;

  const progress = useMemo(() => computeSafetyProgress(snapshot), [snapshot]);
  const activities = useMemo(() => buildRecentActivities(snapshot, 5), [snapshot]);

  const statusMeta = {
    safe: {
      title: `${greeting}, ${displayName}`,
      subtitle:
        'Your offline safety vault is ready. Document events calmly or check in with your circle anytime.',
      badge: 'ALL CLEAR',
      tone: 'safe' as const,
      cardTone: 'safe' as const,
      accent: colors.safe,
    },
    trip_active: {
      title: 'SafeTrip In Progress',
      subtitle: activeTrip
        ? `Heading to ${activeTrip.destination} · ${formatCountdownLabel(activeTrip.etaAt)}`
        : 'Live breadcrumb tracing active.',
      badge: 'TRIP ACTIVE',
      tone: 'primary' as const,
      cardTone: 'primary' as const,
      accent: colors.primary,
    },
    overdue: {
      title: 'Check-In Overdue',
      subtitle: 'Your trip ETA has passed. Check in safely or extend your timer.',
      badge: 'ACTION NEEDED',
      tone: 'warning' as const,
      cardTone: 'warning' as const,
      accent: colors.warning,
    },
    sos_active: {
      title: 'SOS Beacon Active',
      subtitle: 'Emergency alerts are active. Tap below to manage your live beacon.',
      badge: 'EMERGENCY',
      tone: 'danger' as const,
      cardTone: 'danger' as const,
      accent: colors.danger,
    },
  }[safetyState];

  const handleQuickCheckIn = () => {
    if (activeTrip) {
      checkInTrip(activeTrip.id);
    } else {
      recordCheckpoint('Quick Safety Check-In');
    }
    setCheckInToast(true);
    setTimeout(() => setCheckInToast(false), 2400);
  };

  const handleTriggerSos = () => {
    if (!snapshot.activeSos) {
      startSos('home');
    }
    navigation.navigate('SOSActive', { source: 'home' });
  };

  const handleShareLocation = async () => {
    const message = buildSosBroadcastMessage(
      snapshot.profile.fullName,
      latestPoint.label,
      latestPoint.latitude,
      latestPoint.longitude
    );
    try {
      await Share.share({
        title: 'SafeTrace Live Location',
        message: message.replace('EMERGENCY SOS', 'Safety Check-In'),
      });
    } catch {
      // Ignore cancel
    }
  };

  const handleCallContact = (phone: string) => {
    Linking.openURL(`tel:${sanitizePhoneForDial(phone)}`).catch(() => undefined);
  };

  const handleTopicAction = (target: FeaturedTopic['actionTarget']) => {
    setSelectedTopic(null);
    if (target === 'ReportIncident') {
      navigation.navigate('ReportIncident', { presetLocation: latestPoint.label });
    } else if (target === 'Settings') {
      navigation.navigate('Settings');
    } else if (target === 'CircleTab') {
      navigation.navigate('Circle');
    } else {
      navigation.navigate('ActivityTab');
    }
  };

  const getTonePalette = (tone: 'primary' | 'info' | 'safe' | 'warning' | 'danger') =>
    ({
      primary: { bg: colors.primarySoft, fg: colors.primary },
      info: { bg: colors.infoSoft, fg: colors.info },
      safe: { bg: colors.safeSoft, fg: colors.safe },
      warning: { bg: colors.warningSoft, fg: colors.warning },
      danger: { bg: colors.dangerSoft, fg: colors.danger },
    })[tone];

  const quickActions = [
    {
      label: 'Log Incident',
      sub: 'Guided builder',
      icon: 'document-text' as const,
      bg: colors.warningSoft,
      fg: colors.warning,
      onPress: () => navigation.navigate('RecordBuilder'),
    },
    {
      label: "I'm Safe",
      sub: 'Drop check-in pin',
      icon: 'checkmark-circle' as const,
      bg: colors.safeSoft,
      fg: colors.safe,
      onPress: handleQuickCheckIn,
    },
    {
      label: 'Start Trip',
      sub: 'ETA & check-ins',
      icon: 'walk' as const,
      bg: colors.primarySoft,
      fg: colors.primary,
      onPress: () => navigation.navigate('StartTrip'),
    },
    {
      label: 'Share Pin',
      sub: 'Send coordinates',
      icon: 'share-social' as const,
      bg: colors.infoSoft,
      fg: colors.info,
      onPress: handleShareLocation,
    },
  ];

  const topContacts = snapshot.contacts.slice(0, 3);

  return (
    <ScreenContainer>
      <AppHeader
        title="SafeTrace"
        subtitle="Personal Safety & Documentation"
        rightAction={{
          icon: 'person-circle-outline',
          label: 'Open profile and settings',
          onPress: () => navigation.navigate('Settings'),
        }}
      />

      {/* Global Search Trigger */}
      <Pressable
        accessibilityRole="search"
        accessibilityLabel="Search harassment topics, guides, examples, and resources"
        onPress={() => navigation.navigate('Search')}
        style={({ pressed }) => [
          styles.searchTrigger,
          !isDark && cardShadow(colors.shadow, 'soft'),
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <Ionicons name="search" size={18} color={colors.primary} />
        <Text style={[typography.body, { color: colors.textMuted, flex: 1 }]} numberOfLines={1}>
          Search topics, guides, examples & resources…
        </Text>
        <Ionicons name="arrow-forward-circle-outline" size={18} color={colors.textMuted} />
      </Pressable>

      {/* Discreet Quick Exit Row */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Quick exit to neutral notes screen"
        onPress={triggerQuickExit}
        style={({ pressed }) => [
          styles.quickExitPill,
          {
            backgroundColor: colors.surfaceMuted,
            borderColor: colors.border,
            opacity: pressed ? 0.7 : 1,
          },
        ]}
      >
        <Ionicons name="eye-off-outline" size={15} color={colors.textSecondary} />
        <Text style={[typography.caption, { color: colors.textSecondary, fontWeight: '600' }]}>
          Quick Exit — Hide screen instantly
        </Text>
      </Pressable>

      {/* Welcome & Status Banner */}
      <SurfaceCard tone={statusMeta.cardTone} elevated={false} padding="lg">
        <View style={styles.bannerTop}>
          <StatusBadge label={statusMeta.badge} tone={statusMeta.tone} dot />
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            {checkInToast ? 'Check-in saved ✓' : formatRelativeTime(latestPoint.timestamp)}
          </Text>
        </View>
        <View style={styles.statusCopy}>
          <Text style={[typography.title, { color: colors.text }]}>{statusMeta.title}</Text>
          <Text style={[typography.body, { color: colors.textSecondary }]}>
            {statusMeta.subtitle}
          </Text>
        </View>
        <View
          style={[
            styles.locationPill,
            { backgroundColor: colors.surface, borderColor: `${statusMeta.accent}2B` },
          ]}
        >
          <Ionicons name="location" size={14} color={statusMeta.accent} />
          <Text
            style={[typography.caption, typography.tabular, { color: colors.text, flex: 1 }]}
            numberOfLines={1}
          >
            {latestPoint.label} · {formatCoordinates(latestPoint.latitude, latestPoint.longitude)}
          </Text>
        </View>
      </SurfaceCard>

      {/* Progress Tracker Card */}
      <SurfaceCard padding="lg" onPress={() => navigation.navigate('ProgressTab')}>
        <View style={styles.bannerTop}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[typography.heading, { color: colors.text }]}>Safety Progress</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              {progress.nextStepLabel}
            </Text>
          </View>
          <View style={[styles.percentBadge, { backgroundColor: colors.primarySoft }]}>
            <Text style={[typography.subheading, typography.tabular, { color: colors.primary }]}>
              {progress.percent}%
            </Text>
          </View>
        </View>

        <View style={[styles.progressTrack, { backgroundColor: colors.surfaceMuted }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.max(progress.percent, 4)}%`,
                backgroundColor: progress.percent === 100 ? colors.safe : colors.primary,
              },
            ]}
          />
        </View>

        <View style={styles.progressStats}>
          <View style={[styles.statPill, { backgroundColor: colors.surfaceMuted }]}>
            <Text style={[typography.subheading, typography.tabular, { color: colors.text }]}>
              {progress.completedCount}/{progress.totalCount}
            </Text>
            <Text style={[typography.micro, { color: colors.textMuted }]}>MILESTONES</Text>
          </View>
          <View style={[styles.statPill, { backgroundColor: colors.surfaceMuted }]}>
            <Text style={[typography.subheading, typography.tabular, { color: colors.text }]}>
              {progress.sosReadyContactsCount}
            </Text>
            <Text style={[typography.micro, { color: colors.textMuted }]}>CIRCLE</Text>
          </View>
          <View style={[styles.statPill, { backgroundColor: colors.surfaceMuted }]}>
            <Text style={[typography.subheading, typography.tabular, { color: colors.text }]}>
              {progress.resolvedIncidentsCount}
            </Text>
            <Text style={[typography.micro, { color: colors.textMuted }]}>RESOLVED</Text>
          </View>
        </View>
      </SurfaceCard>

      {/* Quick Actions 2x2 Grid */}
      <View style={styles.sectionBlock}>
        <SectionHeader title="Quick Actions" />
        <View style={styles.quickGrid}>
          {quickActions.map((action) => (
            <Pressable
              key={action.label}
              onPress={action.onPress}
              style={({ pressed }) => [
                styles.quickCard,
                !isDark && cardShadow(colors.shadow, 'soft'),
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  opacity: pressed ? 0.88 : 1,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                },
              ]}
            >
              <View style={[styles.quickIcon, { backgroundColor: action.bg }]}>
                <Ionicons name={action.icon} size={20} color={action.fg} />
              </View>
              <Text style={[typography.bodyStrong, { color: colors.text }]}>{action.label}</Text>
              <Text style={[typography.caption, { color: colors.textMuted }]}>{action.sub}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Online Harassment Awareness Banner */}
      <SurfaceCard
        tone="primary"
        elevated={false}
        padding="md"
        onPress={() => navigation.navigate('Awareness')}
        style={styles.awarenessBanner}
      >
        <View style={[styles.awarenessIcon, { backgroundColor: colors.surface }]}>
          <Ionicons name="school-outline" size={22} color={colors.primary} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[typography.subheading, { color: colors.text }]}>
            Online Harassment Awareness
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Learn about harassment, cyberbullying, impersonation, doxxing & unwanted contact.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.primary} />
      </SurfaceCard>

      {/* Interactive Safety Quiz Banner */}
      <SurfaceCard
        tone="safe"
        elevated={false}
        padding="md"
        onPress={() => navigation.navigate('Quiz')}
        style={styles.awarenessBanner}
      >
        <View style={[styles.awarenessIcon, { backgroundColor: colors.surface }]}>
          <Ionicons name="help-circle-outline" size={22} color={colors.safe} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[typography.subheading, { color: colors.text }]}>
            Interactive Safety Quiz
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            12 quick questions on harassment, digital safety, evidence & awareness.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.safe} />
      </SurfaceCard>

      {/* Spot the Missing Proof Game Banner */}
      <SurfaceCard
        tone="warning"
        elevated={false}
        padding="md"
        onPress={() => navigation.navigate('MissingProofGame')}
        style={styles.awarenessBanner}
      >
        <View style={[styles.awarenessIcon, { backgroundColor: colors.surface }]}>
          <Ionicons name="search-circle-outline" size={22} color={colors.warning} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[typography.subheading, { color: colors.text }]}>
            Spot the Missing Proof
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Inspect 5 sample harassment logs and spot missing details.
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.warning} />
      </SurfaceCard>

      {/* Explore Categories Strip */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Explore Categories"
          actionLabel="All Guides"
          onActionPress={() => navigation.navigate('GuidesTab')}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesRow}
        >
          {SAFETRACE_CATEGORIES.map((category) => {
            const palette = getTonePalette(category.tone);
            return (
              <Pressable
                key={category.id}
                onPress={() => {
                  if (category.id === 'know_your_rights') {
                    navigation.navigate('Rights');
                  } else if (category.id === 'evidence_preservation') {
                    navigation.navigate('EvidenceGuide');
                  } else if (category.id === 'platform_reporting') {
                    navigation.navigate('PlatformGuides');
                  } else if (category.id === 'real_examples') {
                    navigation.navigate('RealExamples');
                  } else {
                    navigation.navigate('CategoryDetail', { categoryId: category.id });
                  }
                }}
                style={({ pressed }) => [
                  styles.categoryPill,
                  !isDark && cardShadow(colors.shadow, 'soft'),
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <View style={[styles.catPillIcon, { backgroundColor: palette.bg }]}>
                  <Ionicons name={category.icon} size={16} color={palette.fg} />
                </View>
                <View>
                  <Text style={[typography.bodyStrong, { color: colors.text }]}>
                    {category.title}
                  </Text>
                  <Text style={[typography.micro, { color: colors.textMuted }]}>
                    {category.itemIds.length} RESOURCES
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Featured Topics Carousel */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Featured Topics"
          actionLabel="All Guides"
          onActionPress={() => navigation.navigate('GuidesTab')}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.topicsRow}
        >
          {FEATURED_TOPICS.map((topic) => {
            const palette = getTonePalette(topic.tone);
            return (
              <SurfaceCard
                key={topic.id}
                padding="md"
                onPress={() => setSelectedTopic(topic)}
                style={styles.topicCard}
              >
                <View style={styles.topicTop}>
                  <View style={[styles.topicIcon, { backgroundColor: palette.bg }]}>
                    <Ionicons name={topic.icon} size={20} color={palette.fg} />
                  </View>
                  <StatusBadge label={topic.readTime.toUpperCase()} tone={topic.tone} />
                </View>
                <Text style={[typography.subheading, { color: colors.text }]} numberOfLines={2}>
                  {topic.title}
                </Text>
                <Text style={[typography.caption, { color: colors.textMuted }]} numberOfLines={2}>
                  {topic.subtitle}
                </Text>
                <View style={styles.topicFooter}>
                  <Text style={[typography.caption, { color: palette.fg, fontWeight: '700' }]}>
                    Read guide
                  </Text>
                  <Ionicons name="arrow-forward" size={14} color={palette.fg} />
                </View>
              </SurfaceCard>
            );
          })}
        </ScrollView>
      </View>

      {/* Active Trip Summary */}
      {activeTrip ? (
        <SurfaceCard>
          <SectionHeader
            title="Current SafeTrip"
            actionLabel="Details"
            onActionPress={() => navigation.navigate('TripDetail', { tripId: activeTrip.id })}
          />
          <View style={styles.tripHeader}>
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={[typography.subheading, { color: colors.text }]}>
                {activeTrip.title}
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                {activeTrip.origin} → {activeTrip.destination}
              </Text>
            </View>
            <StatusBadge
              label={formatCountdownLabel(activeTrip.etaAt)}
              tone={safetyState === 'overdue' ? 'warning' : 'primary'}
            />
          </View>
          <View style={styles.tripActions}>
            <PrimaryButton
              label="Check In Safe"
              variant="safe"
              icon="checkmark"
              onPress={handleQuickCheckIn}
              style={{ flex: 1 }}
            />
            <PrimaryButton
              label="View Trace"
              variant="secondary"
              icon="map-outline"
              onPress={() => navigation.navigate('Trace')}
              style={{ flex: 1 }}
            />
          </View>
        </SurfaceCard>
      ) : null}

      {/* Recent Activities Feed */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Recent Activities"
          actionLabel="View Activity"
          onActionPress={() => navigation.navigate('ActivityTab')}
        />
        <SurfaceCard padding="md">
          {activities.length === 0 ? (
            <Text style={[typography.body, { color: colors.textMuted, textAlign: 'center' }]}>
              No recent activity yet. Log an incident or drop a safe check-in pin to start your
              timeline.
            </Text>
          ) : (
            activities.map((item, index) => {
              const palette = getTonePalette(item.tone);
              const iconName =
                item.kind === 'incident'
                  ? 'document-text-outline'
                  : item.kind === 'trip'
                    ? 'walk-outline'
                    : 'location-outline';

              const handleOpen = () => {
                if (item.kind === 'incident' && item.targetId) {
                  navigation.navigate('IncidentDetail', { incidentId: item.targetId });
                } else if (item.kind === 'trip' && item.targetId) {
                  navigation.navigate('TripDetail', { tripId: item.targetId });
                } else {
                  navigation.navigate('Trace');
                }
              };

              return (
                <Pressable
                  key={item.id}
                  onPress={handleOpen}
                  style={({ pressed }) => [
                    styles.activityRow,
                    index > 0 && {
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: colors.border,
                      paddingTop: spacing.md,
                    },
                    { opacity: pressed ? 0.72 : 1 },
                  ]}
                >
                  <View style={[styles.activityIcon, { backgroundColor: palette.bg }]}>
                    <Ionicons name={iconName} size={18} color={palette.fg} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typography.bodyStrong, { color: colors.text }]} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text style={[typography.caption, { color: colors.textMuted }]} numberOfLines={1}>
                      {item.subtitle}
                    </Text>
                  </View>
                  <Text style={[typography.micro, { color: colors.textMuted }]}>
                    {formatRelativeTime(item.timestamp)}
                  </Text>
                </Pressable>
              );
            })
          )}
        </SurfaceCard>
      </View>

      {/* Emergency SOS Backup Card */}
      <SurfaceCard padding="xl" style={styles.sosCard}>
        <Text style={[typography.micro, { color: colors.textMuted }]}>EMERGENCY BACKUP</Text>
        <SOSButton active={safetyState === 'sos_active'} onTrigger={handleTriggerSos} />
      </SurfaceCard>

      {/* Trusted Circle Preview */}
      <View style={styles.sectionBlock}>
        <SectionHeader
          title="Trusted Circle"
          actionLabel="Manage"
          onActionPress={() => navigation.navigate('Circle')}
        />
        <SurfaceCard>
          {topContacts.map((contact, idx) => (
            <View
              key={contact.id}
              style={[
                styles.contactRow,
                idx > 0 && {
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: colors.border,
                  paddingTop: spacing.md,
                },
              ]}
            >
              <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
                <Text style={[typography.bodyStrong, { color: colors.primary }]}>
                  {getInitials(contact.name)}
                </Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[typography.bodyStrong, { color: colors.text }]}>{contact.name}</Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  {contact.relationship} · {contact.priority.toUpperCase()}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Call ${contact.name}`}
                onPress={() => handleCallContact(contact.phone)}
                style={({ pressed }) => [
                  styles.callBtn,
                  { backgroundColor: colors.safeSoft, opacity: pressed ? 0.72 : 1 },
                ]}
              >
                <Ionicons name="call" size={16} color={colors.safe} />
              </Pressable>
            </View>
          ))}
        </SurfaceCard>
      </View>

      {/* Featured Topic Detail Modal */}
      <Modal
        visible={selectedTopic !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedTopic(null)}
      >
        <Pressable
          style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}
          onPress={() => setSelectedTopic(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={[
              styles.modalCard,
              !isDark && cardShadow(colors.shadow, 'medium'),
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            {selectedTopic ? (
              <>
                <View style={styles.bannerTop}>
                  <StatusBadge label={selectedTopic.readTime.toUpperCase()} tone={selectedTopic.tone} />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Close guide"
                    onPress={() => setSelectedTopic(null)}
                    style={[styles.closeBtn, { backgroundColor: colors.surfaceMuted }]}
                  >
                    <Ionicons name="close" size={18} color={colors.text} />
                  </Pressable>
                </View>

                <Text style={[typography.title, { color: colors.text }]}>
                  {selectedTopic.title}
                </Text>
                <Text style={[typography.body, { color: colors.textSecondary }]}>
                  {selectedTopic.summary}
                </Text>

                <View style={styles.tipsList}>
                  {selectedTopic.tips.map((tip, idx) => (
                    <View key={`tip_${idx}`} style={styles.tipItem}>
                      <View style={[styles.tipDot, { backgroundColor: colors.primarySoft }]}>
                        <Ionicons name="checkmark" size={13} color={colors.primary} />
                      </View>
                      <Text style={[typography.body, { color: colors.text, flex: 1 }]}>{tip}</Text>
                    </View>
                  ))}
                </View>

                <PrimaryButton
                  label={selectedTopic.actionLabel}
                  icon="arrow-forward"
                  fullWidth
                  onPress={() => handleTopicAction(selectedTopic.actionTarget)}
                />
              </>
            ) : null}
          </Pressable>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionBlock: {
    gap: spacing.md,
  },
  searchTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    minHeight: 48,
  },
  quickExitPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    alignSelf: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    marginTop: -spacing.sm,
  },
  bannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  statusCopy: {
    gap: 4,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  percentBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  progressTrack: {
    width: '100%',
    height: 9,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: 9,
    borderRadius: radius.pill,
  },
  progressStats: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statPill: {
    flex: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    gap: 2,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  quickCard: {
    width: '47%',
    flexGrow: 1,
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg,
    gap: 4,
  },
  quickIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  topicsRow: {
    gap: spacing.md,
    paddingRight: spacing.sm,
  },
  categoriesRow: {
    gap: spacing.sm + 2,
    paddingRight: spacing.sm,
  },
  awarenessBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  awarenessIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  catPillIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topicCard: {
    width: 236,
    gap: spacing.sm,
  },
  topicTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  topicIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topicFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: spacing.xs,
  },
  tripHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  tripActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  callBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    borderRadius: radius.xxl,
    borderWidth: 1,
    padding: spacing.xxl,
    gap: spacing.md,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipsList: {
    gap: spacing.sm,
    marginVertical: spacing.xs,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  tipDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
});
