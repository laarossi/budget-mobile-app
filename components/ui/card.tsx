import React from 'react';
import { StyleSheet, View, type ViewStyle, TouchableOpacity, type TouchableOpacityProps } from 'react-native';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedView } from '@/components/themed-view';

export type CardProps = TouchableOpacityProps & {
  variant?: 'default' | 'flat' | 'outline';
  lightColor?: string;
  darkColor?: string;
  onPress?: () => void;
};

export function Card({ style, variant = 'default', lightColor, darkColor, onPress, children, ...otherProps }: CardProps) {
  const backgroundColor = useThemeColor({ light: lightColor, dark: darkColor }, 'surface');
  const borderColor = useThemeColor({}, 'border');

  const cardStyle = [
    styles.card,
    { backgroundColor },
    variant === 'outline' && { borderWidth: 1, borderColor },
    variant === 'default' && styles.shadow,
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.7} onPress={onPress} style={cardStyle} {...otherProps}>
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={cardStyle} {...otherProps}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 26,
    padding: 20,
    overflow: 'hidden',
  },
  shadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)', // Subtle border for default card
  },
});
