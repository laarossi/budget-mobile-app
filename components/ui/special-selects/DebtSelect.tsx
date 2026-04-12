import React, { useState, useEffect } from 'react';
import { Select, type SelectItem } from '@/components/ui/select';
import { debtService, type DebtResponse } from '@/services/debt.service';
import { usePeriod } from '@/context/PeriodContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ViewStyle, StyleProp, TextStyle, StyleSheet, View } from 'react-native';
import { DebtType, DebtTypeLabels } from '@/constants';
import { ThemedText } from '@/components/themed-text';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

interface DebtSelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
  selectedTextStyle?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  disabled?: boolean;
  onCreateNew?: () => void;
}

export function DebtSelect({ 
  label = "Debt", 
  value, 
  onChange, 
  error, 
  placeholder = "Select a debt",
  style,
  selectedTextStyle,
  containerStyle,
  disabled = false,
  onCreateNew
}: DebtSelectProps) {
  const { currentMonth, currentYear } = usePeriod();
  const [debts, setDebts] = useState<(SelectItem & { iconName: keyof typeof MaterialCommunityIcons.glyphMap })[]>([]);
  const [loading, setLoading] = useState(true);
  const tintColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');

  const renderItem = (item: SelectItem & { iconName: keyof typeof MaterialCommunityIcons.glyphMap }) => {
    const isSelected = item.value === value;
    return (
      <View style={[
        styles.itemContainer,
        isSelected && { backgroundColor: `${tintColor}20` }
      ]}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name={item.iconName} size={20} color={textColor} />
        </View>
        <ThemedText 
          style={styles.itemLabel} 
          numberOfLines={1} 
          ellipsizeMode="tail"
        >
          {item.label}
        </ThemedText>
      </View>
    );
  };

  const renderSelected = () => {
    const selectedItem = debts.find(d => d.value === value);
    if (!selectedItem) return null;

    return (
      <View style={styles.selectedContainer}>
        <MaterialCommunityIcons 
          name={selectedItem.iconName} 
          size={18} 
          color={tintColor} 
          style={{ marginRight: 8 }}
        />
        <ThemedText 
          style={styles.selectedLabel} 
          numberOfLines={1} 
          ellipsizeMode="tail"
        >
          {selectedItem.label}
        </ThemedText>
      </View>
    );
  };

  useEffect(() => {
    const fetchDebts = async () => {
      try {
        setLoading(true);
        const response = await debtService.getDebts(currentMonth, currentYear);
        const formattedDebts = response.data.map((debt: DebtResponse) => {
          let iconName: keyof typeof MaterialCommunityIcons.glyphMap = 'credit-card-outline';
          
          switch (debt.type) {
            case DebtType.CREDIT_CARD: iconName = 'credit-card'; break;
            case DebtType.PERSONAL_LOAN: iconName = 'account-cash'; break;
            case DebtType.MORTGAGE: iconName = 'home-city'; break;
            case DebtType.CAR_LOAN: iconName = 'car'; break;
            case DebtType.STUDENT_LOAN: iconName = 'school'; break;
            case DebtType.LINE_OF_CREDIT: iconName = 'bank-transfer'; break;
            case DebtType.MEDICAL: iconName = 'medical-bag'; break;
            default: iconName = 'credit-card-outline';
          }

          const typeLabel = DebtTypeLabels[debt.type] || debt.type;

          return {
            label: `${debt.lender || 'Unnamed Debt'} (${typeLabel})`,
            value: debt.id,
            iconName,
            icon: (props: any) => <MaterialCommunityIcons name={iconName} {...props} />
          };
        });
        setDebts(formattedDebts);
      } catch (error) {
        console.error('Failed to fetch debts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDebts();
  }, [currentMonth, currentYear]);

  return (
    <Select
      label={label}
      placeholder={loading ? "Loading debts..." : placeholder}
      data={debts}
      value={value || null}
      onChange={(item) => onChange(item.value)}
      error={error}
      style={style}
      selectedTextStyle={[styles.selectedTextStyleHidden, selectedTextStyle]}
      containerStyle={containerStyle}
      disabled={loading || disabled}
      onCreateNew={onCreateNew}
      createNewLabel="+ Create New Debt"
      renderItem={renderItem as any}
      renderLeftIcon={() => renderSelected()}
    />
  );
}

const styles = StyleSheet.create({
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  iconContainer: {
    marginRight: 12,
  },
  itemLabel: {
    fontSize: 16,
    fontFamily: Fonts.rounded,
    flex: 1,
  },
  selectedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 8,
  },
  selectedLabel: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: Fonts.rounded,
    flex: 1,
  },
  selectedTextStyleHidden: {
    fontSize: 1,
    opacity: 0,
    width: 0,
    height: 0,
    flex: 0,
  }
});
