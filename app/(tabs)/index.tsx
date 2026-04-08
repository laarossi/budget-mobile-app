import React, { useState, useCallback } from 'react';
import { StyleSheet, View, ScrollView, TouchableOpacity, Dimensions, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GradientBackground } from '@/components/gradient-background';
import { Bell, User, ArrowUpRight, ArrowDownRight, Sparkles, Plus, Wallet, CreditCard, ShoppingBag, Banknote, Landmark, Pizza, Zap } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import CircularProgress from 'react-native-circular-progress-indicator';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Card } from '@/components/ui/card';
import {Colors, Fonts} from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/context/AuthContext';
import { bankAccountService, BankAccountResponse } from '@/services/bank-account.service';
import { budgetService, Budget } from '@/services/budget.service';
import { savingGoalService, SavingGoalResponse } from '@/services/saving-goal.service';
import { recurringExpenseService, RecurringExpenseResponse } from '@/services/recurring-expense.service';
import { debtService, DebtResponse } from '@/services/debt.service';
import { BankAccountType, BudgetCategory as CategoryEnum } from '@/constants';
import { useError } from '@/context/ErrorContext';
import { CategoryIcon, CATEGORY_COLORS } from '@/components/category-icon';
import { usePeriod } from '@/context/PeriodContext';
import { DebtCarousel } from '@/components/debt-carousel';
import { MonthSelector } from '@/components/month-selector';
import {transactionService} from "@/services/transaction.service";
import { DashboardSkeleton } from '@/components/ui/screen-skeletons';

import { useApiWrapper } from '@/hooks/use-api-wrapper';

const { width } = Dimensions.get('window');

