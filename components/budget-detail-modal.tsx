import React from 'react';
import {
  StyleSheet,
  View,
  Modal,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { X, Edit2, Calendar, Tag, FileText, DollarSign, PieChart, Clock, Trash2 } from 'lucide-react-native';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Fonts } from '@/constants/theme';
import { Budget, budgetService } from '@/services/budget.service';
import { BudgetCategoryLabels, PeriodLabels } from '@/constants';
import { CategoryIcon, CATEGORY_COLORS } from '@/components/category-icon';
import { useError } from '@/context/ErrorContext';
import { useApiWrapper } from '@/hooks/use-api-wrapper';

import { ErrorModal } from './error-modal';
import {BaseModal} from "@/components/ui/base-modal";

interface BudgetDetailModalProps {
  visible: boolean;
  onClose: () => void;
  onEdit: () => void;
  onSuccess: () => void;
  budget: Budget | null;
}

export function BudgetDetailModal({ visible, onClose, onEdit, onSuccess, budget }: BudgetDetailModalProps) {
  const { showError } = useError();
  const { wrapApiCall } = useApiWrapper();
  const [loading, setLoading] = React.useState(false);
  const cardBg = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const incomeColor = useThemeColor({}, 'income');
  const expenseColor = useThemeColor({}, 'expense');

  if (!budget) return null;

  const progress = (budget.totalSpent / budget.limitAmount) * 100;
  const isOverBudget = budget.totalSpent > budget.limitAmount;
  const categoryColor = CATEGORY_COLORS[budget.category] || tintColor;

  const handleDelete = async () => {
    if (!budget) return;

    Alert.alert(
      'Delete Budget',
      `How would you like to delete "${budget.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete Budget and Keep Transactions',
          style: 'default',
          onPress: () => performDelete('ONLY_BUDGET')
        },
        { 
          text: 'Delete Budget and Transactions of this month', 
          style: 'destructive',
          onPress: () => performDelete('BUDGET_AND_CURRENT_MONTH_TRANSACTIONS')
        },
        { 
          text: 'Delete permanently', 
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Confirm Permanent Deletion',
              'This will also delete all related transactions for all months. If you want to keep them, choose "Budget and Transactions of this month" instead.',
              [
                { text: 'Cancel', style: 'cancel' },
                { 
                  text: 'Delete Everything', 
                  style: 'destructive', 
                  onPress: () => performDelete('BUDGET_AND_ALL_TRANSACTIONS') 
                }
              ]
            );
          }
        }
      ]
    );
  };

  const performDelete = async (strategy: BudgetDeletionStrategy) => {
    if (!budget) return;
    
    setLoading(true);
    const result = await wrapApiCall(
      () => budgetService.deleteBudget(budget.id, strategy),
      'Delete Budget Error',
      'BudgetDetailModal'
    );
    setLoading(false);
    
    if (result) {
      onClose();
      onSuccess();
    }
  };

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

  return (
    <BaseModal
      visible={visible}
      onClose={onClose}
      title="Budget Details"
      scope="BudgetDetailModal"
      loading={loading}
    >
      <View style={styles.headerActions}>
        <TouchableOpacity onPress={onEdit} style={[styles.headerButton, { marginRight: 12 }]}>
          <Edit2 size={22} color={tintColor} />
        </TouchableOpacity>
        <TouchableOpacity onPress={onClose} style={styles.headerButton}>
          <X size={24} color={textColor} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.amountSection}>
              <ThemedText style={[styles.amountText, { color: isOverBudget ? expenseColor : categoryColor }]}>
                ${budget.totalSpent.toLocaleString()}
              </ThemedText>
              <ThemedText type="secondary" style={styles.limitText}>
                of ${budget.limitAmount.toLocaleString()} limit
              </ThemedText>
              <View style={styles.progressContainer}>
                <View style={[styles.progressBarBg, { backgroundColor: borderColor }]}>
                  <View 
                    style={[
                      styles.progressBarFill, 
                      { 
                        width: `${Math.min(progress, 100)}%`, 
                        backgroundColor: isOverBudget ? expenseColor : categoryColor 
                      }
                    ]} 
                  />
                </View>
                <ThemedText 
                  style={[
                    styles.progressLabel, 
                    { color: isOverBudget ? expenseColor : textSecondaryColor }
                  ]}
                >
                  {isOverBudget 
                    ? `Over by $${(budget.totalSpent - budget.limitAmount).toLocaleString()}` 
                    : `$${(budget.limitAmount - budget.totalSpent).toLocaleString()} remaining`}
                </ThemedText>
              </View>
            </View>

            <View style={[styles.divider, { backgroundColor: borderColor }]} />

            <DetailItem 
              icon={Tag} 
              label="Name" 
              value={budget.name} 
            />
            
            <DetailItem 
              icon={() => <CategoryIcon category={budget.category} size={20} color={categoryColor} />} 
              label="Category" 
              value={BudgetCategoryLabels[budget.category]} 
              color={categoryColor}
            />

            <DetailItem 
              icon={Clock} 
              label="Period" 
              value={PeriodLabels[budget.period]} 
            />


            {budget.notes ? (
              <DetailItem 
                icon={FileText} 
                label="Notes" 
                value={budget.notes} 
              />
            ) : null}

            <TouchableOpacity 
              style={[styles.deleteButton, { borderColor: expenseColor }]}
              onPress={handleDelete}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={expenseColor} />
              ) : (
                <>
                  <Trash2 size={20} color={expenseColor} />
                  <ThemedText style={[styles.deleteButtonText, { color: expenseColor }]}>
                    Delete Budget
                  </ThemedText>
                </>
              )}
            </TouchableOpacity>

            <View style={{ height: 40 }} />
          </ScrollView>
    </BaseModal>
  );
}

const styles = StyleSheet.create({
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    right: 20,
    top: 20,
    zIndex: 10,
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
  amountText: {
    fontSize: 44,
    fontWeight: '800',
    fontFamily: Fonts.rounded,
    lineHeight: 52,
    paddingVertical: 4,
  },
  limitText: {
    fontSize: 16,
    marginBottom: 16,
  },
  progressContainer: {
    width: '100%',
    marginTop: 8,
  },
  progressBarBg: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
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
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
    fontFamily: Fonts.rounded,
  },
});
