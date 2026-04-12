import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Modal,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { X, Calendar as CalendarIcon, DollarSign, Tag, FileText, Repeat, PieChart } from 'lucide-react-native';
import { ExpenseCategory, Period, PeriodLabels, ExpenseCategoryLabels, BudgetCategoryLabels } from '@/constants';
import { CategoryIcon, CATEGORY_ICONS } from '@/components/category-icon';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { Fonts } from '@/constants/theme';
import { Input } from '@/components/ui/input';
import { Select, SelectItem } from '@/components/ui/select';
import { AccountSelect } from '@/components/ui/special-selects/AccountSelect';
import { Button } from '@/components/ui/button';
import { recurringExpenseService, CreateRecurringExpenseRequest, RecurringExpenseResponse, UpdateRecurringExpenseRequest } from '@/services/recurring-expense.service';
import { budgetService, Budget } from '@/services/budget.service';
import { useError } from '@/context/ErrorContext';
import { useApiWrapper } from '@/hooks/use-api-wrapper';

import { Checkbox } from './ui/checkbox';

import { ErrorModal } from './error-modal';

import { BaseModal } from './ui/base-modal';

interface RecurringExpenseModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  expense?: RecurringExpenseResponse;
}

const categoryData: SelectItem[] = Object.entries(ExpenseCategoryLabels).map(([value, label]) => ({
  label,
  value: value as ExpenseCategory,
  icon: CATEGORY_ICONS[value as ExpenseCategory],
}));

const periodData: SelectItem[] = Object.entries(PeriodLabels).map(([value, label]) => ({
  label,
  value: value as Period,
}));

