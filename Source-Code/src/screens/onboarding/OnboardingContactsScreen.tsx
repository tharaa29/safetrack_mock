import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { StatusBadge } from '../../components/StatusBadge';
import { useSafeTrace } from '../../context/SafeTraceContext';
import { useTheme } from '../../context/ThemeContext';
import type { OnboardingStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';

type Props = NativeStackScreenProps<OnboardingStackParamList, 'OnboardingContacts'>;

export function OnboardingContactsScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { snapshot, upsertContact } = useSafeTrace();
  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const handleAddAndContinue = () => {
    if (name.trim() || phone.trim()) {
      if (!name.trim() || !phone.trim()) {
        setError('Please enter both a contact name and phone number, or continue with existing contacts.');
        return;
      }
      upsertContact({
        name: name.trim(),
        relationship: relationship.trim() || 'Family',
        phone: phone.trim(),
        priority: 'primary',
        receiveSosAlerts: true,
        receiveTripAlerts: true,
        shareLiveTrace: true,
      });
    }
    setError('');
    navigation.navigate('OnboardingPermissions');
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']} contentStyle={styles.content}>
      <AppHeader
        title="Safety Circle"
        subtitle="Step 2 of 3"
        leftAction={{
          icon: 'arrow-back',
          label: 'Back',
          onPress: () => navigation.goBack(),
        }}
      />

      <View style={styles.body}>
        <Text style={[typography.body, { color: colors.textSecondary }]}>
          Choose who receives your SOS alerts and overdue SafeTrip check-ins. We preloaded sample
          contacts so you can test every workflow immediately.
        </Text>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[typography.subheading, { color: colors.text }]}>
            Ready Contacts ({snapshot.contacts.length})
          </Text>
          {snapshot.contacts.slice(0, 3).map((contact) => (
            <View
              key={contact.id}
              style={[styles.contactRow, { borderTopColor: colors.border }]}
            >
              <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
                <Ionicons name="person" size={16} color={colors.primary} />
              </View>
              <View style={styles.contactCopy}>
                <Text style={[typography.bodyStrong, { color: colors.text }]}>{contact.name}</Text>
                <Text style={[typography.caption, { color: colors.textMuted }]}>
                  {contact.relationship} · {contact.phone}
                </Text>
              </View>
              <StatusBadge
                label={contact.priority.toUpperCase()}
                tone={contact.priority === 'primary' ? 'safe' : 'neutral'}
              />
            </View>
          ))}
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[typography.subheading, { color: colors.text }]}>
            Add a Primary Contact (Optional)
          </Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Full name (e.g., Maya Patel)"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              { backgroundColor: colors.surfaceMuted, color: colors.text, borderColor: colors.border },
            ]}
          />
          <TextInput
            value={relationship}
            onChangeText={setRelationship}
            placeholder="Relationship (e.g., Sister, Friend)"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              { backgroundColor: colors.surfaceMuted, color: colors.text, borderColor: colors.border },
            ]}
          />
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="Phone number (e.g., +91 98000 12345)"
            placeholderTextColor={colors.textMuted}
            keyboardType="phone-pad"
            style={[
              styles.input,
              { backgroundColor: colors.surfaceMuted, color: colors.text, borderColor: colors.border },
            ]}
          />
          {error ? (
            <Text style={[typography.caption, { color: colors.danger }]}>{error}</Text>
          ) : null}
        </View>
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          label={name.trim() ? 'Add & Continue' : 'Continue'}
          icon="arrow-forward"
          fullWidth
          onPress={handleAddAndContinue}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: spacing.lg,
  },
  body: {
    gap: spacing.lg,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactCopy: {
    flex: 1,
  },
  input: {
    minHeight: 46,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    fontSize: 14,
  },
  footer: {
    paddingTop: spacing.sm,
  },
});
