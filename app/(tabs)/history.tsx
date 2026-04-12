import React, { useState, useCallback, useEffect } from 'react';
import { StyleSheet, View, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useNavigation } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { ChevronLeft, Search, Filter } from 'lucide-react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { GradientBackground } from '@/components/gradient-background';
import { MonthSelector } from '@/components/month-selector';
import { TransactionItem } from '@/components/transaction-item';
import { TransactionDetailModal } from '@/components/transaction-detail-modal';
import { Colors, Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { usePeriod } from '@/context/PeriodContext';
import { transactionService, TransactionResponse } from '@/services/transaction.service';
import { budgetService, Budget } from '@/services/budget.service';
import { debtService, DebtResponse } from '@/services/debt.service';
import { savingGoalService, SavingGoalResponse } from '@/services/saving-goal.service';
import { bankAccountService, BankAccountResponse } from '@/services/bank-account.service';
import { incomeService, Income } from '@/services/income.service';
import { useApiWrapper } from '@/hooks/use-api-wrapper';
import { Input } from '@/components/ui/input';

const { width } = Dimensions.get('window');

export default function HistoryScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { currentMonth, currentYear } = usePeriod();
  const { wrapApiCall } = useApiWrapper();

  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<TransactionResponse[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionResponse | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);

  // Data for the detail modal
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [debts, setDebts] = useState<DebtResponse[]>([]);
  const [savingGoals, setSavingGoals] = useState<SavingGoalResponse[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccountResponse[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);

  const headerTintColor = useThemeColor({}, 'headerText');
  const tintColor = useThemeColor({}, 'tint');

  const headerHeight = 60; // Approximate height of the header

  const fetchData = async () => {
    try {
      setLoading(true);
      const results = await wrapApiCall(
        Promise.all([
          transactionService.getTransactions(currentMonth, currentYear),
          budgetService.getBudgets(),
          debtService.getDebts(),
          savingGoalService.getGoals(),
          bankAccountService.getAccounts(),
          incomeService.getIncomes()
        ]),
        'Fetch History Error'
      );

      if (results) {
        const [transRes, budgetRes, debtRes, goalRes, accountRes, incomeRes] = results;
        setTransactions(transRes.data);
        setBudgets(budgetRes.data);
        setDebts(debtRes.data);
        setSavingGoals(goalRes.data);
        setBankAccounts(accountRes.data);
        setIncomes(incomeRes.data);
      }
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [currentMonth, currentYear])
  );

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
    });
  }, [navigation]);

  const filteredTransactions = transactions.filter(t => 
    (t.merchant?.toLowerCase().includes(searchQuery.toLowerCase()) || 
     t.description?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleTransactionPress = (transaction: TransactionResponse) => {
    console.log('[History] Transaction pressed:', transaction.id, transaction.merchant || transaction.description);
    setSelectedTransaction(transaction);
    setDetailModalVisible(true);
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
    <ThemedView style={styles.container}>
      <GradientBackground />
      <View style={{ flex: 1 }}>
        <MonthSelector />

        <View style={styles.searchContainer}>
          <Input
            placeholder="Search transactions..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            icon={<Search size={18} color={tintColor} />}
            containerStyle={styles.searchInput}
          />
        </View>

        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {loading ? (
            <ActivityIndicator size="large" color={tintColor} style={styles.loader} />
          ) : filteredTransactions.length > 0 ? (
            <View style={styles.list}>
              {filteredTransactions.map((item, index) => (
                <TransactionItem 
                  key={item.id} 
                  transaction={item} 
                  onPress={() => handleTransactionPress(item)}
                  incomeName={getIncomeName(item.incomeId)}
                  budgetName={getBudgetName(item.budgetId)}
                  debtName={getDebtName(item.debtId)}
                  savingGoalName={getSavingGoalName(item.savingGoalId)}
                  isOdd={index % 2 !== 0}
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <ThemedText type="secondary">No transactions found</ThemedText>
            </View>
          )}
          <View style={{ height: 100 }} />
        </ScrollView>
      </View>

      <TransactionDetailModal
        visible={detailModalVisible}
        onClose={() => setDetailModalVisible(false)}
        transaction={selectedTransaction}
        onEdit={() => {}}
        onSuccess={fetchData}
        getAccountName={getAccountName}
        budgets={budgets}
        debts={debts}
        savingGoals={savingGoals}
        incomes={incomes}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
  },
  scrollContent: {
    paddingHorizontal: 0,
    flexGrow: 1,
  },
  list: {
    paddingHorizontal: 0,
    gap: 0,
  },
  loader: {
    marginTop: 40,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
  },
});
