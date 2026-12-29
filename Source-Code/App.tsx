import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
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
  const { hydrated, snapshot, isVaultLocked, unlockVault } = useSafeTrace();
  const [showSplash, setShowSplash] = useState(true);

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  const vaultPin = snapshot.preferences.vaultPin;

  return (
    <View style={styles.root}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {hydrated ? <RootNavigator /> : null}
      {hydrated && !showSplash && isVaultLocked && vaultPin ? (
        <VaultLockScreen expectedPin={vaultPin} onUnlock={unlockVault} />
      ) : null}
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
