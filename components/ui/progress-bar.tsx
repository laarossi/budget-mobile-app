import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useThemeColor } from '@/hooks/use-theme-color';

interface ProgressBarProps {
  progress: number; // 0 to 100
  secondaryProgress?: number; // 0 to 100
  color?: string;
  secondaryColor?: string;
  height?: number;
  style?: ViewStyle;
}

export function ProgressBar({
  progress,
  secondaryProgress = 0,
  color,
  secondaryColor = '#34C759',
  height = 8,
  style
}: ProgressBarProps) {
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');

  const primaryWidth = Math.min(100, Math.max(0, progress));
  const secondaryWidth = Math.min(100 - primaryWidth, Math.max(0, secondaryProgress));

  return (
    <View style={[styles.container, { height, backgroundColor: borderColor, borderRadius: height / 2 }, style]}>
      <View
        style={[
          styles.fill,
          {
            width: `${primaryWidth}%`,
            backgroundColor: color || tintColor,
            borderTopLeftRadius: height / 2,
            borderBottomLeftRadius: height / 2,
            borderTopRightRadius: secondaryWidth > 0 ? 0 : (primaryWidth >= 100 ? height / 2 : 0),
            borderBottomRightRadius: secondaryWidth > 0 ? 0 : (primaryWidth >= 100 ? height / 2 : 0),
            zIndex: 1,
          },
        ]}
      />
      {secondaryWidth > 0 && (
        <View
          style={[
            styles.fill,
            {
              left: `${primaryWidth}%`,
              width: `${secondaryWidth}%`,
              backgroundColor: secondaryColor,
              borderTopRightRadius: (primaryWidth + secondaryWidth) >= 100 ? height / 2 : 0,
              borderBottomRightRadius: (primaryWidth + secondaryWidth) >= 100 ? height / 2 : 0,
              position: 'absolute',
              zIndex: 2,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    position: 'relative',
  },
  fill: {
    height: '100%',
  },
});
