import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { cardShadow } from '../theme';

interface SafeTraceLogoProps {
  size?: number;
  variant?: 'default' | 'inverted';
  showBadgeDot?: boolean;
}

/**
 * Layered geometric emblem for SafeTrace:
 * soft outer halo + rounded shield tile + shield-checkmark + live trace dot.
 */
export function SafeTraceLogo({
  size = 96,
  variant = 'default',
  showBadgeDot = true,
}: SafeTraceLogoProps) {
  const { colors, isDark } = useTheme();

  const innerSize = Math.round(size * 0.78);
  const iconSize = Math.round(size * 0.42);
  const tileRadius = Math.round(innerSize * 0.31);
  const dotSize = Math.max(10, Math.round(size * 0.14));

  const isInverted = variant === 'inverted';
  const outerBg = isInverted ? 'rgba(255, 255, 255, 0.16)' : colors.primarySoft;
  const outerBorder = isInverted ? 'rgba(255, 255, 255, 0.28)' : `${colors.primary}26`;
  const tileBg = isInverted ? '#FFFFFF' : colors.primary;
  const iconColor = isInverted ? '#1A5E59' : isDark ? '#0D1515' : '#FFFFFF';
  const dotBg = isInverted ? '#6CD4A8' : colors.safe;
  const dotBorder = isInverted ? '#1A5E59' : colors.surface;

  return (
    <View
      style={[
        styles.outer,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: outerBg,
          borderColor: outerBorder,
        },
      ]}
    >
      <View
        style={[
          styles.tile,
          !isDark && !isInverted ? cardShadow(colors.primary, 'medium') : null,
          {
            width: innerSize,
            height: innerSize,
            borderRadius: tileRadius,
            backgroundColor: tileBg,
          },
        ]}
      >
        <View
          style={[
            styles.innerArc,
            {
              width: innerSize * 0.76,
              height: innerSize * 0.76,
              borderRadius: innerSize * 0.38,
              borderColor: isInverted ? 'rgba(26, 94, 89, 0.12)' : 'rgba(255, 255, 255, 0.22)',
            },
          ]}
        />
        <Ionicons name="shield-checkmark" size={iconSize} color={iconColor} />
      </View>

      {showBadgeDot ? (
        <View
          style={[
            styles.dot,
            {
              width: dotSize,
              height: dotSize,
              borderRadius: dotSize / 2,
              backgroundColor: dotBg,
              borderColor: dotBorder,
              top: Math.round(size * 0.09),
              right: Math.round(size * 0.09),
            },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  innerArc: {
    position: 'absolute',
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  dot: {
    position: 'absolute',
    borderWidth: 2.5,
  },
});
