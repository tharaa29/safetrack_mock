import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QuickExitCover } from './src/components/QuickExitCover';
import { VaultLockScreen } from './src/components/VaultLockScreen';
import { SafeTraceProvider, useSafeTrace } from './src/context/SafeTraceContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { RootNavigator } from './src/navigation/RootNavigator';
import { SplashScreen } from './src/screens/splash/SplashScreen';

function AppShell() {
  const { snapshot } = useSafeTrace();
  return (
    <ThemeProvider themeMode={snapshot.preferences.themeMode}>
      <ThemedRoot />
    </ThemeProvider>
  );
}

function ThemedRoot() {
  const { isDark } = useTheme();
  const {
    hydrated,
    snapshot,
    isVaultLocked,
    isQuickExitActive,
    unlockVault,
    dismissQuickExit,
  } = useSafeTrace();
  const [showSplash, setShowSplash] = useState(true);

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  const vaultPin = snapshot.preferences.vaultPin ?? null;
  const biometricEnabled = Boolean(snapshot.preferences.biometricLockEnabled);
  const lockActive = Boolean(vaultPin || biometricEnabled);

  return (
    <View style={styles.root}>
      <StatusBar style={isQuickExitActive ? 'dark' : isDark ? 'light' : 'dark'} />
      {hydrated ? <RootNavigator /> : null}
      {hydrated && !showSplash && isVaultLocked && lockActive && !isQuickExitActive ? (
        <VaultLockScreen
          expectedPin={vaultPin}
          biometricEnabled={biometricEnabled}
          onUnlock={unlockVault}
        />
      ) : null}
      {isQuickExitActive ? <QuickExitCover onReturnToApp={dismissQuickExit} /> : null}
      {showSplash ? (
        <SplashScreen ready={hydrated} onFinish={handleSplashFinish} />
      ) : null}
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeTraceProvider>
        <AppShell />
      </SafeTraceProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
