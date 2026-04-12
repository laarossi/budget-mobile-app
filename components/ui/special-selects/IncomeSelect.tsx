import React, { useState, useEffect } from 'react';
import { Select, type SelectItem } from '@/components/ui/select';
import { incomeService, type Income } from '@/services/income.service';
import { Coins } from 'lucide-react-native';
import { ViewStyle, StyleSheet, View, StyleProp, TextStyle } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { PeriodLabels } from '@/constants';

interface IncomeSelectProps {
  label?: string;
  value?: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
  selectedTextStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
  onCreateNew?: () => void;
}

export function IncomeSelect({ 
  label = "Link to Income", 
  value, 
  onChange, 
  error, 
  placeholder = "Select an income source",
  style,
  selectedTextStyle,
  disabled = false,
  onCreateNew
}: IncomeSelectProps) {
  const [incomes, setIncomes] = useState<SelectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const tintColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');

  const renderIncomeItem = (item: SelectItem) => {
    const isSelected = item.value === value;
    
    return (
      <View style={[
        styles.itemContainer,
        isSelected && { backgroundColor: `${tintColor}20` }
      ]}>
        <View style={styles.iconContainer}>
          <Coins size={16} color={tintColor} />
        </View>
        <View style={styles.itemTextContainer}>
          <ThemedText style={styles.itemLabel} numberOfLines={1}>
            {item.label}
          </ThemedText>
          <ThemedText type="secondary" style={styles.itemSubtext}>
            {(item as any).amount} • {(item as any).frequency}
          </ThemedText>
        </View>
      </View>
    );
  };

  const renderSelected = () => {
    const selectedItem = incomes.find(a => a.value === value);
    if (!selectedItem) return null;

    return (
      <View style={styles.selectedContainer}>
        <Coins size={14} color={tintColor} style={{ marginRight: 8 }} />
        <ThemedText style={styles.selectedLabel} numberOfLines={1}>
          {selectedItem.label}
        </ThemedText>
      </View>
    );
  };

  useEffect(() => {
    const fetchIncomes = async () => {
      try {
        setLoading(true);
        const response = await incomeService.getIncomes();
        const formattedIncomes = response.data.map((inc: Income) => ({
          label: inc.name || inc.source,
          value: inc.id,
          amount: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(inc.amount),
          frequency: PeriodLabels[inc.frequency] || inc.frequency,
        }));
        setIncomes(formattedIncomes);
      } catch (err) {
        console.error('Failed to fetch incomes:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchIncomes();
  }, []);

  return (
    <Select
      label={label}
      data={incomes}
      value={value || ''}
      onChange={(item) => onChange(item.value)}
      renderItem={renderIncomeItem}
      renderLeftIcon={() => renderSelected()}
      placeholder={placeholder}
      error={error}
      style={style}
      selectedTextStyle={[styles.selectedTextStyleHidden, selectedTextStyle]}
      disabled={disabled || loading}
      onCreateNew={onCreateNew}
      createNewLabel="+ Create New Income"
    />
  );
}

const styles = StyleSheet.create({
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemTextContainer: {
    flex: 1,
  },
  itemLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  itemSubtext: {
    fontSize: 12,
    marginTop: 2,
  },
  selectedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  selectedLabel: {
    fontSize: 15,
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
