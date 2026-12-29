import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { darkColors, lightColors } from '../theme/colors';
import type { ThemeColors } from '../theme/colors';
import type { ThemeMode } from '../types/safetrace';

interface ThemeContextValue {
  colors: ThemeColors;
  isDark: boolean;
  themeMode: ThemeMode;
}

const ThemeContext = createContext<ThemeContextValue>({
  colors: lightColors,
  isDark: false,
  themeMode: 'system',
});

export function ThemeProvider({
  themeMode,
  children,
}: {
  themeMode: ThemeMode;
  children: React.ReactNode;
}) {
  const systemScheme = useColorScheme();
  const value = useMemo<ThemeContextValue>(() => {
    const resolvedDark =
      themeMode === 'dark' || (themeMode === 'system' && systemScheme === 'dark');
    return {
      colors: resolvedDark ? darkColors : lightColors,
      isDark: resolvedDark,
      themeMode,
    };
  }, [systemScheme, themeMode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
