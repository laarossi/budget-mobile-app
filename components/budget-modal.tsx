import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Modal, TouchableOpacity, TextInput, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { X, ChevronDown, Trash2 } from 'lucide-react-native';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Budget, budgetService, CreateBudgetRequest, UpdateBudgetRequest } from '@/services/budget.service';
import { BudgetCategory, Period, BudgetCategoryLabels, PeriodLabels, Status } from '@/constants';
import { useError } from '@/context/ErrorContext';
import { useApiWrapper } from '@/hooks/use-api-wrapper';

import { ErrorModal } from './error-modal';

import { BaseModal } from './ui/base-modal';

interface BudgetModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  budget?: Budget | null;
}

export function BudgetModal({ visible, onClose, onSuccess, budget }: BudgetModalProps) {
  const { showError } = useError();
  const { wrapApiCall } = useApiWrapper();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<BudgetCategory>(BudgetCategory.FOOD);
  const [period, setPeriod] = useState<Period>(Period.MONTHLY);
  const [limitAmount, setLimitAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const errorColor = useThemeColor({}, 'expense');

  useEffect(() => {
    if (budget) {
      setName(budget.name);
      setCategory(budget.category);
      setPeriod(budget.period);
      setLimitAmount(budget.limitAmount.toString());
      setNotes(budget.notes || '');
    } else {
      resetForm();
    }
  }, [budget, visible]);

  const resetForm = () => {
    setName('');
    setCategory(BudgetCategory.FOOD);
    setPeriod(Period.MONTHLY);
    setLimitAmount('');
    setNotes('');
  };

  const handleSave = async () => {
    if (!name.trim() || !limitAmount || isNaN(parseFloat(limitAmount))) {
      showError('Validation Error', 'Please enter a valid name and amount.', undefined, 'BudgetModal');
      return;
    }

    setLoading(true);
    const data = {
      name,
      category,
      period,
      limitAmount: parseFloat(limitAmount),
      notes: notes.trim() || undefined,
    };

    const success = await wrapApiCall(
      async () => {
        if (budget) {
          await budgetService.updateBudget(budget.id, data as UpdateBudgetRequest);
        } else {
          await budgetService.createBudget(data as CreateBudgetRequest);
        }
      },
      budget ? 'Update Budget Error' : 'Create Budget Error',
      'BudgetModal'
    );

    setLoading(false);
    if (success) {
      onSuccess();
      onClose();
    }
  };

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
    const success = await wrapApiCall(
      () => budgetService.deleteBudget(budget.id, strategy),
      'Delete Budget Error',
      'BudgetModal'
    );
    setLoading(false);
    
    if (success) {
      onSuccess();
      onClose();
    }
  };

  return (
    <BaseModal
      visible={visible}
      onClose={onClose}
      title={budget ? 'Edit Budget' : 'New Budget'}
      loading={loading}
      scope="BudgetModal"
      headerRight={budget ? (
        <TouchableOpacity onPress={handleDelete} style={styles.deleteButtonHeader}>
          <Trash2 size={24} color={errorColor} />
        </TouchableOpacity>
      ) : null}
    >
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Budget Name</ThemedText>
          <TextInput
            style={[styles.input, { color: textColor, borderColor }]}
            placeholder="e.g. Monthly Groceries"
            placeholderTextColor={secondaryTextColor}
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Category</ThemedText>
          <TouchableOpacity 
            style={[styles.pickerTrigger, { borderColor }]}
            onPress={() => setShowCategoryPicker(!showCategoryPicker)}
          >
            <ThemedText>{BudgetCategoryLabels[category]}</ThemedText>
            <ChevronDown size={20} color={secondaryTextColor} />
          </TouchableOpacity>
          
          {showCategoryPicker && (
            <View style={[styles.pickerOptions, { borderColor }]}>
              {Object.values(BudgetCategory).map((cat) => (
                <TouchableOpacity 
                  key={cat} 
                  style={styles.pickerOption}
                  onPress={() => {
                    setCategory(cat);
                    setShowCategoryPicker(false);
                  }}
                >
                  <ThemedText style={category === cat ? { color: tintColor, fontWeight: 'bold' } : {}}>
                    {BudgetCategoryLabels[cat]}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Amount</ThemedText>
          <TextInput
            style={[styles.input, { color: textColor, borderColor }]}
            placeholder="0.00"
            placeholderTextColor={secondaryTextColor}
            keyboardType="decimal-pad"
            value={limitAmount}
            onChangeText={setLimitAmount}
          />
        </View>

        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Notes (Optional)</ThemedText>
          <TextInput
            style={[styles.input, styles.textArea, { color: textColor, borderColor }]}
            placeholder="Add some details..."
            placeholderTextColor={secondaryTextColor}
            multiline
            numberOfLines={3}
            value={notes}
            onChangeText={setNotes}
          />
        </View>

        <TouchableOpacity 
          style={[styles.saveButton, { backgroundColor: tintColor }]}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <ThemedText style={styles.saveButtonText}>
              {budget ? 'Update Budget' : 'Create Budget'}
            </ThemedText>
          )}
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </BaseModal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    height: '80%',
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  closeButton: {
    padding: 4,
  },
  deleteButtonHeader: {
    padding: 4,
  },
  content: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    fontFamily: Fonts.rounded,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 16,
    fontFamily: Fonts.rounded,
  },
  textArea: {
    height: 100,
    paddingTop: 15,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
  },
  pickerTrigger: {
    height: 50,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerOptions: {
    marginTop: 5,
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  pickerOption: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  saveButton: {
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: Fonts.rounded,
  },
});
