import AsyncStorage from '@react-native-async-storage/async-storage';
import { createSeedSnapshot } from '../data/seedData';
import type { SafeTraceSnapshot } from '../types/safetrace';
import { SAFETRACE_STORAGE_KEYS } from '../utils/privacy';

const STORAGE_KEY = '@safetrace/state_v1';

export async function loadSafeTraceSnapshot(): Promise<SafeTraceSnapshot> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createSeedSnapshot();
    }
    const parsed = JSON.parse(raw) as Partial<SafeTraceSnapshot>;
    if (!parsed || parsed.schemaVersion !== 1 || !parsed.profile || !parsed.preferences) {
      return createSeedSnapshot();
    }

    const seed = createSeedSnapshot();
    return {
      ...seed,
      ...parsed,
      schemaVersion: 1,
      profile: { ...seed.profile, ...parsed.profile },
      preferences: { ...seed.preferences, ...parsed.preferences },
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : seed.contacts,
      tracePoints: Array.isArray(parsed.tracePoints) ? parsed.tracePoints : seed.tracePoints,
      safeZones: Array.isArray(parsed.safeZones) ? parsed.safeZones : seed.safeZones,
      trips: Array.isArray(parsed.trips) ? parsed.trips : seed.trips,
      incidents: Array.isArray(parsed.incidents) ? parsed.incidents : seed.incidents,
      sosHistory: Array.isArray(parsed.sosHistory) ? parsed.sosHistory : [],
      activeSos: parsed.activeSos ?? null,
      isTrackingLive:
        typeof parsed.isTrackingLive === 'boolean' ? parsed.isTrackingLive : seed.isTrackingLive,
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : seed.lastSyncedAt,
    };
  } catch {
    return createSeedSnapshot();
  }
}

export async function saveSafeTraceSnapshot(snapshot: SafeTraceSnapshot): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Non-fatal offline write failure; state remains live in memory.
  }
}

export async function clearSafeTraceSnapshot(): Promise<void> {
  try {
    await AsyncStorage.multiRemove(SAFETRACE_STORAGE_KEYS.map((item) => item.key));
  } catch {
    // Ignore storage clear errors gracefully.
  }
}

export function exportSnapshotAsJson(snapshot: SafeTraceSnapshot): string {
  return JSON.stringify(
    {
      ...snapshot,
      exportedAt: new Date().toISOString(),
    },
    null,
    2
  );
}
