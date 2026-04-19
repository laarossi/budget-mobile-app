import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useNavigation } from '@react-navigation/native';
import { useFocusEffect } from '@react-navigation/native';
import {
  ChevronLeft,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  X,
  AlertCircle,
} from 'lucide-react-native';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { budgetService, Budget } from '@/services/budget.service';
import { transactionService, TransactionResponse } from '@/services/transaction.service';
import { recurringExpenseService, RecurringExpenseResponse } from '@/services/recurring-expense.service';
import { useError } from '@/context/ErrorContext';
import { Card } from '@/components/ui/card';
import { MonthSelector } from '@/components/month-selector';
import { NotFound } from '@/components/ui/not-found';
import { TransactionDetailModal } from '@/components/transaction-detail-modal';
import { bankAccountService, BankAccountResponse } from '@/services/bank-account.service';
import {TransactionDirection} from "@/constants";
import { usePeriod } from '@/context/PeriodContext';
import { BudgetSelect } from '@/components/ui/special-selects/BudgetSelect';

export default function BudgetTransactionsScreen() {
  const { id, month, year } = useLocalSearchParams<{ id: string, month?: string, year?: string }>();
  const router = useRouter();
  const navigation = useNavigation();
  const { handleError } = useError();
  const { currentMonth, currentYear, setPeriod } = usePeriod();

  const backgroundColor = useThemeColor({}, 'background');
  const tintColor = useThemeColor({}, 'tint');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const incomeColor = useThemeColor({}, 'income');
  const expenseColor = useThemeColor({}, 'expense');
  const [budget, setBudget] = useState<Budget | null>(null);
  const [transactions, setTransactions] = useState<TransactionResponse[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccountResponse[]>([]);
  const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpenseResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionResponse | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  // Sync route params with PeriodContext
  useEffect(() => {
    if (month && year) {
      const m = parseInt(month);
      const y = parseInt(year);
      if (m !== currentMonth || y !== currentYear) {
        setPeriod(m, y);
      }
    }
  }, [month, year]); // Removed currentMonth, currentYear, setPeriod from dependencies to avoid loop/reversion

  const handleMonthChange = (newMonth: number, newYear: number) => {
    setPeriod(newMonth, newYear);
    router.setParams({ month: newMonth.toString(), year: newYear.toString() });
  };

  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [id, currentMonth, currentYear]);

  useFocusEffect(
    useCallback(() => {
      if (id) {
        fetchData();
      }
    }, [id])
  );

  useEffect(() => {
    // navigation.setOptions({
    //   title: 'Budget Details',
    //   headerSubtitle: 'View Transactions'
    // });
  }, [navigation]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [budgetRes, transRes, accountsRes, recurringRes] = await Promise.all([
        budgetService.getBudget(id as string, currentMonth, currentYear),
        budgetService.getBudgetTransactions(id as string, currentMonth, currentYear),
        bankAccountService.getAccounts(),
        recurringExpenseService.getAll()
      ]);

      setBudget(budgetRes.data);
      setTransactions(transRes.data);
      setBankAccounts(accountsRes.data);
      setRecurringExpenses(recurringRes.data);

      if (budgetRes.data) {
        navigation.setOptions({
          title: budgetRes.data.category,
          headerSubtitle: 'Budget Category'
        } as any);
      }
    } catch (error: any) {
      if (error?.code === 'budget_not_found') {
        setBudget(null);
        setTransactions([]);
        // We still need bank accounts for creating transactions if user wants to
        try {
          const accountsRes = await bankAccountService.getAccounts();
          setBankAccounts(accountsRes.data);
        } catch (accountError) {
          console.error('Failed to fetch accounts in error fallback', accountError);
        }
      } else {
        handleError(error, 'Fetch Budget Transactions Error');
      }
    } finally {
      setLoading(false);
    }
  };

  const getAccountName = (accountId: string | null) => {
    if (!accountId) return 'Manual Entry';
    const account = bankAccounts.find(a => a.id === accountId);
    return account ? account.name : 'Unknown Account';
  };

  const getRecurringExpenseName = (recurringId?: string) => {
    if (!recurringId) return undefined;
    const expense = recurringExpenses.find(e => e.id === recurringId);
    return expense ? expense.name : undefined;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading && !budget) {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={tintColor} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={[styles.container, { backgroundColor }]}>
      <View style={{ flex: 1 }}>
        <MonthSelector 
          month={currentMonth} 
          year={currentYear} 
          onChange={handleMonthChange} 
        />
        <ThemedView style={styles.header}>
          <View style={styles.headerTitleContainer}>
            <ThemedText style={styles.headerTitle}>{budget?.name || 'Budget Not Found'}</ThemedText>
          </View>
        </ThemedView>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {!budget && !loading && (
            <ThemedText style={{ textAlign: 'center', marginBottom: 20, color: secondaryTextColor }}>
              No budget defined for this period.
            </ThemedText>
          )}
          {budget && (
            <Card style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <View>
                  <ThemedText type="secondary" style={styles.summaryLabel}>Total Spent</ThemedText>
                  <ThemedText style={[styles.summaryValue, { color: expenseColor }]}>
                    ${budget.totalSpent.toLocaleString()}
                  </ThemedText>
                </View>
                <View style={styles.summaryDivider} />
                <View>
                  <ThemedText type="secondary" style={styles.summaryLabel}>Budget Limit</ThemedText>
                  <ThemedText style={styles.summaryValue}>
                    ${budget.limitAmount.toLocaleString()}
                  </ThemedText>
                </View>
              </View>
            </Card>
          )}

          <ThemedText style={styles.sectionTitle}>Transactions</ThemedText>

          {transactions.length === 0 ? (
            <NotFound
              icon={<AlertCircle size={48} color={useThemeColor({}, 'textSecondary')} />}
              title="No transactions found"
              description="There are no transactions recorded for this budget category in the selected period."
              style={{ marginTop: 20 }}
            />
          ) : (
            transactions.map((transaction) => {
              const recurringExpenseName = getRecurringExpenseName(transaction.recurringExpenseId);
              const displayName = transaction.merchant || (transaction.isRecurring && recurringExpenseName) || (budget?.name || 'Budget Expense');
              
              return (
                <Card key={transaction.id} style={styles.transactionCard}>
                  <TouchableOpacity 
                    onPress={() => {
                      setSelectedTransaction(transaction);
                      setDetailModalVisible(true);
                    }}
                    activeOpacity={0.7}
                  >
                    <View style={styles.transactionContent}>
                      <View style={[styles.iconContainer, { backgroundColor: transaction.direction === TransactionDirection.INFLOW ? incomeColor + '20' : expenseColor + '20' }]}>
                        {transaction.direction === TransactionDirection.INFLOW ? (
                          <TrendingUp size={20} color={incomeColor} />
                        ) : (
                          <TrendingDown size={20} color={expenseColor} />
                        )}
                      </View>
                      
                      <View style={styles.transactionInfo}>
                        <ThemedText numberOfLines={1} ellipsizeMode="tail" style={styles.merchantText}>{displayName}</ThemedText>
                        <View style={styles.transactionMeta}>
                          <Calendar size={12} color={secondaryTextColor} />
                          <ThemedText numberOfLines={1} ellipsizeMode="tail" style={[styles.metaText, { color: secondaryTextColor }]}>
                            {formatDate(transaction.date)}
                          </ThemedText>
                        </View>
                      </View>

                      <ThemedText style={[
                        styles.amountText,
                        { color: transaction.direction === TransactionDirection.INFLOW ? incomeColor : expenseColor }
                      ]}>
                        {transaction.direction === TransactionDirection.INFLOW ? '+' : '-'}${transaction.amount.toFixed(2)}
                      </ThemedText>
                    </View>
                  </TouchableOpacity>
                </Card>
              );
            })
          )}
        </ScrollView>
        <TransactionDetailModal
          visible={detailModalVisible}
          onClose={() => setDetailModalVisible(false)}
          onEdit={() => {
            setDetailModalVisible(false);
            // In a real app, we might navigate to an edit screen or open TransactionModal
            console.log('Edit transaction:', selectedTransaction?.id);
          }}
          onSuccess={fetchData}
          transaction={selectedTransaction}
          getAccountName={getAccountName}
          budgets={budget ? [budget] : []}
          recurringExpenseName={selectedTransaction ? getRecurringExpenseName(selectedTransaction.recurringExpenseId) : undefined}
        />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitleContainer: {
    flex: 1,
  },
  budgetSelectContainer: {
    marginBottom: 0,
  },
  budgetSelect: {
    height: 48,
    borderRadius: 24,
    paddingHorizontal: 16,
    borderWidth: 0,
    backgroundColor: 'transparent',
  },
  budgetSelectedText: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerTitle: {
    marginTop: 15,
    fontSize: 25,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
    paddingHorizontal: 16,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 12,
    fontFamily: Fonts.rounded,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  summaryCard: {
    padding: 20,
    marginBottom: 24,
    borderRadius: 24,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  summaryLabel: {
    fontSize: 13,
    marginBottom: 4,
    textAlign: 'center',
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
    marginBottom: 16,
    marginLeft: 4,
  },
  transactionCard: {
    marginBottom: 12,
    padding: 12,
    borderRadius: 18,
  },
  transactionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  merchantText: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
    marginBottom: 2,
  },
  transactionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaText: {
    fontSize: 12,
    marginLeft: 4,
    fontFamily: Fonts.rounded,
  },
  amountText: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 15,
    fontFamily: Fonts.rounded,
    textAlign: 'center',
  },
});
