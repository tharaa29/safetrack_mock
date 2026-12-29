export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  primary: string;
  primarySoft: string;
  primaryStrong: string;
  safe: string;
  safeSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  dangerStrong: string;
  info: string;
  infoSoft: string;
  overlay: string;
  tabBar: string;
  mapBg: string;
  mapGrid: string;
  mapRoad: string;
  shadow: string;
}

export const lightColors: ThemeColors = {
  background: '#F4F7FA',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceMuted: '#EDF2F7',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  textInverse: '#FFFFFF',
  primary: '#0F766E',
  primarySoft: '#CCFBF1',
  primaryStrong: '#115E59',
  safe: '#15803D',
  safeSoft: '#DCFCE7',
  warning: '#B45309',
  warningSoft: '#FEF3C7',
  danger: '#DC2626',
  dangerSoft: '#FEE2E2',
  dangerStrong: '#991B1B',
  info: '#1D4ED8',
  infoSoft: '#DBEAFE',
  overlay: 'rgba(15, 23, 42, 0.52)',
  tabBar: '#FFFFFF',
  mapBg: '#EAF1F8',
  mapGrid: '#D7E2EE',
  mapRoad: '#FFFFFF',
  shadow: '#0F172A',
};

export const darkColors: ThemeColors = {
  background: '#090F1A',
  surface: '#111A2B',
  surfaceElevated: '#172338',
  surfaceMuted: '#1E2D45',
  border: '#24344D',
  borderStrong: '#334866',
  text: '#F1F5F9',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  textInverse: '#090F1A',
  primary: '#2DD4BF',
  primarySoft: '#134E4A',
  primaryStrong: '#5EEAD4',
  safe: '#4ADE80',
  safeSoft: '#14532D',
  warning: '#FBBF24',
  warningSoft: '#78350F',
  danger: '#F87171',
  dangerSoft: '#7F1D1D',
  dangerStrong: '#EF4444',
  info: '#60A5FA',
  infoSoft: '#1E3A8A',
  overlay: 'rgba(2, 6, 23, 0.72)',
  tabBar: '#0D1524',
  mapBg: '#0E1929',
  mapGrid: '#1C2D45',
  mapRoad: '#223552',
  shadow: '#000000',
};
