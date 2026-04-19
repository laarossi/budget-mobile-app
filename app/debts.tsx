import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert
} from 'react-native';
import { useLocalSearchParams, useRouter, useNavigation } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { 
  Plus, AlertCircle
} from 'lucide-react-native';
import { DebtType, Status as DebtStatus, DebtTypeLabels, DebtStatusLabels } from '@/constants';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { NotFound } from '@/components/ui/not-found';
import { debtService, DebtResponse, CreateDebtRequest, UpdateDebtRequest, DebtDeletionStrategy } from '@/services/debt.service';
import { DebtDetailModal } from '@/components/debt-detail-modal';
import { DebtModal } from '@/components/debt-modal';
import { GradientBackground } from '@/components/gradient-background';
import { DebtCard } from '@/components/debt-card';
import { bankAccountService, BankAccountResponse } from '@/services/bank-account.service';
import { MonthSelector } from '@/components/month-selector';
import { usePeriod } from '@/context/PeriodContext';
import {Fonts} from "@/constants/theme";
import {useError} from "@/context/ErrorContext";
import { DebtsSkeleton } from '@/components/ui/screen-skeletons';

const debtTypeData = Object.entries(DebtTypeLabels).map(([value, label]) => ({
  label,
  value: value as DebtType
}));

const debtStatusData = Object.entries(DebtStatusLabels).map(([value, label]) => ({
  label,
  value: value as DebtStatus
}));

export default function DebtsScreen() {
  const router = useRouter();
  const { showError, handleError } = useError();
  const { currentMonth, currentYear } = usePeriod();
  const monthName = new Date(currentYear, currentMonth - 1).toLocaleString('default', { month: 'long' });

  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState<DebtResponse | null>(null);

  const [debts, setDebts] = useState<DebtResponse[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccountResponse[]>([]);

  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [currentMonth, currentYear])
  );

  const fetchData = async () => {
    try {
      setLoading(true);
      const [debtsRes, accountsRes] = await Promise.all([
        debtService.getDebts(currentMonth, currentYear),
        bankAccountService.getAccounts()
      ]);
      
      setDebts(debtsRes.data);
      setBankAccounts(accountsRes.data);
    } catch (error) {
      handleError(error, 'Fetch Data Error');
    } finally {
      setLoading(false);
    }
  };

  const handleDebtPress = (item: DebtResponse) => {
    router.push(`/debt-transactions/${item.id}`);
  };

  const handleEditPress = (item: DebtResponse) => {
    setSelectedDebt(item);
    setDetailModalVisible(true);
  };

  const handleDeleteDebt = (id: string, lender?: string) => {
    Alert.alert(
      'Delete Debt',
      `How would you like to delete "${lender || 'this debt entry'}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete Debt and Keep Transactions',
          style: 'default',
          onPress: () => performDeleteDebt(id, 'ONLY_DEBT')
        },
        { 
          text: 'Delete Debt and Transactions of this month', 
          style: 'destructive',
          onPress: () => performDeleteDebt(id, 'DEBT_AND_CURRENT_MONTH_TRANSACTIONS')
        },
        { 
          text: 'Delete permanently', 
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Confirm Permanent Deletion',
              'This will also delete all related transactions for all months. If you want to keep them, choose "Debt and Transactions of this month" instead.',
              [
                { text: 'Cancel', style: 'cancel' },
                { 
                  text: 'Delete Everything', 
                  style: 'destructive', 
                  onPress: () => performDeleteDebt(id, 'DEBT_AND_ALL_TRANSACTIONS') 
                }
              ]
            );
          }
        }
      ]
    );
  };

  const performDeleteDebt = async (id: string, strategy: DebtDeletionStrategy) => {
    try {
      setLoading(true);
      await debtService.deleteDebt(id, strategy);
      await fetchData();
    } catch (error: any) {
      handleError(error, 'Delete Debt Error');
    } finally {
      setLoading(false);
    }
  };

  const accountDropdownData = [
    { label: 'None (Unlinked)', value: 'none' },
    ...bankAccounts.map(acc => ({ label: acc.name, value: acc.id }))
  ];

  const renderDebtItem = (item: DebtResponse) => {
    return (
      <DebtCard
        key={item.id}
        item={item}
        onPress={() => handleDebtPress(item)}
        onEditIconPress={() => handleEditPress(item)}
        onDeletePress={() => handleDeleteDebt(item.id, item.lender)}
        monthName={monthName}
      />
    );
  };

  const getAccountName = (id: string | null) => {
    if (!id) return 'None';
    const account = bankAccounts.find(acc => acc.id === id);
    return account ? account.name : 'Unknown Account';
  };

  if (loading && debts.length === 0) {
    return <DebtsSkeleton />;
  }

  return (
    <ThemedView style={styles.container}>
      <GradientBackground />
        <MonthSelector />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.sectionHeader}>
              <ThemedText type="subtitle">Your Liabilities</ThemedText>
              <TouchableOpacity
                onPress={() => {
                  setSelectedDebt(null);
                  setModalVisible(true);
                }}
                style={styles.plusButton}
              >
                <Plus size={24} color={tintColor} />
              </TouchableOpacity>
            </View>

            <View style={styles.listSection}>
              {debts.length > 0 ? (
                debts.map(item => renderDebtItem(item))
              ) : (
                <NotFound
                  icon={<AlertCircle size={48} color={useThemeColor({}, 'textSecondary')} />}
                  title="No debts recorded"
                  description="Keep track of your loans and liabilities here to manage your repayments effectively."
                  actionTitle="Add Debt"
                  onAction={() => {
                    setSelectedDebt(null);
                    setModalVisible(true);
                  }}
                />
              )}
            </View>
          </ScrollView>
          <DebtModal
            visible={modalVisible}
            onClose={() => setModalVisible(false)}
            onSuccess={fetchData}
            debt={selectedDebt}
          />

          <DebtDetailModal
            visible={detailModalVisible}
            onClose={() => setDetailModalVisible(false)}
            onEdit={() => {
              setDetailModalVisible(false);
              setModalVisible(true);
            }}
            debt={selectedDebt}
            getAccountName={getAccountName}
          />
        </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    minHeight: '100%',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 20,
  },
  plusButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  form: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 24,
    gap: 16,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: Fonts.rounded,
    marginBottom: 8,
  },
  inputContainer: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    height: 52,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontFamily: Fonts.rounded,
  },
  dropdown: {
    height: 52,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
  },
  placeholderStyle: {
    fontSize: 16,
    fontFamily: Fonts.rounded,
  },
  selectedTextStyle: {
    fontSize: 16,
    fontFamily: Fonts.rounded,
  },
  submitButton: {
    height: 52,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: Fonts.rounded,
  },
  listSection: {
    gap: 12,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 40,
  },
  debtItem: {
    padding: 16,
    marginBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'transparent',
    flex: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(201, 168, 76, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  debtInfo: {
    backgroundColor: 'transparent',
    flex: 1,
  },
  lenderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'transparent',
    marginRight: 10
  },
  lenderName: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: Fonts.rounded,
  },
  debtType: {
    fontSize: 12,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'transparent',
  },
  amountContainer: {
    alignItems: 'flex-end',
    backgroundColor: 'transparent',
  },
  amountText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  progressSection: {
    marginTop: 12,
    backgroundColor: 'transparent',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
    backgroundColor: 'transparent',
  },
  paidText: {
    fontSize: 12,
  },
  progressPercentage: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
  },
  progressBarContainer: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
  },
});