export function RecurringExpenseModal({ visible, onClose, onSuccess, expense }: RecurringExpenseModalProps) {
  const { showError } = useError();
  const { wrapApiCall } = useApiWrapper();
  const cardBg = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>(ExpenseCategory.OTHER);
  const [frequency, setFrequency] = useState<Period>(Period.MONTHLY);
  const [nextPaymentDate, setNextPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [budgetId, setBudgetId] = useState<string | undefined>(undefined);
  const [bankAccountId, setBankAccountId] = useState<string>('');
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [recordMostRecentPaymentInCurrentMonth, setRecordMostRecentPaymentInCurrentMonth] = useState(false);
  const [showPastCheckbox, setShowPastCheckbox] = useState(false);

  useEffect(() => {
    if (visible) {
      fetchBudgets();
      if (expense) {
        setName(expense.name);
        setAmount(expense.amount.toString());
        setCategory(expense.category);
        setFrequency(expense.frequency);
        setNextPaymentDate(expense.nextPaymentDate.slice(0, 10));
        setNotes(expense.notes || '');
        setBudgetId(expense.budgetId || undefined);
        setBankAccountId(expense.bankAccountId || '');
      } else {
        resetForm();
      }
    }
  }, [visible, expense]);

  useEffect(() => {
    if (!expense && visible) {
      checkPastTransactionEligibility();
    }
  }, [nextPaymentDate, frequency, visible]);

  const checkPastTransactionEligibility = () => {
    const nextDate = new Date(nextPaymentDate);
    let prevDate = new Date(nextDate);

    switch (frequency) {
      case Period.WEEKLY:
        prevDate.setDate(prevDate.getDate() - 7);
        break;
      case Period.BI_WEEKLY:
        prevDate.setDate(prevDate.getDate() - 14);
        break;
      case Period.MONTHLY:
        prevDate.setMonth(prevDate.getMonth() - 1);
        break;
      case Period.QUARTERLY:
        prevDate.setMonth(prevDate.getMonth() - 3);
        break;
      case Period.YEARLY:
        prevDate.setFullYear(prevDate.getFullYear() - 1);
        break;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const prevDateClone = new Date(prevDate);
    prevDateClone.setHours(0, 0, 0, 0);

    const isCurrentMonth = prevDate.getMonth() === today.getMonth() && prevDate.getFullYear() === today.getFullYear();
    const isPastOrToday = prevDateClone <= today;

    const isEligible = isCurrentMonth && isPastOrToday;
    setShowPastCheckbox(isEligible);
    if (!isEligible) {
      setRecordMostRecentPaymentInCurrentMonth(false);
    }
  };

  const fetchBudgets = async () => {
    try {
      const response = await budgetService.getBudgets(new Date().getMonth() + 1, new Date().getFullYear());
      setBudgets(response.data);
    } catch (error) {
      console.error('Failed to fetch budgets:', error);
    }
  };

  const budgetOptions: SelectItem[] = [
    { label: 'None (No budget association)', value: '' },
    ...budgets.map(b => ({
      label: `${b.name} (${BudgetCategoryLabels[b.category]})`,
      value: b.id,
      icon: CATEGORY_ICONS[b.category],
    }))
  ];

  const resetForm = () => {
    setName('');
    setAmount('');
    setCategory(ExpenseCategory.OTHER);
    setFrequency(Period.MONTHLY);
    setNextPaymentDate(new Date().toISOString().slice(0, 10));
    setNotes('');
    setBudgetId(undefined);
    setBankAccountId('');
    setRecordMostRecentPaymentInCurrentMonth(false);
    setShowPastCheckbox(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async () => {
    if (!name || !amount || !nextPaymentDate) {
      showError('Validation Error', 'Please enter a name, amount and next payment date.', undefined, 'RecurringExpenseModal');
      return;
    }

    if (isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      showError('Validation Error', 'Please enter a valid positive amount.', undefined, 'RecurringExpenseModal');
      return;
    }

    setSubmitting(true);
    const request: CreateRecurringExpenseRequest = {
      name,
      amount: parseFloat(amount),
      category,
      frequency,
      nextPaymentDate: new Date(nextPaymentDate).toISOString(),
      notes: notes || undefined,
      budgetId: budgetId || undefined,
      bankAccountId: bankAccountId || undefined,
      recordMostRecentPaymentInCurrentMonth: !expense ? recordMostRecentPaymentInCurrentMonth : undefined,
    };

    const success = await wrapApiCall(
      async () => {
        if (expense) {
          await recurringExpenseService.update(expense.id, {
            name,
            amount: parseFloat(amount),
            category,
            frequency,
            nextPaymentDate: new Date(nextPaymentDate).toISOString(),
            notes: notes || undefined,
            budgetId: budgetId || undefined,
            bankAccountId: bankAccountId || undefined,
          });
        } else {
          await recurringExpenseService.create(request);
        }
      },
      expense ? 'Update Recurring Expense Error' : 'Create Recurring Expense Error',
      'RecurringExpenseModal'
    );

    setSubmitting(false);
    if (success) {
      resetForm();
      onSuccess();
      onClose();
    }
  };

  return (
    <BaseModal
      visible={visible}
      onClose={handleClose}
      title={expense ? 'Edit Recurring Expense' : 'Add Recurring Expense'}
      loading={submitting}
      scope="RecurringExpenseModal"
    >
      <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
        <Input
          label="Name"
          placeholder="e.g. Netflix Subscription"
          value={name}
          onChangeText={setName}
          icon={<Tag size={20} color={textSecondaryColor} />}
        />

        <Input
          label="Amount"
          placeholder="0.00"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          icon={<DollarSign size={20} color={textSecondaryColor} />}
        />

        <Select
          label="Category"
          data={categoryData}
          value={category}
          onChange={(item) => setCategory(item.value as ExpenseCategory)}
          containerStyle={styles.inputContainer}
        />

        <Select
          label="Frequency"
          data={periodData}
          value={frequency}
          onChange={(item) => setFrequency(item.value as Period)}
          containerStyle={styles.inputContainer}
        />

        <AccountSelect
          label="Account (Optional)"
          value={bankAccountId}
          onChange={setBankAccountId}
          style={styles.inputContainer}
        />

        {budgets.length > 0 && (
          <Select
            label="Assign to Budget (Optional)"
            data={budgetOptions}
            value={budgetId || ''}
            onChange={(item) => setBudgetId(item.value || undefined)}
            containerStyle={styles.inputContainer}
            icon={<PieChart size={20} color={textSecondaryColor} />}
          />
        )}

        <Input
          label="Next Payment Date"
          placeholder="YYYY-MM-DD"
          value={nextPaymentDate}
          onChangeText={setNextPaymentDate}
          icon={<CalendarIcon size={20} color={textSecondaryColor} />}
        />

        {!expense && showPastCheckbox && (
          <Checkbox
            label="I have already made this payment for this month"
            checked={recordMostRecentPaymentInCurrentMonth}
            onCheckedChange={setRecordMostRecentPaymentInCurrentMonth}
            containerStyle={styles.checkboxContainer}
          />
        )}

        <Input
          label="Notes (Optional)"
          placeholder="Add some details..."
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={3}
          icon={<FileText size={20} color={textSecondaryColor} />}
        />

        <View style={{ height: 20 }} />
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: borderColor }]}>
        <Button
          title="Cancel"
          variant="outline"
          onPress={handleClose}
          style={{ flex: 1, marginRight: 12 }}
          disabled={submitting}
        />
        <Button
          title={expense ? "Save Changes" : "Add Expense"}
          onPress={handleSubmit}
          style={{ flex: 2 }}
          loading={submitting}
          disabled={!name || !amount || !nextPaymentDate}
        />
      </View>
    </BaseModal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    height: '85%',
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  closeButton: {
    padding: 4,
  },
  form: {
    padding: 24,
  },
  inputContainer: {
    marginBottom: 16,
  },
  checkboxContainer: {
    marginBottom: 20,
    marginTop: 12,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
  },
});
