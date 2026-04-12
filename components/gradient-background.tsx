import React from 'react';
import { StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useThemeColor } from '@/hooks/use-theme-color';

export function GradientBackground() {
  const backgroundColor = useThemeColor({}, 'background');
  const accentTint = useThemeColor({}, 'accentTint');

  return (
    <LinearGradient
      colors={[backgroundColor, backgroundColor + '80' , accentTint + '40']}
      style={StyleSheet.absoluteFill}
    />
  );
}
