import React, { useState, useEffect } from 'react';
import { View, StyleSheet, TextStyle, ViewStyle, StyleProp } from 'react-native';
import { Select, type SelectItem } from '@/components/ui/select';
import { budgetService, type Budget } from '@/services/budget.service';
import { BudgetCategory, BudgetCategoryLabels } from '@/constants';
import { usePeriod } from '@/context/PeriodContext';
import { CategoryIcon, CATEGORY_COLORS } from '@/components/category-icon';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ChevronDown } from 'lucide-react-native';

interface BudgetSelectProps {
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

export function BudgetSelect({ 
  label = "Budget Category", 
  value, 
  onChange, 
  error, 
  placeholder = "Select a budget",
  style,
  selectedTextStyle,
  containerStyle,
  disabled = false,
  onCreateNew
}: BudgetSelectProps) {
  const [budgets, setBudgets] = useState<(SelectItem & { budget: Budget })[]>([]);
  const [loading, setLoading] = useState(true);
  const { currentMonth, currentYear } = usePeriod();
  
  const textColor = useThemeColor({}, 'text');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');

  useEffect(() => {
    const fetchBudgets = async () => {
      try {
        setLoading(true);
        const response = await budgetService.getBudgets(currentMonth, currentYear);
        const formattedBudgets = response.data.map((budget: Budget) => {
          return {
            label: budget.name,
            value: budget.id,
            budget: budget
          };
        });
        setBudgets(formattedBudgets);
      } catch (error) {
        console.error('Failed to fetch budgets:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBudgets();
  }, [currentMonth, currentYear]);

  const renderItem = (item: SelectItem & { budget: Budget }) => {
    const isSelected = item.value === value;
    return (
      <View style={[
        styles.itemContainer,
        isSelected && { backgroundColor: `${tintColor}20` }
      ]}>
        <View style={[
          styles.iconCircle, 
          { backgroundColor: `${CATEGORY_COLORS[item.budget.category]}20` }
        ]}>
          <CategoryIcon category={item.budget.category} size={18} />
        </View>
        <View style={styles.itemTextContainer}>
          <View style={styles.itemLabelRow}>
            <ThemedText
              style={styles.itemLabel}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item.label}
            </ThemedText>
          </View>
          <ThemedText style={styles.itemCategory}>
            {BudgetCategoryLabels[item.budget.category] || item.budget.category}
          </ThemedText>
        </View>
        <View style={styles.amountContainer}>
          <ThemedText style={styles.itemAmount}>${item.budget.limitAmount.toLocaleString()}</ThemedText>
        </View>
      </View>
    );
  };

  const renderSelected = () => {
    const selectedItem = budgets.find(b => b.value === value);
    if (!selectedItem) return null;

    return (
      <View style={styles.selectedContainer}>
        <View style={[
          styles.iconCircleSmall,
          { backgroundColor: `${CATEGORY_COLORS[selectedItem.budget.category]}20` }
        ]}>
          <CategoryIcon category={selectedItem.budget.category} size={14} />
        </View>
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

  return (
    <Select
      label={label}
      placeholder={loading ? "Loading budgets..." : placeholder}
      data={budgets}
      value={value || null}
      onChange={(item: any) => onChange(item.value)}
      error={error}
      style={style}
      selectedTextStyle={[styles.selectedTextStyleHidden, selectedTextStyle]}
      containerStyle={containerStyle}
      disabled={loading || disabled}
      onCreateNew={onCreateNew}
      createNewLabel="+ Create New Budget"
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
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  itemTextContainer: {
    flex: 1,
    marginRight: 8, // Reduced from 16 to give more space
  },
  itemLabel: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1, // Changed back to flex: 1 to ensure it takes available space
  },
  itemLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1, // Ensure the row takes full width of itemTextContainer
  },
  itemCategory: {
    fontSize: 12,
    opacity: 0.6,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  itemAmount: {
    fontSize: 14,
    fontWeight: '700',
  },
  selectedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1, // Added flex: 1 to allow children like selectedLabel to take remaining space and truncate
    paddingRight: 8, // Added right padding to prevent it from touching the arrow
  },
  iconCircleSmall: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  selectedLabel: {
    fontSize: 16,
    fontWeight: '500', // Adjusted weight to look better
    flex: 1, // Added flex: 1 to ensure it can truncate within the parent container
  },
  selectedTextStyleHidden: {
    fontSize: 0, // Hide the default text from Dropdown as we use renderLeftIcon to show custom content
    width: 0,
    height: 0,
    flex: 0, // Ensure it doesn't take space from flex: 1 in Select.tsx
  }
});
