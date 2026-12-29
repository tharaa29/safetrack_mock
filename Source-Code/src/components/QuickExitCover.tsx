import React, { useEffect, useState } from 'react';
import { BackHandler, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { radius, spacing } from '../theme';

interface QuickExitCoverProps {
  onReturnToApp: () => void;
}

const DECOY_NOTES = [
  { id: 'n1', title: 'Weekly Groceries', body: 'Oats, spinach, lemons, coffee beans, yogurt, brown rice' },
  { id: 'n2', title: 'Weekend Errands', body: 'Pick up dry cleaning, return library books, water balcony plants' },
  { id: 'n3', title: 'Reading List', body: 'Atomic Habits · Designing Everyday Things · Deep Work' },
  { id: 'n4', title: 'Recipe Reminder', body: 'Garlic herb pasta — simmer tomatoes 15 min, finish with basil' },
];

/**
 * Neutral decoy screen triggered by Quick Exit to discreetly hide sensitive
 * SafeTrace content without alarming someone glancing at the display.
 */
export function QuickExitCover({ onReturnToApp }: QuickExitCoverProps) {
  const [checkedIds, setCheckedIds] = useState<string[]>(['n2']);

  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      BackHandler.exitApp();
      return true;
    });
    return () => sub.remove();
  }, []);

  const toggleNote = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCloseApp = () => {
    if (Platform.OS === 'android') {
      BackHandler.exitApp();
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom', 'left', 'right']} style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Daily Notes</Text>
          <Text style={styles.subtitle}>Personal checklists & reminders</Text>
        </View>
        {Platform.OS === 'android' ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close app"
            onPress={handleCloseApp}
            style={styles.closeIcon}
          >
            <Ionicons name="close" size={20} color="#4B5563" />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.list}>
        {DECOY_NOTES.map((note) => {
          const done = checkedIds.includes(note.id);
          return (
            <Pressable
              key={note.id}
              onPress={() => toggleNote(note.id)}
              style={styles.noteCard}
            >
              <Ionicons
                name={done ? 'checkbox' : 'square-outline'}
                size={20}
                color={done ? '#6B7280' : '#9CA3AF'}
                style={{ marginTop: 2 }}
              />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.noteTitle, done && styles.doneText]}>{note.title}</Text>
                <Text style={styles.noteBody}>{note.body}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Return to SafeTrace"
          onLongPress={onReturnToApp}
          onPress={onReturnToApp}
          style={({ pressed }) => [styles.returnBtn, pressed && { opacity: 0.65 }]}
        >
          <Text style={styles.returnText}>Return</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 1000,
    backgroundColor: '#F9FAFB',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    fontSize: 13,
    color: '#6B7280',
  },
  closeIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    flex: 1,
    gap: spacing.md,
    paddingTop: spacing.lg,
  },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: radius.md,
    padding: spacing.lg,
  },
  noteTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  doneText: {
    textDecorationLine: 'line-through',
    color: '#6B7280',
  },
  noteBody: {
    fontSize: 13.5,
    lineHeight: 19,
    color: '#4B5563',
  },
  footer: {
    alignItems: 'center',
    paddingTop: spacing.md,
  },
  returnBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  returnText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#9CA3AF',
  },
});
