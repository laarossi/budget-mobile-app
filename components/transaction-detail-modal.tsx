import React from 'react';
import {
  StyleSheet,
  View,
  Modal,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import { X, Edit2, Landmark, TrendingUp, TrendingDown, Calendar, Tag, FileText, DollarSign, Target, PieChart, Trash2, Repeat } from 'lucide-react-native';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Fonts } from '@/constants/theme';
import { transactionService, TransactionResponse } from '@/services/transaction.service';
import { TransactionDirection, TransactionStatusLabels, IncomeSourceTypeLabels, IncomeSourceType } from '@/constants';
import { useApiWrapper } from '@/hooks/use-api-wrapper';
import { Budget } from '@/services/budget.service';
import { DebtResponse } from '@/services/debt.service';
import { SavingGoalResponse } from '@/services/saving-goal.service';
import { Income } from '@/services/income.service';
import { DescriptionModal } from './description-modal';

import { ErrorModal } from './error-modal';

import { BaseModal } from './ui/base-modal';

interface TransactionDetailModalProps {
  visible: boolean;
  onClose: () => void;
  onEdit: () => void;
  onSuccess: () => void;
  transaction: TransactionResponse | null;
  getAccountName: (id: string | null) => string;
  budgets?: Budget[];
  debts?: DebtResponse[];
  savingGoals?: SavingGoalResponse[];
  incomes?: Income[];
  recurringExpenseName?: string;
}