export default function IndexScreen() {
  const theme = useColorScheme() ?? 'light';
  const colors = Colors[theme as keyof typeof Colors];
  const router = useRouter();
  const { user } = useAuth();
  const { handleError } = useError();
  const { wrapApiCall } = useApiWrapper();
  const { currentMonth, currentYear } = usePeriod();
  const monthName = new Date(currentYear, currentMonth - 1).toLocaleString('en-US', { month: 'long' });

  const [loading, setLoading] = useState(true);
  const [accounts, setAccounts] = useState<BankAccountResponse[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<SavingGoalResponse[]>([]);
  const [debts, setDebts] = useState<DebtResponse[]>([]);
  const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpenseResponse[]>([]);
  const [totalIn, setTotalIn] = useState<number>(0);
  const [totalOut, setTotalOut] = useState<number>(0);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const results = await wrapApiCall(
        Promise.all([
          bankAccountService.getAccounts(),
          budgetService.getBudgets(currentMonth, currentYear),
          savingGoalService.getGoals(currentMonth, currentYear),
          debtService.getDebts(currentMonth, currentYear),
          recurringExpenseService.getAll(),
          transactionService.getTransactionSummary(currentMonth, currentYear)
        ]),
        'Dashboard Error'
      );

      if (results) {
        const [accountsRes, budgetsRes, goalsRes, debtsRes, recurringRes, transactionsSummaryRes] = results;
        setAccounts(accountsRes.data);
        setBudgets(budgetsRes.data);
        setGoals(goalsRes.data);
        setDebts(debtsRes.data);
        setRecurringExpenses(recurringRes.data);
        setTotalIn(transactionsSummaryRes.data.totalIn);
        setTotalOut(transactionsSummaryRes.data.totalOut);
      }
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchDashboardData();
    }, [currentMonth, currentYear])
  );

  const totalSpent = budgets.reduce((sum, b) => sum + b.totalSpent, 0);
  const totalLimit = budgets.reduce((sum, b) => sum + b.limitAmount, 0);
  const totalSavings = goals.reduce((sum, g) => sum + (g.totalSavedUntilPeriodInclusive ?? g.totalSaved), 0);
  const totalSavingsInPeriod = goals.reduce((sum, g) => sum + (g.totalSavedInPeriod ?? 0), 0);
  const totalDebtPaid = debts.reduce((sum, d) => sum + (d.totalPaidUntilPeriodInclusive ?? d.totalPaid), 0);
  const totalDebtPaidInPeriod = debts.reduce((sum, d) => sum + (d.totalPaidInPeriod ?? 0), 0);

  const getCategoryColor = (category: CategoryEnum) => {
    return CATEGORY_COLORS[category] || '#00D2D3';
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 1000000) return `$${(amount / 1000000).toFixed(2)}M`;
    if (amount >= 1000) return `$${(amount / 1000).toFixed(2)}K`;
    return `$${amount.toLocaleString()}`;
  };

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  if (loading && accounts.length === 0) {
    return <DashboardSkeleton />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <GradientBackground />
      <MonthSelector />
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        
        {/* Greeting */}
        <View style={styles.greetingSection}>
          <ThemedText style={styles.greetingText}>
            {(() => {
              const hour = new Date().getHours();
              let greeting = 'Good morning';
              if (hour >= 12 && hour < 17) greeting = 'Good afternoon';
              else if (hour >= 17) greeting = 'Good evening';
              return `${greeting}, ${user?.firstName || 'Alex'}`;
            })()}
          </ThemedText>
          <View style={styles.dateSummaryRow}>
            <ThemedText type="secondary" style={styles.dateText}>{currentDate}</ThemedText>
            <View style={styles.summaryDot} />
            <ThemedText type="secondary" style={styles.summaryText}>
              {totalSpent < totalLimit ? "You're on track this month" : "You're not on track this month"}
            </ThemedText>
          </View>
        </View>

        {/* Section 1: Budget Progress */}
        <View style={styles.mainBudgetContainer}>
          <View style={styles.gaugeContainer}>
            <CircularProgress
                value={Math.min(100, ((totalLimit - totalSpent) / (totalLimit || 1)) * 100)}
                radius={90}
              duration={1000}
              progressValueColor={colors.text}
              activeStrokeColor={totalSpent > totalLimit ? colors.expense : colors.tint}
              inActiveStrokeColor={colors.border + '40'}
              activeStrokeWidth={14}
              inActiveStrokeWidth={14}
              valueSuffix={'%'}
              progressValueFontSize={28}
              progressValueStyle={{ fontWeight: '800', fontFamily: Fonts.rounded }}
              title={'Remaining Budget'}
              titleColor={colors.textSecondary}
              titleStyle={{ fontWeight: '600', fontSize: 12, marginTop: 5 }}
              circleBackgroundColor='transparent'
              rotation={270}
              dashedStrokeConfig={{
                count: 0,
                width: 0,
              }}
            />
          </View>

          <View style={styles.dataCardsRow}>
            <Card style={[styles.dataCardFull, { backgroundColor: theme === 'light' ? '#FFFFFF' : colors.surface, paddingTop: 20, paddingBottom: 20 }]} variant="outline">
              <View style={styles.cardDecorativeCircle} />
              <View style={{ flexDirection: 'row', width: '100%', alignItems: 'center' }}>
                <View style={{ flex: 1, alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 }}>
                    <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.tint }} />
                    <ThemedText style={styles.dataCardLabel}>Total In</ThemedText>
                  </View>
                  <ThemedText style={[styles.dataCardValue, { fontSize: 20 }]}>{formatCurrency(totalIn)}</ThemedText>
                  <ThemedText type="secondary" style={{ fontSize: 10 }}>In {monthName}</ThemedText>
                </View>
                
                <View style={{ width: 1, height: '80%', backgroundColor: colors.border, opacity: 0.5 }} />

                <View style={{ flex: 1, alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 }}>
                    <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.expense }} />
                    <ThemedText style={styles.dataCardLabel}>Total Out</ThemedText>
                  </View>
                  <ThemedText style={[styles.dataCardValue, { fontSize: 20 }]}>{formatCurrency(totalOut)}</ThemedText>
                  <ThemedText type="secondary" style={{ fontSize: 10 }}>In {monthName}</ThemedText>
                </View>
              </View>
            </Card>
            
            <Card style={[styles.dataCard, { backgroundColor: theme === 'light' ? '#FFFFFF' : colors.surface }]} variant="outline">
              <View style={styles.cardDecorativeCircle} />
              <ThemedText style={styles.dataCardLabel}>Budget Spending</ThemedText>
              <ThemedText style={styles.dataCardValue}>{formatCurrency(totalSpent)}</ThemedText>
              <ThemedText type="secondary" style={{ fontSize: 10 }}>In {monthName}</ThemedText>
            </Card>
            <Card style={[styles.dataCard, { backgroundColor: theme === 'light' ? '#FFFFFF' : colors.surface }]} variant="outline">
              <View style={styles.cardDecorativeCircle} />
              <ThemedText style={styles.dataCardLabel}>Budget Limits</ThemedText>
              <ThemedText style={styles.dataCardValue}>{formatCurrency(totalLimit)}</ThemedText>
              <ThemedText type="secondary" style={{ fontSize: 10 }}>In {monthName}</ThemedText>
            </Card>
            <Card style={[styles.dataCard, { backgroundColor: theme === 'light' ? '#FFFFFF' : colors.surface }]} variant="outline">
              <View style={styles.cardDecorativeCircle} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#34C759' }} />
                <ThemedText style={styles.dataCardLabel}>Debt Payments</ThemedText>
              </View>
              <ThemedText style={styles.dataCardValue}>{formatCurrency(totalDebtPaidInPeriod)}</ThemedText>
              <ThemedText type="secondary" style={{ fontSize: 10, marginTop: 4 }}>{monthName}</ThemedText>
            </Card>
            <Card style={[styles.dataCard, { backgroundColor: theme === 'light' ? '#FFFFFF' : colors.surface }]} variant="outline">
              <View style={styles.cardDecorativeCircle} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: '#34C759' }} />
                <ThemedText style={styles.dataCardLabel}>Saving Contributions</ThemedText>
              </View>
              <ThemedText style={styles.dataCardValue}>{formatCurrency(totalSavingsInPeriod)}</ThemedText>
              <ThemedText type="secondary" style={{ fontSize: 10, marginTop: 4 }}>{monthName}</ThemedText>
            </Card>
          </View>
        </View>

        {/* Section 2: AI Insight Strip */}
        <Card style={styles.aiInsightCard}>
          <View style={styles.aiHeader}>
            <Sparkles size={16} color={colors.tint} />
            <ThemedText style={styles.aiLabel} type="defaultSemiBold">AI insight</ThemedText>
          </View>
          <ThemedText style={styles.aiAdvice}>
            You could save <ThemedText type="defaultSemiBold">$120</ThemedText> more this month by reducing takeout frequency.
          </ThemedText>
          <View style={styles.aiActions}>
            <TouchableOpacity style={[styles.aiButton, { backgroundColor: colors.accentTint + '40' }]}>
              <ThemedText style={[styles.aiButtonText, { color: colors.tint }]}>See how</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.aiButton, { backgroundColor: colors.accentTint + '40' }]}>
              <ThemedText style={[styles.aiButtonText, { color: colors.tint }]}>Ignore</ThemedText>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Section 3: Budgets */}
        <View style={styles.sectionHeader}>
          <ThemedText type="subtitle">Budgets</ThemedText>
          <TouchableOpacity onPress={() => router.push('/budget')}>
            <ThemedText style={{ color: colors.tint }}>Manage</ThemedText>
          </TouchableOpacity>
        </View>
        <Card style={styles.sectionCard}>
          {budgets.map((budget, index) => {
            const color = getCategoryColor(budget.category);
            return (
              <View key={budget.id} style={[styles.budgetRow, index === budgets.length - 1 && { borderBottomWidth: 0 }]}>
                <View style={[styles.categoryIcon, { backgroundColor: color + '20' }]}>
                  <CategoryIcon category={budget.category} size={20} />
                </View>
                <View style={styles.budgetInfo}>
                  <ThemedText 
                    type="defaultSemiBold" 
                    numberOfLines={1} 
                    ellipsizeMode="tail"
                    style={{ marginBottom: 4 }}
                  >
                    {budget.name}
                  </ThemedText>
                  <View style={styles.budgetProgressContainer}>
                    <ThemedText type="secondary" style={styles.progressAmountText}>${budget.totalSpent}</ThemedText>
                    <View style={[styles.progressBarBg, { backgroundColor: colors.border, flex: 1, marginHorizontal: 8 }]}>
                      <View style={[styles.progressBarFill, { backgroundColor: color, width: `${Math.min(100, (budget.totalSpent / budget.limitAmount) * 100)}%` }]} />
                    </View>
                    <ThemedText type="secondary" style={styles.progressAmountText}>${budget.limitAmount}</ThemedText>
                  </View>
                </View>
              </View>
            );
          })}
          {budgets.length === 0 && (
            <View style={{ padding: 20, alignItems: 'center' }}>
              <ThemedText type="secondary">No budgets set yet</ThemedText>
            </View>
          )}
        </Card>

        {/* Section: Debts */}
        <DebtCarousel />

        {/* Section 4: Savings Goals */}
        <View style={styles.sectionHeader}>
          <ThemedText type="subtitle">Savings goals</ThemedText>
          <TouchableOpacity onPress={() => router.push('/goals' as any)}>
            <ThemedText style={{ color: colors.tint }}>+ New</ThemedText>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
          {goals.map((goal) => {
            const totalSaved = goal.totalSavedUntilPeriodInclusive ?? goal.totalSaved ?? 0;
            const targetAmount = goal.targetAmount ?? 1;
            const totalSavedInPeriod = goal.totalSavedInPeriod ?? 0;
            const baseSaved = Math.max(0, totalSaved - totalSavedInPeriod);
            
            const percent = Math.min(100, (totalSaved / targetAmount) * 100);
            const basePercent = Math.min(100, (baseSaved / targetAmount) * 100);
            const periodPercent = Math.min(100 - basePercent, (totalSavedInPeriod / targetAmount) * 100);
            
            return (
              <TouchableOpacity 
                key={goal.id} 
                onPress={() => router.push(`/saving-goal-transactions/${goal.id}`)}
                activeOpacity={0.7}
              >
                <Card style={styles.goalCard}>
                  <View style={styles.cardDecorativeCircle} />
                  <View style={styles.goalProgressContainer}>
                    <CircularProgress
                      value={basePercent}
                      radius={40}
                      duration={1000}
                      progressValueColor={colors.text}
                      activeStrokeColor={colors.tint}
                      inActiveStrokeColor={colors.border}
                      activeStrokeWidth={8}
                      inActiveStrokeWidth={8}
                      showProgressValue={false}
                      circleBackgroundColor="transparent"
                    />
                    {totalSavedInPeriod > 0 && (
                      <View style={styles.goalPeriodProgress}>
                        <CircularProgress
                          value={periodPercent}
                          radius={40}
                          duration={1000}
                          showProgressValue={false}
                          activeStrokeColor="#34C759"
                          inActiveStrokeColor="transparent"
                          activeStrokeWidth={8}
                          inActiveStrokeWidth={0}
                          circleBackgroundColor="transparent"
                          rotation={basePercent * 3.6}
                        />
                      </View>
                    )}
                    <View style={styles.circularProgressLabelContainer}>
                      <ThemedText style={styles.circularProgressValue}>{Math.round(percent)}%</ThemedText>
                      <ThemedText style={styles.circularProgressTitle}>saved</ThemedText>
                    </View>
                  </View>
                  <ThemedText type="defaultSemiBold" style={styles.goalName} numberOfLines={1}>{goal.name}</ThemedText>
                  <ThemedText type="secondary" style={styles.goalAmount}>${(totalSaved).toLocaleString()} / ${(targetAmount).toLocaleString()}</ThemedText>
                  {totalSavedInPeriod > 0 && (
                    <View style={styles.goalPeriodBadge}>
                      <ThemedText style={styles.goalPeriodText}>+${totalSavedInPeriod.toLocaleString()} this month</ThemedText>
                    </View>
                  )}
                </Card>
              </TouchableOpacity>
            );
          })}
          <Card style={[styles.addGoalCard, { borderColor: colors.border }]} variant="flat">
            <TouchableOpacity style={styles.addGoalTouchable} onPress={() => router.push('/goals' as any)}>
              <Plus size={24} color={colors.textSecondary} />
              <ThemedText type="secondary" style={{ marginTop: 8 }}>Add goal</ThemedText>
            </TouchableOpacity>
          </Card>
        </ScrollView>

        {/* Section 5: Upcoming Bills */}
        <View style={styles.sectionHeader}>
          <ThemedText type="subtitle">Upcoming bills</ThemedText>
          <TouchableOpacity onPress={() => router.push('/history')}>
            <ThemedText style={{ color: colors.tint }}>See all</ThemedText>
          </TouchableOpacity>
        </View>
        <Card style={styles.sectionCard}>
          {recurringExpenses.map((bill, index, arr) => {
            const isLast = index === arr.length - 1;
            const dueDate = new Date(bill.nextPaymentDate);
            const today = new Date();
            const diffDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            
            let urgency = `${diffDays} days`;
            let urgencyColor = colors.textSecondary;
            const categoryColor = CATEGORY_COLORS[bill.category] || colors.tint;
            
            if (diffDays === 0) {
              urgency = 'Due today';
              urgencyColor = colors.expense;
            } else if (diffDays < 0) {
              urgency = 'Overdue';
              urgencyColor = colors.expense;
            } else if (diffDays <= 3) {
              urgencyColor = '#FF9500';
            }

            return (
              <View key={bill.id} style={[styles.billRow, isLast && { borderBottomWidth: 0 }]}>
                <View style={[styles.categoryIcon, { backgroundColor: categoryColor + '20' }]}>
                  <CategoryIcon category={bill.category} size={20} />
                </View>
                <View style={styles.billInfo}>
                  <View style={styles.billMainRow}>
                    <View style={{ flex: 1 }}>
                      <ThemedText type="defaultSemiBold" numberOfLines={1} ellipsizeMode="tail">{bill.name}</ThemedText>
                      <ThemedText type="secondary">{dueDate.toLocaleDateString()}</ThemedText>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <ThemedText type="defaultSemiBold">${bill.amount}</ThemedText>
                      <View style={[styles.urgencyTag, { backgroundColor: urgencyColor + '20' }]}>
                        <ThemedText style={{ fontSize: 10, color: urgencyColor, fontWeight: '600' }}>{urgency}</ThemedText>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            );
          })}
          {recurringExpenses.length === 0 && (
            <View style={{ padding: 20, alignItems: 'center' }}>
              <ThemedText type="secondary">No upcoming bills</ThemedText>
            </View>
          )}
        </Card>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 0,
    backgroundColor: '#1a6b4a',
  },
  scrollContent: {
    paddingHorizontal: 15,
    paddingBottom: 20,
    minHeight: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  logoText: {
    fontSize: 22,
    fontWeight: '800',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  avatarButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  greetingSection: {
    marginTop: 25,
    marginBottom: 24,
  },
  greetingText: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  dateSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 14,
  },
  summaryDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#6B7A8D',
    marginHorizontal: 8,
  },
  summaryText: {
    fontSize: 14,
  },
  netWorthCard: {
    padding: 24,
    marginBottom: 20,
  },
  netWorthLabel: {
    fontSize: 14,
    opacity: 0.9,
    marginBottom: 4,
  },
  netWorthMainRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  netWorthAmount: {
    fontSize: 32,
    fontWeight: '800',
  },
  changeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 4,
  },
  changeText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 2,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  mainBudgetContainer: {
    marginBottom: 32,
    alignItems: 'center',
  },
  gaugeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  dataCardsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
    gap: 12,
  },
  dataCard: {
    width: (width - 30 - 12) / 2, // 30 is horizontal padding of container (15*2), 12 is gap
    padding: 12,
    alignItems: 'center',
    borderRadius: 16,
    overflow: 'hidden',
  },
  dataCardFull: {
    width: '100%',
    padding: 16,
    alignItems: 'center',
    borderRadius: 16,
    marginBottom: 4,
    overflow: 'hidden',
  },
  cardDecorativeCircle: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    top: -50,
    right: -50,
    backgroundColor: 'rgba(46, 204, 138, 0.08)',
    pointerEvents: 'none',
  },
  dataCardLabel: {
    fontSize: 11,
    opacity: 0.6,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dataCardValue: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  aiInsightCard: {
    marginBottom: 24,
    padding: 16,
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
  },
  aiLabel: {
    fontSize: 14,
  },
  aiAdvice: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 16,
  },
  aiActions: {
    flexDirection: 'row',
    gap: 12,
  },
  aiButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  aiButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionCard: {
    padding: 0,
  },
  budgetRow: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  categoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  budgetInfo: {
    flex: 1,
  },
  budgetProgressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  progressAmountText: {
    fontSize: 12,
    fontFamily: Fonts.rounded,
  },
  budgetMainRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressBarBg: {
    height: 6,
    borderRadius: 3,
    width: '100%',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
  },
  horizontalScroll: {
    paddingRight: 20,
    paddingBottom: 24,
    gap: 16,
  },
  circularProgressLabelContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  circularProgressValue: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  circularProgressTitle: {
    fontSize: 8,
    color: '#8E8E93',
    marginTop: -2,
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  goalCard: {
    width: 180,
    padding: 16,
    alignItems: 'center',
    overflow: 'hidden',
  },
  goalProgressContainer: {
    marginBottom: 12,
    position: 'relative',
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goalPeriodProgress: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 80,
    height: 80,
  },
  goalPeriodBadge: {
    backgroundColor: 'rgba(52, 199, 89, 0.1)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 6,
  },
  goalPeriodText: {
    fontSize: 10,
    color: '#34C759',
    fontWeight: '700',
  },
  goalEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  goalName: {
    fontSize: 15,
    marginBottom: 4,
  },
  goalAmount: {
    fontSize: 12,
  },
  addGoalCard: {
    width: 180,
    height: 205,
    borderRadius: 26,
    borderWidth: 2,
    borderStyle: 'dashed',
    padding: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addGoalTouchable: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  billRow: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  billInfo: {
    flex: 1,
  },
  billMainRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  urgencyTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 4,
  },
});
