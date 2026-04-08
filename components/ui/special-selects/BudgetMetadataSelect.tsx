import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { Select, type SelectItem } from '@/components/ui/select';
import { budgetService, type BudgetMetadataResponse } from '@/services/budget.service';
import { ThemedText } from '@/components/themed-text';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { CategoryIcon, CATEGORY_COLORS } from '@/components/category-icon';
import { BudgetCategoryLabels, PeriodLabels } from '@/constants';

interface BudgetMetadataSelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  style?: ViewStyle;
  disabled?: boolean;
}

export function BudgetMetadataSelect({
  label = "Budget Template",
  value,
  onChange,
  error,
  placeholder = "Select a budget template",
  style,
  disabled = false
}: BudgetMetadataSelectProps) {
  const [items, setItems] = useState<SelectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const textColor = useThemeColor({}, 'text');

  const renderBudgetItem = (item: SelectItem) => {
    const budget = (item as any).raw as BudgetMetadataResponse;
    const color = CATEGORY_COLORS[budget.category] || '#666';

    return (
      <View style={styles.itemContainer}>
        <View style={[styles.iconBadge, { backgroundColor: `${color}20` }]}>
          <CategoryIcon category={budget.category} size={18} color={color} />
        </View>
        <View style={styles.itemTextContainer}>
          <ThemedText style={styles.itemLabel}>{item.label}</ThemedText>
          <View style={styles.itemSubtextContainer}>
            <ThemedText type="secondary" style={styles.itemSubtext}>
              {BudgetCategoryLabels[budget.category]} • {PeriodLabels[budget.period]}
            </ThemedText>
            <ThemedText style={[styles.limitText, { color }]}>
              ${budget.limitAmount.toLocaleString()}
            </ThemedText>
          </View>
        </View>
      </View>
    );
  };

  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        setLoading(true);
        const response = await budgetService.getBudgetMetadata();
        const formattedItems = response.data.map((budget: BudgetMetadataResponse) => ({
          label: budget.name,
          value: budget.id,
          raw: budget,
        }));
        setItems(formattedItems);
      } catch (error) {
        console.error('Failed to fetch budget metadata:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMetadata();
  }, []);

  return (
    <Select
      label={label}
      placeholder={loading ? "Loading templates..." : placeholder}
      data={items}
      value={value || null}
      onChange={(item) => onChange(item.value)}
      error={error}
      style={style}
      disabled={loading || disabled}
      renderItem={renderBudgetItem}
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
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemTextContainer: {
    flex: 1,
  },
  itemLabel: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
  },
  itemSubtextContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  itemSubtext: {
    fontSize: 12,
  },
  limitText: {
    fontSize: 13,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
});
