import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useError } from '@/context/ErrorContext';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { 
  ChevronLeft, 
  Plus, 
  Trash2, 
  Edit2, 
  Calendar, 
  DollarSign, 
  Repeat,
  Clock,
  AlertCircle
} from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';
import { Card } from '@/components/ui/card';
import { NotFound } from '@/components/ui/not-found';
import { recurringExpenseService, RecurringExpenseResponse, RecurringExpenseDeletionStrategy } from '@/services/recurring-expense.service';
import { CategoryIcon } from '@/components/category-icon';
import { RecurringExpenseModal } from '@/components/recurring-expense-modal';
import { GradientBackground } from '@/components/gradient-background';
import { PeriodLabels, ExpenseCategoryLabels } from '@/constants';

export default function RecurringExpensesScreen() {
  const [expenses, setExpenses] = useState<RecurringExpenseResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingExpense, setEditingExpense] = useState<RecurringExpenseResponse | undefined>(undefined);

  const router = useRouter();
  const { handleError } = useError();

  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const expenseColor = useThemeColor({}, 'expense');

  useFocusEffect(
    useCallback(() => {
      fetchExpenses();
    }, [])
  );

  const fetchExpenses = async () => {
    try {
      const response = await recurringExpenseService.getAll();
      setExpenses(response.data);
    } catch (error) {
      handleError(error, 'Fetch Recurring Expenses Error');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (expense: RecurringExpenseResponse) => {
    setEditingExpense(expense);
    setModalVisible(true);
  };

  const handleDelete = (id: string, name: string) => {
    Alert.alert(
      'Delete Recurring Expense',
      `How would you like to delete "${name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete Expense and Keep Transactions',
          style: 'default',
          onPress: () => performDelete(id, 'ONLY_RECURRING')
        },
        { 
          text: 'Delete Expense and Transactions of this month', 
          style: 'destructive',
          onPress: () => performDelete(id, 'RECURRING_AND_CURRENT_MONTH_TRANSACTIONS')
        },
        { 
          text: 'Delete permanently', 
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Confirm Permanent Deletion',
              'This will also delete all related transactions for all months. If you want to keep them, choose "Expense and Transactions of this month" instead.',
              [
                { text: 'Cancel', style: 'cancel' },
                { 
                  text: 'Delete Everything', 
                  style: 'destructive', 
                  onPress: () => performDelete(id, 'RECURRING_AND_ALL_TRANSACTIONS') 
                }
              ]
            );
          }
        }
      ]
    );
  };

  const performDelete = async (id: string, strategy: RecurringExpenseDeletionStrategy) => {
    try {
      setLoading(true);
      await recurringExpenseService.delete(id, strategy);
      await fetchExpenses();
    } catch (error) {
      handleError(error, 'Delete Recurring Expense Error');
    } finally {
      setLoading(false);
    }
  };

  const handleModalSuccess = () => {
    setModalVisible(false);
    setEditingExpense(undefined);
    fetchExpenses();
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  return (
    <ThemedView style={styles.container}>
      <GradientBackground />
      <View style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ChevronLeft size={28} color={textColor} />
          </TouchableOpacity>
          <ThemedText style={styles.headerTitle}>Recurring Expenses</ThemedText>
          <TouchableOpacity 
            onPress={() => {
              setEditingExpense(undefined);
              setModalVisible(true);
            }} 
            style={[styles.addButton, { backgroundColor: tintColor }]}
          >
            <Plus size={24} color="white" />
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={tintColor} />
          </View>
        ) : (
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {expenses.length === 0 ? (
              <NotFound
                icon={<AlertCircle size={48} color={useThemeColor({}, 'textSecondary')} />}
                title="No recurring expenses found"
                description="Manage your subscriptions and regular bills in one place."
                actionTitle="Add Expense"
                onAction={() => {
                  setEditingExpense(undefined);
                  setModalVisible(true);
                }}
              />
            ) : (
              expenses.map((expense) => (
                <Card key={expense.id} style={styles.expenseCard}>
                  <View style={styles.cardHeader}>
                    <View style={styles.iconContainer}>
                      <CategoryIcon category={expense.category} size={24} color={tintColor} />
                    </View>
                    <View style={styles.nameContainer}>
                      <ThemedText style={styles.expenseName}>{expense.name}</ThemedText>
                      <ThemedText style={[styles.expenseCategory, { color: textSecondaryColor }]}>
                        {ExpenseCategoryLabels[expense.category]}
                      </ThemedText>
                    </View>
                    <ThemedText style={[styles.expenseAmount, { color: expenseColor }]}>
                      -${expense.amount.toFixed(2)}
                    </ThemedText>
                  </View>

                  <View style={[styles.divider, { backgroundColor: borderColor }]} />

                  <View style={styles.cardFooter}>
                    <View style={styles.detailsRow}>
                      <View style={styles.detailItem}>
                        <Clock size={14} color={textSecondaryColor} />
                        <ThemedText style={[styles.detailText, { color: textSecondaryColor }]}>
                          {PeriodLabels[expense.frequency]}
                        </ThemedText>
                      </View>
                      <View style={styles.detailItem}>
                        <Calendar size={14} color={textSecondaryColor} />
                        <ThemedText style={[styles.detailText, { color: textSecondaryColor }]}>
                          Next: {formatDate(expense.nextPaymentDate)}
                        </ThemedText>
                      </View>
                    </View>

                    <View style={styles.actionButtons}>
                      <TouchableOpacity 
                        onPress={() => handleEdit(expense)}
                        style={[styles.actionButton, { backgroundColor: surfaceColor, borderColor }]}
                      >
                        <Edit2 size={18} color={tintColor} />
                      </TouchableOpacity>
                      <TouchableOpacity 
                        onPress={() => handleDelete(expense.id, expense.name)}
                        style={[styles.actionButton, { backgroundColor: surfaceColor, borderColor }]}
                      >
                        <Trash2 size={18} color={expenseColor} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </Card>
              ))
            )}
          </ScrollView>
        )}
      </View>

      <RecurringExpenseModal 
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          setEditingExpense(undefined);
        }}
        onSuccess={handleModalSuccess}
        expense={editingExpense}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
    minHeight: '100%',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
  },
  emptyText: {
    marginTop: 15,
    fontSize: 16,
    fontFamily: Fonts.rounded,
  },
  expenseCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 20,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.03)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  nameContainer: {
    flex: 1,
  },
  expenseName: {
    fontSize: 17,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
    marginBottom: 2,
  },
  expenseCategory: {
    fontSize: 13,
    fontFamily: Fonts.rounded,
    textTransform: 'capitalize',
  },
  expenseAmount: {
    fontSize: 18,
    fontWeight: '800',
    fontFamily: Fonts.rounded,
  },
  divider: {
    height: 1,
    marginVertical: 12,
    opacity: 0.5,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailsRow: {
    flex: 1,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailText: {
    fontSize: 12,
    marginLeft: 6,
    fontFamily: Fonts.rounded,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
