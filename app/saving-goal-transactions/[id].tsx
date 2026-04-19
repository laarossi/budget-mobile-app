import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useNavigation } from 'expo-router';
import {
  Target,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Plus,
  Settings
} from 'lucide-react-native';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { savingGoalService, SavingGoalResponse } from '@/services/saving-goal.service';
import { bankAccountService, BankAccountResponse } from '@/services/bank-account.service';
import { TransactionDirection, TransactionStatus } from '@/constants';
import { transactionService, TransactionResponse } from '@/services/transaction.service';
import { recurringExpenseService, RecurringExpenseResponse } from '@/services/recurring-expense.service';
import { MonthSelector } from '@/components/month-selector';
import { usePeriod } from '@/context/PeriodContext';
import { useError } from '@/context/ErrorContext';
import { TransactionDetailModal } from '@/components/transaction-detail-modal';
import { TransactionModal } from '@/components/transaction-modal';
import { SavingGoalModal } from '@/components/saving-goal-modal';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Fonts } from '@/constants/theme';
import { NotFound } from '@/components/ui/not-found';

const { width } = Dimensions.get('window');

export default function SavingGoalTransactionsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const navigation = useNavigation();
  const { currentMonth, currentYear, setPeriod } = usePeriod();
  const { handleError } = useError();

  const tintColor = useThemeColor({}, 'tint');
  const backgroundColor = useThemeColor({}, 'background');
  const cardBg = useThemeColor({}, 'surface');
  const borderColor = useThemeColor({}, 'border');
  const successColor = useThemeColor({}, 'income');
  const expenseColor = useThemeColor({}, 'expense');

  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const incomeSecondary = useThemeColor({}, 'income');

  const [goal, setGoal] = useState<SavingGoalResponse | null>(null);
  const [transactions, setTransactions] = useState<TransactionResponse[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccountResponse[]>([]);
  const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpenseResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionResponse | null>(null);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [isEditGoalModalVisible, setIsEditGoalModalVisible] = useState(false);

  const totalSavedUntilPeriodInclusive = goal?.totalSavedUntilPeriodInclusive ?? 0;
  const totalSavedInPeriod = goal?.totalSavedInPeriod ?? 0;
  const targetAmount = goal?.targetAmount ?? 1;

  const baseSaved = Math.max(0, totalSavedUntilPeriodInclusive - totalSavedInPeriod);
  const baseProgress = (baseSaved / targetAmount) * 100;
  const periodProgress = (totalSavedInPeriod / targetAmount) * 100;
  const overallProgress = (totalSavedUntilPeriodInclusive / targetAmount) * 100;

  useEffect(() => {
    fetchData();
  }, [id, currentMonth, currentYear]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [goalsRes, transRes, accountsRes, recurringRes] = await Promise.all([
        savingGoalService.getGoals(currentMonth, currentYear),
        savingGoalService.getSavingGoalTransactions(id as string, currentMonth, currentYear),
        bankAccountService.getAccounts(),
        recurringExpenseService.getAll()
      ]);

      const currentGoal = goalsRes.data.find(g => g.id === id);
      setGoal(currentGoal || null);
      setTransactions(transRes.data);
      setBankAccounts(accountsRes.data);
      setRecurringExpenses(recurringRes.data);

      if (currentGoal) {
        navigation.setOptions({
          title: currentGoal.name,
          headerSubtitle: 'Saving Goal'
        } as any);
      }
    } catch (error: any) {
      handleError(error, 'Fetch Goal Transactions Error');
    } finally {
      setLoading(false);
    }
  };

  const handleMonthChange = (month: number, year: number) => {
    setPeriod(month, year);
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

  const renderTransactionItem = ({ item }: { item: TransactionResponse }) => {
    const recurringExpenseName = getRecurringExpenseName(item.recurringExpenseId);
    const displayName = item.merchant || (item.isRecurring && recurringExpenseName) || (goal?.name || 'Goal Contribution');

    return (
      <TouchableOpacity
        style={[styles.transactionItem, { borderBottomColor: borderColor }]}
        onPress={() => {
          setSelectedTransaction(item);
          setIsDetailModalVisible(true);
        }}
      >
        <View style={[styles.iconContainer, { backgroundColor: item.direction === TransactionDirection.INFLOW ? successColor + '20' : expenseColor + '20' }]}>
          {item.direction === TransactionDirection.INFLOW ? (
            <ArrowDownRight size={20} color={successColor} />
          ) : (
            <ArrowUpRight size={20} color={expenseColor} />
          )}
        </View>
        <View style={styles.transactionInfo}>
          <ThemedText style={styles.merchantText} numberOfLines={1}>{displayName}</ThemedText>
          <ThemedText type="secondary" style={styles.accountText}>{getAccountName(item.bankAccountId)}</ThemedText>
        </View>
        <View style={styles.amountContainer}>
          <ThemedText style={[styles.amountText, { color: item.direction === TransactionDirection.INFLOW ? successColor : expenseColor }]}>
            {item.direction === TransactionDirection.INFLOW ? '+' : '-'}${item.amount.toLocaleString()}
          </ThemedText>
          <ThemedText type="secondary" style={styles.dateText}>{formatDate(item.date)}</ThemedText>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading && !goal) {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={tintColor} />
      </ThemedView>
    );
  }

  if (!goal && !loading) {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <ThemedText>Saving Goal not found</ThemedText>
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
        
        <View style={styles.header}>
          <View style={[styles.goalIconContainer, { backgroundColor: tintColor + '20' }]}>
            <Target size={32} color={tintColor} />
          </View>
          <View style={styles.goalInfo}>
            <ThemedText type="title" style={styles.goalName}>{goal?.name}</ThemedText>
            <ThemedText type="secondary">Target: ${(goal?.targetAmount ?? 0).toLocaleString()}</ThemedText>
          </View>
          <TouchableOpacity 
            style={[styles.editGoalButton, { borderColor }]}
            onPress={() => setIsEditGoalModalVisible(true)}
          >
            <Settings size={20} color={tintColor} />
          </TouchableOpacity>
        </View>

        <View style={styles.statsContainer}>
          <ThemedView style={[styles.statCard, { backgroundColor: cardBg, borderColor }]}>
            <ThemedText type="secondary" style={styles.statLabel}>Current Saved</ThemedText>
            <View style={styles.statValueRow}>
              <ThemedText style={styles.statValue}>${(goal?.totalSavedUntilPeriodInclusive ?? 0).toLocaleString()}</ThemedText>
              {totalSavedInPeriod > 0 && (
                <View style={styles.periodBadge}>
                  <View style={[styles.periodDot, { backgroundColor: '#34C759' }]} />
                  <ThemedText style={styles.periodText}>+${(totalSavedInPeriod).toLocaleString()} this month</ThemedText>
                </View>
              )}
            </View>
            <ProgressBar 
              progress={baseProgress} 
              secondaryProgress={periodProgress}
              style={styles.progressBar}
              height={10}
            />
            <View style={styles.progressFooter}>
              <ThemedText type="secondary" style={styles.progressText}>{overallProgress.toFixed(1)}% reached</ThemedText>
              <ThemedText type="secondary" style={styles.progressText}>
                ${Math.max(0, targetAmount - totalSavedUntilPeriodInclusive).toLocaleString()} left
              </ThemedText>
            </View>
          </ThemedView>
        </View>

        <View style={styles.transactionsHeader}>
          <ThemedText type="subtitle">Transactions</ThemedText>
          <TouchableOpacity 
            style={[styles.addButton, { backgroundColor: tintColor }]}
            onPress={() => setIsAddModalVisible(true)}
          >
            <Plus size={20} color="#FFF" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={transactions}
          renderItem={renderTransactionItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <NotFound
              icon={<TrendingUp size={48} color={useThemeColor({}, 'textSecondary')} />}
              title="No transactions"
              description="No transactions for this period"
            />
          }
          refreshing={loading}
          onRefresh={fetchData}
        />
      </View>

      {selectedTransaction && (
        <TransactionDetailModal
          visible={isDetailModalVisible}
          transaction={selectedTransaction}
          onClose={() => {
            setIsDetailModalVisible(false);
            setSelectedTransaction(null);
          }}
          onEdit={() => {}}
          onSuccess={fetchData}
          getAccountName={getAccountName}
          savingGoals={goal ? [goal] : []}
          recurringExpenseName={selectedTransaction ? getRecurringExpenseName(selectedTransaction.recurringExpenseId) : undefined}
        />
      )}

      <TransactionModal
        visible={isAddModalVisible}
        onClose={() => setIsAddModalVisible(false)}
        onSuccess={fetchData}
        initialSavingGoalId={goal?.id}
      />

      <SavingGoalModal
        visible={isEditGoalModalVisible}
        onClose={() => setIsEditGoalModalVisible(false)}
        onSuccess={fetchData}
        goal={goal}
      />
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
    padding: 20,
    alignItems: 'center',
  },
  goalIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  goalInfo: {
    flex: 1,
  },
  editGoalButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goalName: {
    fontFamily: Fonts.rounded,
    fontSize: 24,
    fontWeight: '700',
  },
  statsContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statCard: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
  },
  statLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  statValue: {
    fontSize: 22,
    fontFamily: Fonts.rounded,
    fontWeight: '700',
  },
  statValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  periodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(52, 199, 89, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  periodDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  periodText: {
    fontSize: 12,
    color: '#34C759',
    fontWeight: '600',
  },
  progressBar: {
    marginBottom: 8,
  },
  progressFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 12,
  },
  transactionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingBottom: 40,
  },
  transactionItem: {
    flexDirection: 'row',
    padding: 16,
    marginHorizontal: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  merchantText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  accountText: {
    fontSize: 13,
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 60,
  },
  emptyText: {
    marginTop: 16,
    textAlign: 'center',
  },
});
