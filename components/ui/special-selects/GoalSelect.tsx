import React, { useState, useEffect } from 'react';
import { Select, type SelectItem } from '@/components/ui/select';
import { savingGoalService, type SavingGoalResponse } from '@/services/saving-goal.service';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ViewStyle, StyleProp, TextStyle, StyleSheet, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

interface GoalSelectProps {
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

export function GoalSelect({ 
  label = "Saving Goal", 
  value, 
  onChange, 
  error, 
  placeholder = "Select a goal",
  style,
  selectedTextStyle,
  containerStyle,
  disabled = false,
  onCreateNew
}: GoalSelectProps) {
  const [goals, setGoals] = useState<SelectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const tintColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');

  const renderItem = (item: SelectItem) => {
    const isSelected = item.value === value;
    return (
      <View style={[
        styles.itemContainer,
        isSelected && { backgroundColor: `${tintColor}20` }
      ]}>
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons name="flag-checkered" size={20} color={textColor} />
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
    const selectedItem = goals.find(g => g.value === value);
    if (!selectedItem) return null;

    return (
      <View style={styles.selectedContainer}>
        <MaterialCommunityIcons 
          name="flag-checkered" 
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
    const fetchGoals = async () => {
      try {
        setLoading(true);
        const response = await savingGoalService.getGoals();
        const formattedGoals = response.data.map((goal: SavingGoalResponse) => ({
          label: goal.name,
          value: goal.id,
          icon: (props: any) => <MaterialCommunityIcons name="flag-checkered" {...props} />
        }));
        setGoals(formattedGoals);
      } catch (error) {
        console.error('Failed to fetch goals:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchGoals();
  }, []);

  return (
    <Select
      label={label}
      placeholder={loading ? "Loading goals..." : placeholder}
      data={goals}
      value={value || null}
      onChange={(item) => onChange(item.value)}
      error={error}
      style={style}
      selectedTextStyle={[styles.selectedTextStyleHidden, selectedTextStyle]}
      containerStyle={containerStyle}
      disabled={loading || disabled}
      onCreateNew={onCreateNew}
      createNewLabel="+ Create New Goal"
      renderItem={renderItem}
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
