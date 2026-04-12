import React from 'react';
import { View, StyleSheet, type ViewStyle, type TextStyle, StyleProp } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';
import { ThemedText } from '@/components/themed-text';

export type SelectItem = {
  label: string;
  value: string;
  icon?: React.ComponentType<{ size: number; color: string; style?: any }>;
  color?: string;
};

export type SelectProps = {
  label?: string;
  error?: string;
  data: SelectItem[];
  value: string | null;
  onChange: (item: SelectItem) => void;
  placeholder?: string;
  renderLeftIcon?: (visible?: boolean) => React.ReactElement | null;
  renderItem?: (item: SelectItem, selected?: boolean) => React.ReactElement | null;
  onCreateNew?: () => void;
  createNewLabel?: string;
  icon?: React.ReactElement;
  containerStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  placeholderStyle?: StyleProp<TextStyle>;
  selectedTextStyle?: StyleProp<TextStyle>;
  itemTextStyle?: StyleProp<TextStyle>;
  itemContainerStyle?: StyleProp<ViewStyle>;
  disabled?: boolean;
  maxHeight?: number;
  labelField?: string;
  valueField?: string;
};

export function Select({
  label,
  error,
  data,
  value,
  onChange,
  placeholder = "Select item",
  renderLeftIcon,
  onCreateNew,
  createNewLabel = "+ Create New",
  icon,
  containerStyle,
  style,
  placeholderStyle,
  selectedTextStyle,
  itemTextStyle,
  itemContainerStyle,
  disabled = false,
  maxHeight = 300,
  labelField = "label",
  valueField = "value",
  ...otherProps
}: SelectProps) {
  const textColor = useThemeColor({}, 'text');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const errorColor = useThemeColor({}, 'expense');
  const tintColor = useThemeColor({}, 'tint');

  const finalData = React.useMemo(() => {
    if (!onCreateNew) return data;
    return [...data, { label: createNewLabel, value: 'CREATE_NEW_ACTION' } as SelectItem];
  }, [data, onCreateNew, createNewLabel]);

  const renderIcon = (item: SelectItem, size: number, color: string): React.ReactElement | null => {
    if (!item.icon) return null;
    const Icon = item.icon;
    return <Icon size={size} color={color} />;
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <ThemedText style={styles.label}>{label}</ThemedText>}
      <Dropdown
        style={[
          styles.dropdown,
          {
            borderColor: error ? errorColor : borderColor,
            backgroundColor: surfaceColor,
            opacity: disabled ? 0.6 : 1
          },
          style
        ]}
        placeholderStyle={[styles.placeholderStyle, { color: textSecondaryColor }, placeholderStyle]}
        selectedTextStyle={[styles.selectedTextStyle, { color: textColor }, selectedTextStyle]}
        itemTextStyle={[{ color: textColor, fontFamily: Fonts.rounded }, itemTextStyle]}
        containerStyle={[
          { backgroundColor: surfaceColor, borderRadius: 12, borderWidth: 1, borderColor: borderColor, overflow: 'hidden' },
          itemContainerStyle
        ]}
        activeColor={`${tintColor}20`}
        data={finalData}
        maxHeight={maxHeight}
        labelField={labelField}
        valueField={valueField}
        placeholder={placeholder}
        value={value}
        onChange={(item) => {
          if (item.value === 'CREATE_NEW_ACTION' && onCreateNew) {
            onCreateNew();
          } else {
            onChange(item);
          }
        }}
        renderLeftIcon={(visible) => {
          if (renderLeftIcon) {
            return renderLeftIcon(visible);
          }
          if (icon) {
            return (
              <View style={{ marginRight: 8 }}>
                {icon}
              </View>
            );
          }
          const selectedItem = data.find(item => item.value === value);
          if (selectedItem) {
            return (
              <View style={{ marginRight: 8 }}>
                {renderIcon(selectedItem, 20, textColor)}
              </View>
            );
          }
          return null;
        }}
        renderItem={(item: SelectItem, selected?: boolean) => {
          if (otherProps.renderItem) {
            return otherProps.renderItem(item, selected);
          }
          if (item.value === 'CREATE_NEW_ACTION') {
            return (
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                padding: 12,
                borderTopColor: borderColor,
              }}>
                <ThemedText style={{ color: tintColor, fontWeight: '600' }}>
                  {item.label}
                </ThemedText>
              </View>
            );
          }
          return (
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              padding: 12,
              backgroundColor: value === item.value ? `${tintColor}20` : 'transparent'
            }}>
              {item.icon && (
                <View style={{ marginRight: 12 }}>
                  {renderIcon(item, 20, textColor)}
                </View>
              )}
              <ThemedText 
                style={{ color: textColor, flex: 1 }} 
                numberOfLines={1} 
                ellipsizeMode="tail"
              >
                {item.label}
              </ThemedText>
            </View>
          );
        }}
        disable={disabled}
        {...otherProps}
      />
      {error && <ThemedText style={[styles.error, { color: errorColor }]}>{error}</ThemedText>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 0,
    flexShrink: 1,
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
    marginBottom: 12,
    marginLeft: 4,
  },
  dropdown: {
    height: 52,
    borderWidth: 1,
    borderRadius: 16,
    paddingLeft: 16,
    paddingRight: 8, // Reduced from 16 to give more space for text and respect inner padding
  },
  placeholderStyle: {
    fontSize: 16,
    fontFamily: Fonts.rounded,
  },
  selectedTextStyle: {
    fontSize: 16,
    fontFamily: Fonts.rounded,
    flex: 1, // Allow truncation if needed
  },
  error: {
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
});
