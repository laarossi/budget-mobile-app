import React from 'react';
import { View, StyleSheet, TextInput, type TextInputProps, type ViewStyle, type TextStyle } from 'react-native';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';
import { ThemedText } from '@/components/themed-text';

export type InputProps = TextInputProps & {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
};

export function Input({ label, error, icon, rightIcon, containerStyle, style, ...otherProps }: InputProps) {
  const textColor = useThemeColor({}, 'text');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const errorColor = useThemeColor({}, 'expense');
  const placeholderColor = useThemeColor({}, 'textSecondary');

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <ThemedText style={styles.label}>{label}</ThemedText>}
      <View 
        style={[
          styles.inputWrapper, 
          { borderColor: error ? errorColor : borderColor, backgroundColor: surfaceColor }
        ]}
      >
        {icon && <View style={styles.iconWrapper}>{icon}</View>}
        <TextInput
          style={[styles.input, { color: textColor }, style as TextStyle]}
          placeholderTextColor={placeholderColor}
          {...otherProps}
        />
        {rightIcon && <View style={styles.rightIconWrapper}>{rightIcon}</View>}
      </View>
      {error && <ThemedText style={[styles.error, { color: errorColor }]}>{error}</ThemedText>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 0,
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
    marginBottom: 12,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 52,
  },
  iconWrapper: {
    marginRight: 12,
  },
  rightIconWrapper: {
    marginLeft: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontFamily: Fonts.rounded,
    height: '100%',
  },
  error: {
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
});
