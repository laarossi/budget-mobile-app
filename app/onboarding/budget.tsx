import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { PieChart, ArrowRight, Plus, Trash2 } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import OnboardingHeader from '@/components/onboarding-header';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { onboardingService } from '@/services/onboarding.service';
import { OnboardingStatus, BudgetCategory, Period, BudgetCategoryLabels } from '@/constants';
import { CATEGORY_ICONS } from '@/components/category-icon';
import { useAuth } from '@/context/AuthContext';
import { ApiError } from '@/services/api';
import { useError } from '@/context/ErrorContext';

const budgetCategoryData = Object.entries(BudgetCategoryLabels).map(([value, label]) => ({
  label,
  value,
  icon: CATEGORY_ICONS[value as BudgetCategory],
}));

interface Budget {
  id: string;
  name: string;
  category: string;
  period: string;
  limitAmount: string;
  notes: string;
}

export default function BudgetScreen() {
  const [budgets, setBudgets] = useState<Budget[]>([
    { id: '1', name: 'General', category: BudgetCategory.OTHER, period: Period.MONTHLY, limitAmount: '', notes: '' }
  ]);
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();
  const { updateOnboardingStatus } = useAuth();
  const { showError } = useError();
  const insets = useSafeAreaInsets();

  const backgroundColor = '#FFFFFF';
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');

  const addBudget = () => {
    setBudgets([...budgets, { id: Date.now().toString(), name: '', category: BudgetCategory.OTHER, period: Period.MONTHLY, limitAmount: '', notes: '' }]);
  };

  const removeBudget = (id: string) => {
    if (budgets.length > 1) {
      setBudgets(budgets.filter(b => b.id !== id));
    }
  };

  const updateBudget = (id: string, field: keyof Budget, value: string) => {
    setBudgets(budgets.map(b => b.id === id ? { ...b, [field]: value } : b));
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      const now = new Date();
      const currentMonth = now.getMonth() + 1;
      const currentYear = now.getFullYear();

      for (const budget of budgets) {
        if (budget.limitAmount) {
          await onboardingService.createBudget({
            name: budget.name || budget.category,
            category: budget.category as BudgetCategory,
            period: budget.period as Period,
            limitAmount: parseFloat(budget.limitAmount),
            month: currentMonth,
            year: currentYear,
            notes: budget.notes || '',
          });
        }
      }

      await onboardingService.completeOnboarding();
      updateOnboardingStatus(OnboardingStatus.COMPLETED);
      router.replace('/(tabs)');
    } catch (error: any) {
      if (error instanceof ApiError && error.isDuplicate) {
        showError('Duplicate Budget', error.message);
      } else {
        showError('Error', error.message || 'Failed to complete onboarding');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = async () => {
    setLoading(true);
    try {
      await onboardingService.completeOnboarding();
      updateOnboardingStatus(OnboardingStatus.COMPLETED);
      router.replace('/(tabs)');
    } catch (error: any) {
      showError('Error', error.message || 'Failed to skip onboarding');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor, paddingTop: insets.top }]}>
      <OnboardingHeader 
        currentStep={4}
        totalSteps={4}
        stepLabel="Budget" 
        title="Create your monthly"
        titleAccent="budgets"
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.form}>
            {budgets.map((budget, index) => (
              <View key={budget.id} style={[styles.budgetCard, { backgroundColor: surfaceColor, borderColor }]}>
                <View style={styles.budgetRow}>
                  <View style={{ flex: 1 }}>
                    <Input
                      label="Budget Name"
                      placeholder="e.g. Groceries"
                      value={budget.name}
                      onChangeText={(val) => updateBudget(budget.id, 'name', val)}
                      containerStyle={{ marginBottom: 0 }}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Input
                      label="Monthly Limit"
                      placeholder="500"
                      value={budget.limitAmount}
                      onChangeText={(val) => updateBudget(budget.id, 'limitAmount', val)}
                      keyboardType="numeric"
                      containerStyle={{ marginBottom: 0 }}
                    />
                  </View>
                </View>
                
                <View style={styles.budgetRow}>
                  <View style={{ flex: 1 }}>
                    <Select
                      label="Category"
                      data={budgetCategoryData as any}
                      value={budget.category}
                      onChange={item => updateBudget(budget.id, 'category', item.value)}
                    />
                  </View>
                </View>

                {budgets.length > 1 && (
                  <TouchableOpacity 
                    onPress={() => removeBudget(budget.id)}
                    style={[styles.removeIcon, { alignSelf: 'flex-end' }]}
                  >
                    <Trash2 size={24} color="#E74C3C" />
                  </TouchableOpacity>
                )}
              </View>
            ))}

            <Button
              variant="outline"
              title="Add Another Budget"
              onPress={addBudget}
              disabled={loading}
              icon={<Plus size={20} color={tintColor} />}
            />

            <Button
              title="Finish Setup"
              onPress={handleFinish}
              loading={loading}
              icon={<ArrowRight size={20} color="#FFF" />}
              style={{ marginTop: 20, backgroundColor: tintColor }}
            />

            <Button
              variant="ghost"
              title="Skip for now"
              onPress={handleSkip}
              disabled={loading}
              style={{ marginTop: 12 }}
              textStyle={{ color: '#000000' }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  form: {
    gap: 16,
  },
  budgetCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  budgetRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-end',
  },
  smallLabel: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
    opacity: 0.7,
  },
  smallInput: {
    height: 44,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    fontFamily: Fonts.rounded,
  },
  dropdown: {
    height: 44,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  placeholderStyle: {
    fontSize: 14,
    fontFamily: Fonts.rounded,
  },
  selectedTextStyle: {
    fontSize: 14,
    fontFamily: Fonts.rounded,
  },
  removeIcon: {
    height: 44,
    justifyContent: 'center',
    paddingLeft: 4,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    marginTop: 8,
    gap: 8,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  finishButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderRadius: 16,
    marginTop: 24,
    gap: 8,
  },
  finishButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  skipButton: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
  },
  skipButtonText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
  },
});
