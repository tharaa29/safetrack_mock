export interface ThemeColors {
  background: string;
  backgroundTint: string;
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
  tabActiveBg: string;
  mapBg: string;
  mapPark: string;
  mapGrid: string;
  mapRoad: string;
  shadow: string;
}

export const lightColors: ThemeColors = {
  background: '#F2F6F5',
  backgroundTint: '#E9F1EF',
  surface: '#FFFFFF',
  surfaceElevated: '#FCFDFD',
  surfaceMuted: '#EEF3F2',
  border: '#DEE8E5',
  borderStrong: '#C5D5D1',
  text: '#162827',
  textSecondary: '#475F5D',
  textMuted: '#68807E',
  textInverse: '#FFFFFF',
  primary: '#237A74',
  primarySoft: '#E2F2F0',
  primaryStrong: '#1A5E59',
  safe: '#2C7D5C',
  safeSoft: '#E3F4EC',
  warning: '#B57722',
  warningSoft: '#FDF3E1',
  danger: '#C93B4B',
  dangerSoft: '#FCE8EB',
  dangerStrong: '#A62B3A',
  info: '#3B6EA5',
  infoSoft: '#E6F0FA',
  overlay: 'rgba(22, 40, 39, 0.42)',
  tabBar: '#FFFFFF',
  tabActiveBg: '#E2F2F0',
  mapBg: '#E7F0EE',
  mapPark: '#D5E9E0',
  mapGrid: '#D5E2DF',
  mapRoad: '#FFFFFF',
  shadow: '#16302E',
};

export const darkColors: ThemeColors = {
  background: '#0D1515',
  backgroundTint: '#111C1C',
  surface: '#152121',
  surfaceElevated: '#1A2929',
  surfaceMuted: '#1F3030',
  border: '#253939',
  borderStrong: '#344E4D',
  text: '#EAF2F1',
  textSecondary: '#B8CBC9',
  textMuted: '#88A19F',
  textInverse: '#0D1515',
  primary: '#5ED1C6',
  primarySoft: '#163B38',
  primaryStrong: '#84E1D8',
  safe: '#6CD4A8',
  safeSoft: '#16382C',
  warning: '#F0C56E',
  warningSoft: '#3D3018',
  danger: '#F27C89',
  dangerSoft: '#421D23',
  dangerStrong: '#E45B6B',
  info: '#82B5EC',
  infoSoft: '#1B314A',
  overlay: 'rgba(5, 11, 11, 0.68)',
  tabBar: '#121D1D',
  tabActiveBg: '#193B39',
  mapBg: '#122020',
  mapPark: '#17302A',
  mapGrid: '#1F3333',
  mapRoad: '#253C3C',
  shadow: '#000000',
};
