import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { TransactionItem } from '@/components/transaction-item';
import { Fonts } from '@/constants/theme';
import { transactionService, TransactionResponse } from '@/services/transaction.service';
import { useError } from '@/context/ErrorContext';
import { TransactionDetailModal } from '@/components/transaction-detail-modal';

import { budgetService, Budget } from '@/services/budget.service';
import { debtService, DebtResponse } from '@/services/debt.service';
import { savingGoalService, SavingGoalResponse } from '@/services/saving-goal.service';
import { bankAccountService, BankAccountResponse } from '@/services/bank-account.service';
import { incomeService, Income } from '@/services/income.service';

export function TransactionList() {
  const router = useRouter();
  const { handleError } = useError();
  const [transactions, setTransactions] = useState<TransactionResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionResponse | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [debts, setDebts] = useState<DebtResponse[]>([]);
  const [savingGoals, setSavingGoals] = useState<SavingGoalResponse[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccountResponse[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleTransactionPress = (transaction: TransactionResponse) => {
    setSelectedTransaction(transaction);
    setDetailModalVisible(true);
  };

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const [transRes, budgetRes, debtRes, goalRes, accountRes, incomeRes] = await Promise.all([
        transactionService.getTransactions(),
        budgetService.getBudgets(),
        debtService.getDebts(),
        savingGoalService.getGoals(),
        bankAccountService.getAccounts(),
        incomeService.getIncomes()
      ]);
      setTransactions(transRes.data.slice(0, 5)); // Only show top 5 on dashboard
      setBudgets(budgetRes.data);
      setDebts(debtRes.data);
      setSavingGoals(goalRes.data);
      setBankAccounts(accountRes.data);
      setIncomes(incomeRes.data);
    } catch (error) {
      handleError(error, 'Fetch Transactions Error');
    } finally {
      setLoading(false);
    }
  };

  const getAccountName = (id: string | null) => {
    if (!id) return 'NO ACCOUNT';
    const account = bankAccounts.find(a => a.id === id);
    return account ? account.name : 'Unknown Account';
  };

  const getIncomeName = (id?: string) => {
    if (!id) return undefined;
    const income = incomes.find(i => i.id === id);
    return income ? (income.name || income.source) : undefined;
  };

  const getBudgetName = (id?: string) => {
    if (!id) return undefined;
    const budget = budgets.find(b => b.id === id);
    return budget ? budget.name : undefined;
  };

  const getDebtName = (id?: string) => {
    if (!id) return undefined;
    const debt = debts.find(d => d.id === id);
    return debt ? debt.lender : undefined;
  };

  const getSavingGoalName = (id?: string) => {
    if (!id) return undefined;
    const goal = savingGoals.find(g => g.id === id);
    return goal ? goal.name : undefined;
  };

  return (
    <Card style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>Recent Transactions</ThemedText>
        <ThemedText 
          style={styles.seeAll} 
          onPress={() => router.push('/history')}
        >
          See All
        </ThemedText>
      </View>

      <View style={styles.list}>
        {loading ? (
          <ActivityIndicator size="small" style={{ marginVertical: 20 }} />
        ) : transactions.length > 0 ? (
          transactions.map((item) => (
            <TransactionItem 
              key={item.id} 
              transaction={item} 
              onPress={() => handleTransactionPress(item)}
              incomeName={getIncomeName(item.incomeId)}
              budgetName={getBudgetName(item.budgetId)}
              debtName={getDebtName(item.debtId)}
              savingGoalName={getSavingGoalName(item.savingGoalId)}
            />
          ))
        ) : (
          <ThemedText type="secondary" style={styles.emptyText}>No recent transactions</ThemedText>
        )}
      </View>

      <TransactionDetailModal
          visible={detailModalVisible}
          onClose={() => setDetailModalVisible(false)}
          transaction={selectedTransaction}
          onEdit={() => {}}
          onSuccess={fetchTransactions}
          getAccountName={getAccountName}
          budgets={budgets}
          debts={debts}
          savingGoals={savingGoals}
          incomes={incomes}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: 'transparent',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  seeAll: {
    fontSize: 14,
    color: '#1a6b4a',
    fontWeight: '600',
    fontFamily: Fonts.rounded,
  },
  list: {
    gap: 12,
    backgroundColor: 'transparent',
  },
  emptyText: {
    textAlign: 'center',
    marginVertical: 10,
  },
});
