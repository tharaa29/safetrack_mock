import React, { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { AppHeader } from '../../components/AppHeader';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';
import type { ContactPriority } from '../../types/safetrace';

type Nav = NativeStackNavigationProp<RootStackParamList, 'ContactDetail'>;
type Route = RouteProp<RootStackParamList, 'ContactDetail'>;

const PRIORITIES: ContactPriority[] = ['primary', 'secondary', 'backup'];

export function ContactDetailScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { colors } = useTheme();
  const { snapshot, upsertContact, deleteContact } = useSafeTrace();

  const contactId = route.params?.contactId;
  const existing = contactId
    ? snapshot.contacts.find((c) => c.id === contactId)
    : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [relationship, setRelationship] = useState(existing?.relationship ?? '');
  const [phone, setPhone] = useState(existing?.phone ?? '');
  const [priority, setPriority] = useState<ContactPriority>(existing?.priority ?? 'primary');
  const [receiveSosAlerts, setReceiveSosAlerts] = useState(existing?.receiveSosAlerts ?? true);
  const [receiveTripAlerts, setReceiveTripAlerts] = useState(existing?.receiveTripAlerts ?? true);
  const [shareLiveTrace, setShareLiveTrace] = useState(existing?.shareLiveTrace ?? true);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSave = () => {
    if (!name.trim() || !phone.trim()) {
      setError('Name and phone number are required.');
      return;
    }
    setError('');
    upsertContact({
      id: existing?.id,
      name: name.trim(),
      relationship: relationship.trim() || 'Trusted Contact',
      phone: phone.trim(),
      priority,
      receiveSosAlerts,
      receiveTripAlerts,
      shareLiveTrace,
    });
    navigation.goBack();
  };

  const handleConfirmDelete = () => {
    if (existing) {
      deleteContact(existing.id);
    }
    setConfirmDelete(false);
    navigation.goBack();
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title={existing ? 'Edit Contact' : 'Add Contact'}
        subtitle="Configure emergency alerts & sharing"
        leftAction={{
          icon: 'close',
          label: 'Close',
          onPress: () => navigation.goBack(),
        }}
      />

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[typography.subheading, { color: colors.text }]}>Contact Information</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Full name *"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />
        <TextInput
          value={relationship}
          onChangeText={setRelationship}
          placeholder="Relationship (e.g., Sister, Partner)"
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />
        <TextInput
          value={phone}
          onChangeText={setPhone}
          placeholder="Phone number *"
          placeholderTextColor={colors.textMuted}
          keyboardType="phone-pad"
          style={[
            styles.input,
            { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text },
          ]}
        />
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[typography.subheading, { color: colors.text }]}>Priority Tier</Text>
        <View style={styles.chipRow}>
          {PRIORITIES.map((tier) => {
            const active = priority === tier;
            return (
              <Pressable
                key={tier}
                onPress={() => setPriority(tier)}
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
                  {tier.toUpperCase()}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[typography.subheading, { color: colors.text }]}>Alert Permissions</Text>
        <View style={styles.toggleRow}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>SOS Alerts</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Included in emergency SOS broadcast queue
            </Text>
          </View>
          <Switch value={receiveSosAlerts} onValueChange={setReceiveSosAlerts} />
        </View>
        <View style={[styles.toggleRow, styles.divider, { borderTopColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>Trip Overdue Alerts</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Selected by default when starting SafeTrips
            </Text>
          </View>
          <Switch value={receiveTripAlerts} onValueChange={setReceiveTripAlerts} />
        </View>
        <View style={[styles.toggleRow, styles.divider, { borderTopColor: colors.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.bodyStrong, { color: colors.text }]}>Live Trace Sharing</Text>
            <Text style={[typography.caption, { color: colors.textMuted }]}>
              Allow sharing breadcrumb route snapshot links
            </Text>
          </View>
          <Switch value={shareLiveTrace} onValueChange={setShareLiveTrace} />
        </View>
      </View>

      {error ? <Text style={[typography.caption, { color: colors.danger }]}>{error}</Text> : null}

      <PrimaryButton
        label={existing ? 'Save Changes' : 'Add to Safety Circle'}
        icon="checkmark"
        fullWidth
        onPress={handleSave}
      />

      {existing ? (
        <PrimaryButton
          label="Remove Contact"
          variant="danger"
          icon="trash-outline"
          fullWidth
          onPress={() => setConfirmDelete(true)}
        />
      ) : null}

      <ConfirmDialog
        visible={confirmDelete}
        title="Remove Contact?"
        message={`${existing?.name ?? 'This contact'} will no longer receive SafeTrace alerts.`}
        confirmLabel="Remove"
        destructive
        onConfirm={handleConfirmDelete}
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
  input: {
    minHeight: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 14,
  },
  chipRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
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
