import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  AlertCircle,
  Repeat,
} from 'lucide-react-native';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { GradientBackground } from '@/components/gradient-background';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { transactionService, TransactionResponse } from '@/services/transaction.service';
import { bankAccountService, BankAccountResponse } from '@/services/bank-account.service';
import { budgetService, Budget } from '@/services/budget.service';
import { debtService, DebtResponse } from '@/services/debt.service';
import { savingGoalService, SavingGoalResponse } from '@/services/saving-goal.service';
import { incomeService, Income } from '@/services/income.service';
import { useError } from '@/context/ErrorContext';
import { TransactionModal } from '@/components/transaction-modal';
import { TransactionDetailModal } from '@/components/transaction-detail-modal';
import { DebtPaymentModal } from '@/components/debt-payment-modal';
import { SavingContributionModal } from '@/components/saving-contribution-modal';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { NotFound } from '@/components/ui/not-found';
import { TransactionDirection, IncomeSourceTypeLabels, IncomeSourceType } from "@/constants";
import { usePeriod } from '@/context/PeriodContext';
import { MonthSelector } from '@/components/month-selector';

export default function HistoryScreen() {
  const { handleError } = useError();
  const { currentMonth, currentYear } = usePeriod();
  const cardBg = useThemeColor({}, 'surface');
  const surfaceColor = useThemeColor({}, 'surface');
  const elevatedColor = useThemeColor({}, 'elevated');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const incomeColor = useThemeColor({}, 'income');
  const expenseColor = useThemeColor({}, 'expense');
  const textColor = useThemeColor({}, 'text');

  const [transactions, setTransactions] = useState<TransactionResponse[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccountResponse[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [debts, setDebts] = useState<DebtResponse[]>([]);
  const [savingGoals, setSavingGoals] = useState<SavingGoalResponse[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [transactionModalVisible, setTransactionModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionResponse | null>(null);
  
  const [debtModalVisible, setDebtModalVisible] = useState(false);
  const [savingModalVisible, setSavingModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [currentMonth, currentYear])
  );

  const fetchData = async () => {
    try {
      setLoading(true);
      const [transRes, accountsRes, budgetsRes, debtsRes, goalsRes, incomesRes] = await Promise.all([
        transactionService.getTransactions(currentMonth, currentYear),
        bankAccountService.getAccounts(),
        budgetService.getBudgets(currentMonth, currentYear),
        debtService.getDebts(currentMonth, currentYear),
        savingGoalService.getGoals(),
        incomeService.getIncomes()
      ]);

      setTransactions(transRes.data);
      setBankAccounts(accountsRes.data);
      setBudgets(budgetsRes.data);
      setDebts(debtsRes.data);
      setSavingGoals(goalsRes.data);
      setIncomes(incomesRes.data);
    } catch (error) {
      handleError(error, 'Fetch History Error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await transactionService.deleteTransaction(id);
              fetchData();
            } catch (error) {
              handleError(error, 'Delete Transaction Error');
            }
          },
        },
      ]
    );
  };

  const getAccountName = (id: string | null) => {
    if (!id) return 'NO ACCOUNT';
    const account = bankAccounts.find(a => a.id === id);
    return account ? account.name : 'Unknown Account';
  };

  const getContext = (transaction: TransactionResponse) => {
    if (transaction.budgetId) {
      const budget = budgets.find(b => b.id === transaction.budgetId);
      return budget ? `Budget: ${budget.name}` : 'Budget';
    }
    
    if (transaction.debtId) {
      const debt = debts.find(d => d.id === transaction.debtId);
      return debt ? `Debt: ${debt.lender || 'Unnamed'}` : 'Debt';
    }
    
    if (transaction.savingGoalId) {
      const goal = savingGoals.find(g => g.id === transaction.savingGoalId);
      return goal ? `Saving: ${goal.name}` : 'Saving';
    }

    if (transaction.incomeId) {
      const income = incomes.find(i => i.id === transaction.incomeId);
      return income ? `Income: ${income.name || IncomeSourceTypeLabels[income.source as IncomeSourceType] || income.source}` : 'Income';
    }
    
    return null;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const renderTransactionRow = (transaction: TransactionResponse, index: number) => {
    const isOutflow = transaction.direction === TransactionDirection.OUTFLOW;
    const isEven = index % 2 === 0;
    const isLast = index === transactions.length - 1;

    return (
      <View
        key={transaction.id}
        style={[
          styles.transactionRowContainer,
          { 
            backgroundColor: isEven ? surfaceColor + 'CC' : elevatedColor + 'CC', 
            borderBottomWidth: isLast ? 0 : 1 
          }
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => {
            setSelectedTransaction(transaction);
            setDetailModalVisible(true);
          }}
          style={styles.transactionRow}
        >
          <View style={styles.detailsContainer}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <ThemedText numberOfLines={1} ellipsizeMode="tail" style={styles.merchantText}>
                {transaction.merchant}
              </ThemedText>
              {transaction.isRecurring && (
                  <View style={{flexDirection: 'row', alignItems: 'center', gap: 4}}>
                    <Repeat size={12} color={secondaryTextColor}/>
                    <ThemedText style={[styles.secondaryText, {fontSize: 11}]}>
                      Recurring payment
                    </ThemedText>
                  </View>
              )}
            </View>
            <ThemedText numberOfLines={1} ellipsizeMode="tail" style={styles.secondaryText}>
              {getAccountName(transaction.bankAccountId)}
            </ThemedText>
            {getContext(transaction) && (
              <ThemedText numberOfLines={1} ellipsizeMode="tail" style={styles.secondaryText}>
                {getContext(transaction)}
              </ThemedText>
            )}
          </View>
          
          <View style={styles.amountContainer}>
            <ThemedText 
              numberOfLines={1} 
              style={[
                styles.amountText, 
                { color: isOutflow ? expenseColor : incomeColor }
              ]}
            >
              {isOutflow ? '-' : '+'}{transaction.currency === 'USD' ? '$' : ''}{transaction.amount.toLocaleString()}
            </ThemedText>
            <ThemedText style={styles.dateText}>
              {formatDate(transaction.date)}
            </ThemedText>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading && transactions.length === 0) {
    return (
      <ThemedView style={styles.center}>
        <ActivityIndicator size="large" color={tintColor} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={{ flex: 0 }}>
        <MonthSelector />
      </SafeAreaView>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <ActivityIndicator animating={loading} color={tintColor} />
        }
      >
        <GradientBackground />
        <SafeAreaView />
        <View style={styles.header}>
          <ThemedText type="secondary" style={styles.subtitle}>Transaction History</ThemedText>
          <ThemedText type="title" style={styles.title}>All Activities</ThemedText>
        </View>

        {transactions.length === 0 ? (
          <NotFound
            icon={<AlertCircle size={48} color={secondaryTextColor} />}
            title="No transactions found"
            description="You don't have any recorded activities for this period. Start by adding your first transaction!"
            style={{ marginTop: 40 }}
          />
        ) : (
          <View style={styles.transactionList}>
            {transactions.map((t, i) => renderTransactionRow(t, i))}
          </View>
        )}
      </ScrollView>

      <TransactionDetailModal
        visible={detailModalVisible}
        onClose={() => setDetailModalVisible(false)}
        onEdit={() => {
          setDetailModalVisible(false);
          setTransactionModalVisible(true);
        }}
        onSuccess={fetchData}
        transaction={selectedTransaction}
        getAccountName={getAccountName}
        budgets={budgets}
        debts={debts}
        savingGoals={savingGoals}
        incomes={incomes}
      />

      <TransactionModal
        visible={transactionModalVisible}
        onClose={() => {
          setTransactionModalVisible(false);
          setSelectedTransaction(null);
        }}
        onSuccess={fetchData}
        transaction={selectedTransaction}
      />

      {selectedTransaction && (
        <>
          <DebtPaymentModal
            visible={debtModalVisible}
            onClose={() => {
              setDebtModalVisible(false);
              setSelectedTransaction(null);
            }}
            onSuccess={fetchData}
            transaction={selectedTransaction}
          />
          <SavingContributionModal
            visible={savingModalVisible}
            onClose={() => {
              setSavingModalVisible(false);
              setSelectedTransaction(null);
            }}
            onSuccess={fetchData}
            transaction={selectedTransaction}
          />
        </>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: 10,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: Fonts.rounded,
    opacity: 0.6,
  },
  title: {
    fontSize: 28,
    fontFamily: Fonts.rounded,
    fontWeight: '800',
  },
  scrollContent: {
    paddingHorizontal: 15,
    paddingBottom: 100,
    minHeight: '100%',
  },
  transactionList: {
    marginTop: 10,
    borderRadius: 12,
    overflow: 'hidden',
  },
  transactionRowContainer: {
    borderBottomColor: 'rgba(0,0,0,0.05)',
    marginBottom: 0,
    overflow: 'hidden',
  },
  transactionRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailsContainer: {
    flex: 1,
    marginRight: 10,
  },
  amountContainer: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  merchantText: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
    marginBottom: 2,
  },
  secondaryText: {
    fontSize: 13,
    opacity: 0.6,
    fontFamily: Fonts.rounded,
  },
  amountText: {
    fontSize: 16,
    fontWeight: '800',
    fontFamily: Fonts.rounded,
  },
  dateText: {
    fontSize: 11,
    opacity: 0.5,
    fontFamily: Fonts.rounded,
    marginTop: 2,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
    width: Dimensions.get('window').width - 40,
  },
  emptyText: {
    fontSize: 16,
    fontFamily: Fonts.rounded,
  },
});
