import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { StyleSheet, TouchableOpacity, ScrollView, View, Dimensions, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useNavigation, useLocalSearchParams } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { ChevronLeft, Plus, Filter, MoreHorizontal, Edit2, AlertCircle } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AddMenu } from '@/components/add-menu';
import { BudgetModal } from '@/components/budget-modal';
import { BudgetDetailModal } from '@/components/budget-detail-modal';
import { MonthSelector } from '@/components/month-selector';
import { NotFound } from '@/components/ui/not-found';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { budgetService, Budget } from '@/services/budget.service';
import { BudgetCategory as CategoryEnum } from '@/constants';
import { useError } from '@/context/ErrorContext';
import { CategoryIcon, CATEGORY_COLORS } from '@/components/category-icon';
import { usePeriod } from '@/context/PeriodContext';
import { GradientBackground } from '@/components/gradient-background';

const { width } = Dimensions.get('window');

interface UI_BudgetCategory {
  id: string;
  name: string;
  icon: React.ReactNode;
  spent: number;
  limit: number;
  color: string;
  originalBudget: Budget;
}

export default function BudgetScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { showError } = useError();
  const { currentMonth, currentYear } = usePeriod();

  const [menuVisible, setMenuVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState<Budget | null>(null);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);

  const handleMonthChange = (month: number, year: number) => {
    // Context handles this now, but we can still have a local handler if needed
    // or just pass nothing to MonthSelector and it will use context setPeriod
  };

  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity 
          onPress={() => setMenuVisible(true)} 
          style={{ marginRight: 15 }}
        >
          <Plus size={24} color={textColor} />
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  const tintColor = useThemeColor({}, 'tint');
  const cardBg = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const expenseColor = useThemeColor({}, 'expense');
  const expenseSecondary = useThemeColor({}, 'expenseSecondary');
  const incomeColor = useThemeColor({}, 'income');
  const borderColor = useThemeColor({}, 'border');

  const fetchBudgets = async () => {
    try {
      setLoading(true);
      const response = await budgetService.getBudgets(currentMonth, currentYear);
      setBudgets(response.data);
    } catch (error: any) {
      console.error('Failed to fetch budgets:', error);
      // Don't show error for 404 (no budgets for period)
      if (error?.code !== 'budget_not_found') {
        showError('Error', 'Failed to load budgets. Please try again.');
      } else {
        setBudgets([]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, [currentMonth, currentYear]);

  useFocusEffect(
    useCallback(() => {
      fetchBudgets();
    }, [currentMonth, currentYear])
  );

  const getCategoryColor = (category: CategoryEnum) => {
    return CATEGORY_COLORS[category] || '#00D2D3';
  };

  const uiCategories: UI_BudgetCategory[] = useMemo(() => {
    return budgets.map(budget => ({
      id: budget.id,
      name: budget.name,
      icon: <CategoryIcon category={budget.category} size={20} />,
      spent: budget.totalSpent, // Calculated on the backend from all linked transactions
      limit: budget.limitAmount,
      color: getCategoryColor(budget.category),
      originalBudget: budget,
    }));
  }, [budgets]);

  const totalLimit = uiCategories.reduce((sum, cat) => sum + cat.limit, 0);
  const totalSpent = uiCategories.reduce((sum, cat) => sum + cat.spent, 0);
  const remainingBudget = totalLimit - totalSpent;

  const now = new Date();
  const isCurrentPeriod = currentMonth === (now.getMonth() + 1) && currentYear === now.getFullYear();

  const renderCategory = (category: UI_BudgetCategory) => {
    const progress = (category.spent / category.limit) * 100;
    const isOverBudget = category.spent > category.limit;
    
    return (
      <TouchableOpacity 
        key={category.id} 
        onPress={() => {
          router.push({
            pathname: `/budget-transactions/${category.id}` as any,
            params: { month: currentMonth, year: currentYear }
          });
        }}
        activeOpacity={0.7}
      >
        <ThemedView style={[styles.categoryCard, { backgroundColor: cardBg, borderColor }]}>
          <View style={styles.categoryHeader}>
            <View style={[styles.categoryIcon, { backgroundColor: category.color + '20' }]}>
              {category.icon}
            </View>
            <View style={styles.categoryInfo}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <ThemedText 
                  style={[styles.categoryName, { flex: 1 }]} 
                  numberOfLines={1} 
                  ellipsizeMode="tail"
                >
                  {category.name}
                </ThemedText>
                <TouchableOpacity 
                  onPress={(e) => {
                    e.stopPropagation();
                    setSelectedBudget(category.originalBudget as Budget);
                    setDetailModalVisible(true);
                  }}
                  style={{ padding: 4 }}
                >
                  <MoreHorizontal size={16} color={secondaryTextColor} />
                </TouchableOpacity>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <ThemedText type="secondary" style={styles.categoryBudget}>
                  ${category.spent.toLocaleString()} of ${category.limit.toLocaleString()}
                </ThemedText>
              </View>
            </View>
          </View>

          <View style={styles.progressContainer}>
          <View style={[styles.progressBarBg, { backgroundColor: 'rgba(0,0,0,0.05)' }]}>
            <View 
              style={[
                styles.progressBarFill, 
                { 
                  width: `${Math.min(progress, 100)}%`, 
                  backgroundColor: isOverBudget ? expenseColor : category.color 
                }
              ]} 
            />
          </View>
          <ThemedText 
            style={[
              styles.progressLabel, 
              { color: isOverBudget ? expenseColor : secondaryTextColor }
            ]}
          >
            {isOverBudget ? 'Over budget' : `${(category.limit - category.spent).toLocaleString()} left`}
          </ThemedText>
        </View>
        </ThemedView>
      </TouchableOpacity>
    );
  };

  return (
    <ThemedView style={styles.container}>
      <View style={{ flex: 1 }}>
        <GradientBackground />
        <AddMenu 
          visible={menuVisible}
          onClose={() => setMenuVisible(false)}
          onAddItem={() => {
            setSelectedBudget(null);
            setModalVisible(true);
          }}
          onAddTransaction={() => console.log('Add Transaction to Budget')}
          itemType="Budget"
          anchorPosition={{ top: 60, right: 20 }}
        />

        <BudgetModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          onSuccess={fetchBudgets}
          budget={selectedBudget}
        />

        <BudgetDetailModal
          visible={detailModalVisible}
          onClose={() => setDetailModalVisible(false)}
          onEdit={() => {
            setDetailModalVisible(false);
            setModalVisible(true);
          }}
          onSuccess={fetchBudgets}
          budget={selectedBudget}
        />

        <MonthSelector />

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <ThemedView style={[styles.overviewCard, { backgroundColor: cardBg, borderColor }]}>
            <View style={styles.overviewTop}>
              <View>
                <ThemedText type="secondary" style={styles.overviewLabel}>Remaining Budget</ThemedText>
                <ThemedText style={[styles.overviewValue, { color: remainingBudget >= 0 ? incomeColor : expenseColor }]}>
                  ${remainingBudget.toLocaleString()}
                </ThemedText>
              </View>
              <View style={styles.periodBadge}>
                <ThemedText style={styles.periodText}>{new Date(currentYear, currentMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}</ThemedText>
              </View>
            </View>
            
            <View style={styles.overviewProgress}>
              <View style={[styles.mainProgressBarBg, { backgroundColor: 'rgba(0,0,0,0.05)' }]}>
                <View 
                  style={[
                    styles.mainProgressBarFill, 
                    { 
                      width: `${Math.min((totalSpent / totalLimit) * 100, 100)}%`, 
                      backgroundColor: tintColor 
                    }
                  ]} 
                />
              </View>
              <View style={styles.overviewStats}>
                <ThemedText type="secondary" style={styles.statText}>Spent: ${totalSpent.toLocaleString()}</ThemedText>
                <ThemedText type="secondary" style={styles.statText}>Total: ${totalLimit.toLocaleString()}</ThemedText>
              </View>
            </View>
          </ThemedView>

          <View style={styles.sectionHeader}>
            <ThemedText type="subtitle">Categories</ThemedText>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity 
                style={[styles.filterButton, { marginRight: 15 }]}
                onPress={() => {
                  setSelectedBudget(null);
                  setModalVisible(true);
                }}
              >
                <Plus size={16} color={tintColor} />
                <ThemedText style={[styles.filterText, { color: tintColor }]}>Add</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity style={styles.filterButton}>
                <Filter size={16} color={tintColor} />
                <ThemedText style={[styles.filterText, { color: tintColor }]}>Filter</ThemedText>
              </TouchableOpacity>
            </View>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color={tintColor} style={{ marginTop: 20 }} />
          ) : uiCategories.length > 0 ? (
            uiCategories.map(renderCategory)
          ) : (
            <NotFound
              icon={<AlertCircle size={48} color={useThemeColor({}, 'textSecondary')} />}
              title={isCurrentPeriod ? "No budget was set for today month and year" : "No budget was set for this period"}
              description={isCurrentPeriod ? "Create a budget to start tracking your spending and stay on top of your finances." : "You don't have any budgets configured for this specific month and year."}
              actionTitle={isCurrentPeriod ? "Create Budget" : undefined}
              onAction={isCurrentPeriod ? () => {
                setSelectedBudget(null);
                setModalVisible(true);
              } : undefined}
            />
          )}
        </ScrollView>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 25,
    fontFamily: Fonts.rounded,
    fontWeight: '700',
  },
  addButton: {
    padding: 5,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
    minHeight: '100%',
  },
  overviewCard: {
    padding: 20,
    borderRadius: 24,
    marginBottom: 30,
    borderWidth: 1,
  },
  overviewTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  overviewLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  overviewValue: {
    fontSize: 28,
    fontFamily: Fonts.rounded,
    fontWeight: '700',
    lineHeight: 34,
  },
  periodBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  periodText: {
    fontSize: 12,
    fontWeight: '600',
  },
  overviewProgress: {
    marginTop: 10,
  },
  mainProgressBarBg: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  mainProgressBarFill: {
    height: '100%',
  },
  overviewStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statText: {
    fontSize: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterText: {
    fontSize: 14,
    marginLeft: 6,
  },
  categoryCard: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 16,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontFamily: Fonts.rounded,
    fontWeight: '600',
  },
  categoryBudget: {
    fontSize: 12,
    marginTop: 2,
  },
  progressContainer: {
    marginTop: 4,
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressBarFill: {
    height: '100%',
  },
  progressLabel: {
    fontSize: 11,
    textAlign: 'right',
  },
});
