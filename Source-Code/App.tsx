import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SafeTraceProvider, useSafeTrace } from './src/context/SafeTraceContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { RootNavigator } from './src/navigation/RootNavigator';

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
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <RootNavigator />
    </>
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
