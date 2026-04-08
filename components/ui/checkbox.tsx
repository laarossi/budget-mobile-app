import React from 'react';
import { View, StyleSheet, TouchableOpacity, type ViewStyle } from 'react-native';
import { Check } from 'lucide-react-native';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';
import { ThemedText } from '@/components/themed-text';

export type CheckboxProps = {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  containerStyle?: ViewStyle;
  labelStyle?: any;
  checkboxStyle?: ViewStyle;
  disabled?: boolean;
};

export function Checkbox({ label, checked, onCheckedChange, containerStyle, labelStyle, checkboxStyle, disabled }: CheckboxProps) {
  const tintColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');
  const borderColor = useThemeColor({}, 'border');

  const handlePress = () => {
    if (!disabled) {
      onCheckedChange(!checked);
    }
  };

  return (
    <TouchableOpacity 
      activeOpacity={0.7}
      style={[styles.checkboxContainer, containerStyle, disabled && styles.disabled]} 
      onPress={handlePress}
      disabled={disabled}
    >
      <View style={[
        styles.modernCheckbox, 
        { 
          backgroundColor: checked ? tintColor : 'rgba(0,0,0,0.05)', 
          borderColor: checked ? tintColor : borderColor 
        },
        checkboxStyle
      ]}>
        {checked && <Check size={checkboxStyle?.width ? (Number(checkboxStyle.width) * 0.6) : 16} color="#FFF" />}
      </View>
      <ThemedText style={[styles.checkboxLabel, { color: textColor }, labelStyle]}>
        {label}
      </ThemedText>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  modernCheckbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  checkboxLabel: {
    fontSize: 14,
    fontFamily: Fonts.medium,
  },
  disabled: {
    opacity: 0.5,
  },
});
