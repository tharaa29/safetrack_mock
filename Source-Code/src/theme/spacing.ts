import { Platform } from 'react-native';

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 40,
} as const;

export const layout = {
  maxContentWidth: 680,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 24,
  xxl: 28,
  pill: 999,
} as const;

export const typography = {
  hero: {
    fontSize: 30,
    fontWeight: '800' as const,
    lineHeight: 37,
    letterSpacing: -0.6,
  },
  title: {
    fontSize: 23,
    fontWeight: '700' as const,
    lineHeight: 30,
    letterSpacing: -0.4,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700' as const,
    lineHeight: 25,
    letterSpacing: -0.2,
  },
  subheading: {
    fontSize: 15,
    fontWeight: '600' as const,
    lineHeight: 22,
    letterSpacing: -0.1,
  },
  body: {
    fontSize: 14.5,
    fontWeight: '400' as const,
    lineHeight: 22,
  },
  bodyStrong: {
    fontSize: 14.5,
    fontWeight: '600' as const,
    lineHeight: 21,
  },
  caption: {
    fontSize: 12.5,
    fontWeight: '500' as const,
    lineHeight: 18,
  },
  micro: {
    fontSize: 11,
    fontWeight: '700' as const,
    lineHeight: 14,
    letterSpacing: 0.4,
  },
  tabular: {
    fontVariant: ['tabular-nums'] as ['tabular-nums'],
  },
} as const;

export function cardShadow(shadowColor: string, intensity: 'soft' | 'medium' = 'soft') {
  const opacity = intensity === 'medium' ? 0.1 : 0.055;
  const elevation = intensity === 'medium' ? 4 : 2;
  const radiusValue = intensity === 'medium' ? 16 : 10;
  const offsetY = intensity === 'medium' ? 6 : 3;

  return Platform.select({
    ios: {
      shadowColor,
      shadowOffset: { width: 0, height: offsetY },
      shadowOpacity: opacity,
      shadowRadius: radiusValue,
    },
    android: {
      elevation,
    },
    default: {
      boxShadow: `0px ${offsetY}px ${radiusValue * 1.6}px rgba(22, 48, 46, ${opacity})`,
    },
  });
}
