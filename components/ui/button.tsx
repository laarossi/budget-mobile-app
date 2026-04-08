import React from 'react';
import { 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator, 
  type TouchableOpacityProps, 
  type ViewStyle,
  type TextStyle
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonProps = TouchableOpacityProps & {
  title?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: React.ReactNode;
  textStyle?: TextStyle;
};

export function Button({ 
  title, 
  variant = 'primary', 
  size = 'md', 
  loading, 
  icon, 
  style, 
  textStyle,
  disabled,
  children,
  ...otherProps 
}: ButtonProps) {
  const tintColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');
  const expenseColor = useThemeColor({}, 'expense');

  const getVariantStyle = (): ViewStyle => {
    switch (variant) {
      case 'primary':
        return { backgroundColor: tintColor };
      case 'outline':
        return { backgroundColor: 'transparent', borderWidth: 1, borderColor: tintColor };
      case 'ghost':
        return { backgroundColor: 'transparent' };
      case 'danger':
        return { backgroundColor: expenseColor };
      default:
        return { backgroundColor: tintColor };
    }
  };

  const getTextStyle = (): TextStyle => {
    switch (variant) {
      case 'primary':
      case 'danger':
        return { color: '#FFFFFF' };
      case 'secondary':
      case 'ghost':
        return { color: textColor };
      case 'outline':
        return { color: tintColor };
      default:
        return { color: '#FFFFFF' };
    }
  };

  const getSizeStyle = (): ViewStyle => {
    switch (size) {
      case 'sm':
        return { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 12 };
      case 'lg':
        return { paddingVertical: 16, paddingHorizontal: 32, borderRadius: 20 };
      default:
        return { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 16 };
    }
  };

  const getTextSizeStyle = (): TextStyle => {
    switch (size) {
      case 'sm':
        return { fontSize: 13 };
      case 'lg':
        return { fontSize: 17 };
      default:
        return { fontSize: 15 };
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        getSizeStyle(),
        getVariantStyle(),
        (disabled || loading) && styles.disabled,
        style as ViewStyle,
      ]}
      disabled={disabled || loading}
      activeOpacity={0.7}
      {...otherProps}
    >
      {loading ? (
        <ActivityIndicator color={getTextStyle().color as string} size="small" />
      ) : (
        <>
          {icon}
          {title ? (
            <ThemedText 
              style={[
                styles.text, 
                getTextSizeStyle(),
                getTextStyle(), 
                icon ? { marginLeft: 8 } : {},
                textStyle
              ]}
            >
              {title}
            </ThemedText>
          ) : children}
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  disabled: {
    opacity: 0.5,
  },
});
