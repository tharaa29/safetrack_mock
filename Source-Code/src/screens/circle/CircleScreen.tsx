import React from 'react';
import { Linking, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { EmptyState } from '../../components/EmptyState';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StatusBadge } from '../../components/StatusBadge';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';
import {
  formatRelativeTime,
  getInitials,
  sanitizePhoneForDial,
} from '../../utils/format';
import { buildSosBroadcastMessage } from '../../utils/safety';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function CircleScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();
  const { snapshot, latestPoint, markContactNotified } = useSafeTrace();

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${sanitizePhoneForDial(phone)}`).catch(() => undefined);
  };

  const handleSms = (phone: string) => {
    const body = encodeURIComponent(
      `SafeTrace Check-In: I'm currently near ${latestPoint.label}. Everything is okay.`
    );
    Linking.openURL(`sms:${sanitizePhoneForDial(phone)}?body=${body}`).catch(() => undefined);
  };

  const handleSharePing = async (contactId: string, name: string) => {
    markContactNotified(contactId);
    const msg = buildSosBroadcastMessage(
      snapshot.profile.fullName,
      latestPoint.label,
      latestPoint.latitude,
      latestPoint.longitude
    ).replace('EMERGENCY SOS', `Safety Ping for ${name}`);
    try {
      await Share.share({ title: 'SafeTrace Safety Ping', message: msg });
    } catch {
      // Ignore cancel
    }
  };

  const priorityOrder = { primary: 0, secondary: 1, backup: 2 };
  const sortedContacts = [...snapshot.contacts].sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]
  );

  const sosCount = snapshot.contacts.filter((c) => c.receiveSosAlerts).length;

  return (
    <ScreenContainer>
      <AppHeader
        title="Safety Circle"
        subtitle={`${sosCount} active for SOS broadcast`}
        rightAction={{
          icon: 'person-add-outline',
          label: 'Add emergency contact',
          onPress: () => navigation.navigate('ContactDetail', {}),
        }}
      />

      <View
        style={[
          styles.infoCard,
          { backgroundColor: colors.primarySoft, borderColor: colors.primary },
        ]}
      >
        <Ionicons name="shield-checkmark" size={20} color={colors.primary} />
        <Text style={[typography.caption, { color: colors.text, flex: 1 }]}>
          Primary contacts receive priority alerts whenever SOS is triggered or a SafeTrip goes
          overdue.
        </Text>
      </View>

      {sortedContacts.length === 0 ? (
        <EmptyState
          icon="people-outline"
          title="No Trusted Contacts Yet"
          description="Add family members, close friends, or colleagues to activate your Safety Circle."
          actionLabel="Add First Contact"
          onActionPress={() => navigation.navigate('ContactDetail', {})}
        />
      ) : (
        <View style={styles.listStack}>
          {sortedContacts.map((contact) => (
            <Pressable
              key={contact.id}
              onPress={() => navigation.navigate('ContactDetail', { contactId: contact.id })}
              style={({ pressed }) => [
                styles.contactCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <View style={styles.topRow}>
                <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
                  <Text style={[typography.subheading, { color: colors.primary }]}>
                    {getInitials(contact.name)}
                  </Text>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[typography.subheading, { color: colors.text }]}>
                    {contact.name}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textMuted }]}>
                    {contact.relationship} · {contact.phone}
                  </Text>
                </View>
                <StatusBadge
                  label={contact.priority.toUpperCase()}
                  tone={
                    contact.priority === 'primary'
                      ? 'safe'
                      : contact.priority === 'secondary'
                        ? 'info'
                        : 'neutral'
                  }
                />
              </View>

              <View style={styles.tagRow}>
                {contact.receiveSosAlerts ? (
                  <StatusBadge label="SOS" tone="danger" icon="warning" />
                ) : null}
                {contact.receiveTripAlerts ? (
                  <StatusBadge label="TRIPS" tone="primary" icon="walk" />
                ) : null}
                {contact.shareLiveTrace ? (
                  <StatusBadge label="LIVE TRACE" tone="info" icon="navigate" />
                ) : null}
                <Text style={[typography.micro, { color: colors.textMuted, marginLeft: 'auto' }]}>
                  {contact.lastNotifiedAt
                    ? `Pinged ${formatRelativeTime(contact.lastNotifiedAt)}`
                    : 'Not pinged yet'}
                </Text>
              </View>

              <View style={styles.actionRow}>
                <Pressable
                  onPress={() => handleCall(contact.phone)}
                  style={[styles.iconAction, { backgroundColor: colors.safeSoft }]}
                >
                  <Ionicons name="call" size={16} color={colors.safe} />
                  <Text style={[typography.caption, { color: colors.safe }]}>Call</Text>
                </Pressable>
                <Pressable
                  onPress={() => handleSms(contact.phone)}
                  style={[styles.iconAction, { backgroundColor: colors.infoSoft }]}
                >
                  <Ionicons name="chatbubble" size={16} color={colors.info} />
                  <Text style={[typography.caption, { color: colors.info }]}>SMS</Text>
                </Pressable>
                <Pressable
                  onPress={() => handleSharePing(contact.id, contact.name)}
                  style={[styles.iconAction, { backgroundColor: colors.primarySoft }]}
                >
                  <Ionicons name="share-social" size={16} color={colors.primary} />
                  <Text style={[typography.caption, { color: colors.primary }]}>Ping</Text>
                </Pressable>
              </View>
            </Pressable>
          ))}
        </View>
      )}

      <PrimaryButton
        label="Add Trusted Contact"
        icon="person-add"
        variant="secondary"
        fullWidth
        onPress={() => navigation.navigate('ContactDetail', {})}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  listStack: {
    gap: spacing.md,
  },
  contactCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  iconAction: {
    flex: 1,
    minHeight: 40,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
});