export function TransactionDetailModal({ 
  visible, 
  onClose, 
  onEdit, 
  onSuccess, 
  transaction, 
  getAccountName,
  budgets = [],
  debts = [],
  savingGoals = [],
  incomes = [],
  recurringExpenseName
}: TransactionDetailModalProps) {
  const { wrapApiCall } = useApiWrapper();
  const [submitting, setSubmitting] = React.useState(false);
  const [descriptionModalVisible, setDescriptionModalVisible] = React.useState(false);
  const cardBg = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const incomeColor = useThemeColor({}, 'income');
  const expenseColor = useThemeColor({}, 'expense');

  if (!transaction) return null;

  const handleDelete = async () => {
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction permanently?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete permanently', 
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Confirm Permanent Deletion',
              'Are you sure you want to delete this transaction permanently? This action cannot be undone.',
              [
                { text: 'Cancel', style: 'cancel' },
                { 
                  text: 'Delete Transaction', 
                  style: 'destructive', 
                  onPress: async () => {
                    setSubmitting(true);
                    const result = await wrapApiCall(
                      transactionService.deleteTransaction(transaction.id),
                      'Delete Transaction Error',
                      'TransactionDetailModal'
                    );
                    setSubmitting(false);
                    
                    if (result) {
                      Alert.alert('Success', 'Transaction deleted successfully');
                      onClose();
                      onSuccess();
                    }
                  }
                }
              ]
            );
          }
        }
      ]
    );
  };

  const isOutflow = transaction.direction === TransactionDirection.OUTFLOW;

  const handleSaveDescription = async (newDescription: string) => {
    if (newDescription === transaction.description) return;
    
    setSubmitting(true);
    const result = await wrapApiCall(
      transactionService.updateTransaction(transaction.id, {
        bankAccountId: transaction.bankAccountId,
        direction: transaction.direction,
        amount: transaction.amount,
        date: transaction.date,
        merchant: transaction.merchant,
        description: newDescription,
        status: transaction.status,
        budgetId: transaction.budgetId,
        debtId: transaction.debtId,
        savingGoalId: transaction.savingGoalId,
        incomeId: transaction.incomeId,
      }),
      'Update Description Error',
      'TransactionDetailModal'
    );
    setSubmitting(false);
    
    if (result) {
      onSuccess();
    }
  };

  const date = new Date(transaction.date);
  const formattedDate = date.toLocaleDateString(undefined, { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  }) + ' ' + date.toLocaleTimeString(undefined, { 
    hour: '2-digit', 
    minute: '2-digit' 
  });

  const DetailItem = ({ icon: Icon, label, value, color }: { icon: any, label: string, value: string | React.ReactNode, color?: string }) => (
    <View style={styles.detailItem}>
      <View style={[styles.iconContainer, { backgroundColor: (color || tintColor) + '15' }]}>
        <Icon size={20} color={color || tintColor} />
      </View>
      <View style={styles.detailInfo}>
        <ThemedText style={styles.detailLabel}>{label}</ThemedText>
        {typeof value === 'string' ? (
          <ThemedText style={styles.detailValue}>{value}</ThemedText>
        ) : (
          value
        )}
      </View>
    </View>
  );

  const getAllocationInfo = () => {
    if (!transaction) return null;
    
    if (transaction.budgetId) {
      const budget = budgets.find(b => b.id === transaction.budgetId);
      return {
        label: 'Budget',
        value: budget ? budget.name : 'Budget'
      };
    }
    
    if (transaction.debtId) {
      const debt = debts.find(d => d.id === transaction.debtId);
      return {
        label: 'Debt',
        value: debt ? (debt.lender || 'Debt') : 'Debt'
      };
    }
    
    if (transaction.savingGoalId) {
      const goal = savingGoals.find(g => g.id === transaction.savingGoalId);
      return {
        label: 'Saving Goal',
        value: goal ? goal.name : 'Saving Goal'
      };
    }

    if (transaction.incomeId) {
      const income = incomes.find(i => i.id === transaction.incomeId);
      return {
        label: 'Income Source',
        value: income ? (income.name || IncomeSourceTypeLabels[income.source as IncomeSourceType] || income.source) : 'Income Source'
      };
    }
    
    return null;
  };

  const allocationInfo = getAllocationInfo();
  const displayName = transaction.merchant || (transaction.isRecurring && recurringExpenseName) || allocationInfo?.value || 'Transaction';

  return (
    <BaseModal
      visible={visible}
      onClose={onClose}
      title="Transaction Details"
      scope="TransactionDetailModal"
      loading={submitting}
      headerRight={
        <TouchableOpacity onPress={onEdit} style={styles.headerButton}>
          <Edit2 size={22} color={tintColor} />
        </TouchableOpacity>
      }
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.amountSection}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <ThemedText style={styles.merchantHeader}>{displayName}</ThemedText>
            {transaction.isRecurring && (
              <Repeat size={18} color={textSecondaryColor} />
            )}
          </View>
          <ThemedText style={[styles.amountText, { color: isOutflow ? expenseColor : incomeColor }]}>
            {isOutflow ? '-' : '+'}${transaction.amount.toLocaleString()}
          </ThemedText>
          <View style={[styles.statusBadge, { backgroundColor: (isOutflow ? expenseColor : incomeColor) + '15' }]}>
            <ThemedText style={[styles.statusText, { color: isOutflow ? expenseColor : incomeColor }]}>
              {TransactionStatusLabels[transaction.status]}
            </ThemedText>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: borderColor }]} />

        <DetailItem 
          icon={Tag} 
          label="Merchant" 
          value={displayName} 
        />
        
        <DetailItem 
          icon={Landmark} 
          label="Account" 
          value={getAccountName(transaction.bankAccountId)} 
        />

        <DetailItem 
          icon={Calendar} 
          label="Date & Time" 
          value={formattedDate} 
        />

        <DetailItem 
          icon={isOutflow ? TrendingDown : TrendingUp} 
          label="Direction" 
          value={isOutflow ? 'Expense' : 'Income'} 
          color={isOutflow ? expenseColor : incomeColor}
        />

        <TouchableOpacity activeOpacity={0.7} onPress={() => setDescriptionModalVisible(true)}>
          <DetailItem 
            icon={FileText} 
            label="Description" 
            value={transaction.description || 'Add a note...'} 
          />
        </TouchableOpacity>

        {transaction.isRecurring ? (
          <DetailItem 
            icon={Repeat} 
            label="Frequency" 
            value={recurringExpenseName ? `Recurring (${recurringExpenseName})` : "Recurring"} 
            color={textSecondaryColor}
          />
        ) : null}

        {allocationInfo ? (
          <DetailItem 
            icon={PieChart} 
            label={allocationInfo.label} 
            value={allocationInfo.value} 
          />
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.deleteButton, { borderColor: expenseColor }]} 
          onPress={handleDelete}
        >
          <Trash2 size={20} color={expenseColor} style={{ marginRight: 8 }} />
          <ThemedText style={[styles.deleteButtonText, { color: expenseColor }]}>
            Delete Transaction
          </ThemedText>
        </TouchableOpacity>
      </View>
      <DescriptionModal
        visible={descriptionModalVisible}
        onClose={() => setDescriptionModalVisible(false)}
        value={transaction.description || ''}
        onSave={handleSaveDescription}
      />
    </BaseModal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    height: '70%',
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 20,
  },
  scrollContent: {
    padding: 24,
  },
  amountSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  footer: {
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  amountText: {
    fontSize: 44,
    fontWeight: '800',
    fontFamily: Fonts.rounded,
    lineHeight: 52,
    paddingVertical: 4,
  },
  merchantHeader: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
    opacity: 0.9,
  },
  statusBadge: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  divider: {
    height: 1,
    marginBottom: 24,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  detailInfo: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 13,
    opacity: 0.6,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  splitsSection: {
    marginTop: 8,
    padding: 16,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  splitsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  splitsTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginLeft: 8,
  },
  splitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  splitTarget: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  splitTargetText: {
    fontSize: 14,
    marginLeft: 6,
    opacity: 0.8,
  },
  splitValue: {
    fontSize: 14,
    fontWeight: '700',
  },
});
