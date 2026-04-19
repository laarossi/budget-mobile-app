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
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Plus,
  Settings,
  Banknote,
  Home,
  Car,
  GraduationCap,
  Briefcase,
  HeartPulse,
  Coins,
  AlertCircle
} from 'lucide-react-native';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { debtService, DebtResponse } from '@/services/debt.service';
import { bankAccountService, BankAccountResponse } from '@/services/bank-account.service';
import { transactionService, TransactionResponse } from '@/services/transaction.service';
import { recurringExpenseService, RecurringExpenseResponse } from '@/services/recurring-expense.service';
import { MonthSelector } from '@/components/month-selector';
import { usePeriod } from '@/context/PeriodContext';
import { useError } from '@/context/ErrorContext';
import { TransactionDetailModal } from '@/components/transaction-detail-modal';
import { TransactionModal } from '@/components/transaction-modal';
import { DebtModal } from '@/components/debt-modal';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Fonts } from '@/constants/theme';
import { NotFound } from '@/components/ui/not-found';
import { TransactionDirection, TransactionStatus, DebtType, DebtTypeLabels, Status as DebtStatus, DebtStatusLabels } from '@/constants';

const { width } = Dimensions.get('window');

export default function DebtTransactionsScreen() {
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

  const [debt, setDebt] = useState<DebtResponse | null>(null);
  const [transactions, setTransactions] = useState<TransactionResponse[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccountResponse[]>([]);
  const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpenseResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionResponse | null>(null);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [isEditDebtModalVisible, setIsEditDebtModalVisible] = useState(false);

  const totalPaidUntilPeriodInclusive = debt?.totalPaidUntilPeriodInclusive ?? 0;
  const totalPaidInPeriod = debt?.totalPaidInPeriod ?? 0;
  const originalAmount = debt?.originalAmount ?? 1;

  const basePaid = Math.max(0, totalPaidUntilPeriodInclusive - totalPaidInPeriod);
  const baseProgress = (basePaid / originalAmount) * 100;
  const periodProgress = (totalPaidInPeriod / originalAmount) * 100;
  const overallProgress = (totalPaidUntilPeriodInclusive / originalAmount) * 100;

  useEffect(() => {
    fetchData();
  }, [id, currentMonth, currentYear]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [debtsRes, transRes, accountsRes, recurringRes] = await Promise.all([
        debtService.getDebts(currentMonth, currentYear),
        debtService.getDebtTransactions(id as string, currentMonth, currentYear),
        bankAccountService.getAccounts(),
        recurringExpenseService.getAll()
      ]);

      const currentDebt = debtsRes.data.find(d => d.id === id);
      setDebt(currentDebt || null);
      setTransactions(transRes.data);
      setBankAccounts(accountsRes.data);
      setRecurringExpenses(recurringRes.data);

      if (currentDebt) {
        navigation.setOptions({
          title: currentDebt.lender,
          headerSubtitle: DebtTypeLabels[currentDebt.type]
        } as any);
      }
    } catch (error: any) {
      handleError(error, 'Fetch Debt Transactions Error');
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

  const renderIcon = (type: DebtType) => {
    const size = 32;
    const color = tintColor;
    switch (type) {
      case DebtType.CREDIT_CARD: return <CreditCard size={size} color={color} />;
      case DebtType.PERSONAL_LOAN: return <Banknote size={size} color={color} />;
      case DebtType.MORTGAGE: return <Home size={size} color={color} />;
      case DebtType.CAR_LOAN: return <Car size={size} color={color} />;
      case DebtType.STUDENT_LOAN: return <GraduationCap size={size} color={color} />;
      case DebtType.LINE_OF_CREDIT: return <Briefcase size={size} color={color} />;
      case DebtType.MEDICAL: return <HeartPulse size={size} color={color} />;
      case DebtType.OTHER: return <Coins size={size} color={color} />;
      default: return <AlertCircle size={size} color={color} />;
    }
  };

  const renderTransactionItem = ({ item }: { item: TransactionResponse }) => {
    const recurringExpenseName = getRecurringExpenseName(item.recurringExpenseId);
    const displayName = item.merchant || (item.isRecurring && recurringExpenseName) || (debt?.lender || 'Debt Payment');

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

  if (loading && !debt) {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={tintColor} />
      </ThemedView>
    );
  }

  if (!debt && !loading) {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <ThemedText>Debt not found</ThemedText>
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
          <View style={[styles.debtIconContainer, { backgroundColor: tintColor + '20' }]}>
            {debt && renderIcon(debt.type)}
          </View>
          <View style={styles.debtInfoHeader}>
            <ThemedText type="title" style={styles.lenderName}>{debt?.lender || 'Unnamed Lender'}</ThemedText>
            <ThemedText type="secondary">{debt ? DebtTypeLabels[debt.type] : ''}</ThemedText>
          </View>
          <TouchableOpacity 
            style={[styles.editDebtButton, { borderColor }]}
            onPress={() => setIsEditDebtModalVisible(true)}
          >
            <Settings size={20} color={tintColor} />
          </TouchableOpacity>
        </View>

        <View style={styles.statsContainer}>
          <ThemedView style={[styles.statCard, { backgroundColor: cardBg, borderColor }]}>
            <View style={styles.statLabelRow}>
              <ThemedText type="secondary" style={styles.statLabel}>Total Paid</ThemedText>
              {totalPaidInPeriod > 0 && (
                <View style={styles.periodBadge}>
                  <View style={[styles.periodDot, { backgroundColor: '#34C759' }]} />
                  <ThemedText style={styles.periodText}>+${(totalPaidInPeriod).toLocaleString()} this month</ThemedText>
                </View>
              )}
            </View>
            <ThemedText style={styles.statValue}>${(debt?.totalPaidUntilPeriodInclusive ?? 0).toLocaleString()}</ThemedText>
            <ProgressBar 
              progress={baseProgress} 
              secondaryProgress={periodProgress}
              style={styles.progressBar}
              height={10}
            />
            <View style={styles.progressHeader}>
              <ThemedText type="secondary" style={styles.progressText}>{overallProgress.toFixed(1)}% paid</ThemedText>
              <ThemedText type="secondary" style={styles.progressText}>Remaining: ${( (debt?.originalAmount ?? 0) - (debt?.totalPaidUntilPeriodInclusive ?? 0) ).toLocaleString()}</ThemedText>
            </View>
          </ThemedView>
        </View>

        <View style={styles.transactionsHeader}>
          <ThemedText type="subtitle">Payments</ThemedText>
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
              title="No payments"
              description="No payments recorded for this period."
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
          debts={debt ? [debt] : []}
          recurringExpenseName={selectedTransaction ? getRecurringExpenseName(selectedTransaction.recurringExpenseId) : undefined}
        />
      )}

      <TransactionModal
        visible={isAddModalVisible}
        onClose={() => setIsAddModalVisible(false)}
        onSuccess={fetchData}
        initialDebtId={debt?.id}
      />

      <DebtModal
        visible={isEditDebtModalVisible}
        onClose={() => setIsEditDebtModalVisible(false)}
        onSuccess={fetchData}
        debt={debt}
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
  debtIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  debtInfoHeader: {
    flex: 1,
  },
  editDebtButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lenderName: {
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
  },
  statLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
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
  statValue: {
    fontSize: 22,
    fontFamily: Fonts.rounded,
    fontWeight: '700',
    marginBottom: 16,
  },
  progressBar: {
    marginBottom: 8,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
