import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  type ViewStyle 
} from 'react-native';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

interface Option {
  label: string;
  value: any;
  icon?: React.ReactNode | React.ComponentType<any>;
}

interface PillSelectProps {
  label?: string;
  data: Option[];
  value: any;
  onSelect: (value: any) => void;
  containerStyle?: ViewStyle;
  scrollable?: boolean;
}

export function PillSelect({ 
  label, 
  data, 
  value, 
  onSelect, 
  containerStyle,
  scrollable = false
}: PillSelectProps) {
  const textColor = useThemeColor({}, 'text');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const tintColor = '#0d2b1e'; // Match onboarding header dark green

  const renderIcon = (icon: any, isSelected: boolean) => {
    if (!icon) return null;

    if (React.isValidElement(icon)) {
      return React.cloneElement(icon as React.ReactElement<any>, {
        size: 16,
        color: isSelected ? '#FFFFFF' : textSecondaryColor
      });
    }

    const Icon = icon;
    return <Icon size={16} color={isSelected ? '#FFFFFF' : textSecondaryColor} />;
  };

  const renderPills = () => (
    <View style={[
      styles.pillsWrapper, 
      scrollable ? styles.rowNoWrap : styles.rowWrap
    ]}>
      {data.map((item, index) => {
        const isSelected = item.value === value;
        return (
          <TouchableOpacity
            key={index}
            activeOpacity={0.7}
            onPress={() => onSelect(item.value)}
            style={[
              styles.pill,
              { 
                backgroundColor: isSelected ? tintColor : 'rgba(13, 27, 42, 0.05)',
                borderColor: isSelected ? tintColor : 'rgba(13, 27, 42, 0.1)',
              }
            ]}
          >
            {item.icon && (
              <View style={styles.iconWrapper}>
                {renderIcon(item.icon, isSelected)}
              </View>
            )}
            <Text 
              style={[
                styles.pillText, 
                { color: isSelected ? '#FFFFFF' : textColor }
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={[styles.label, { color: textColor }]}>{label}</Text>}
      
      {scrollable ? (
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {renderPills()}
        </ScrollView>
      ) : (
        renderPills()
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
    marginBottom: 4,
  },
  scrollContent: {
    paddingRight: 24, // Account for parent padding
  },
  pillsWrapper: {
    gap: 8,
  },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  rowNoWrap: {
    flexDirection: 'row',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 25,
    borderWidth: 1,
  },
  iconWrapper: {
    marginRight: 6,
  },
  pillText: {
    fontSize: 14,
    fontWeight: '500',
    fontFamily: Fonts.rounded,
  },
});
