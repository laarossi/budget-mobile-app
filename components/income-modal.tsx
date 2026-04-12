import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Modal, TouchableOpacity, ScrollView, Platform, ActivityIndicator, Pressable } from 'react-native';
import { X, Tag, Coins, Briefcase, TrendingUp, Landmark, Wallet, Gift, HelpCircle, Clock, Calendar, Check } from 'lucide-react-native';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Income, incomeService, SetIncomeRequest } from '@/services/income.service';
import { IncomeSourceType, Period, IncomeSourceTypeLabels, PeriodLabels } from '@/constants';
import { useError } from '@/context/ErrorContext';
import { useApiWrapper } from '@/hooks/use-api-wrapper';
import { Input } from './ui/input';
import { Select } from './ui/select';
import { AccountSelect } from './ui/special-selects/AccountSelect';
import { Button } from './ui/button';
import { Checkbox } from './ui/checkbox';
import { DatePicker } from './ui/date-picker';

import { ErrorModal } from './error-modal';

import { BaseModal } from './ui/base-modal';

interface IncomeModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  income?: Income | null;
}

const incomeSourceData = Object.entries(IncomeSourceTypeLabels).map(([value, label]) => ({
  label,
  value: value as IncomeSourceType
}));

const frequencyData = Object.entries(PeriodLabels).map(([value, label]) => ({
  label,
  value: value as Period
}));

export function IncomeModal({ visible, onClose, onSuccess, income }: IncomeModalProps) {
  const { showError } = useError();
  const { wrapApiCall } = useApiWrapper();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [source, setSource] = useState<IncomeSourceType>(IncomeSourceType.SALARY);
  const [frequency, setFrequency] = useState<Period>(Period.MONTHLY);
  const [bankAccountId, setBankAccountId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [nextPaymentDate, setNextPaymentDate] = useState<Date>(new Date());
  const [createPastTransaction, setCreatePastTransaction] = useState(false);
  const [showPastCheckbox, setShowPastCheckbox] = useState(false);

  const tintColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const borderColor = useThemeColor({}, 'border');

  useEffect(() => {
    if (income) {
      setName(income.name || '');
      setAmount(income.amount.toString());
      setSource(income.source);
      setFrequency(income.frequency);
      setBankAccountId(income.bankAccountId || '');
      // If income has nextPaymentDate we should probably set it, but Income interface doesn't have it yet.
      // Assuming for now we just use current date for new ones.
    } else {
      resetForm();
    }
  }, [income, visible]);

  useEffect(() => {
    if (!income) {
      checkPastTransactionEligibility();
    }
  }, [nextPaymentDate, frequency]);

  const checkPastTransactionEligibility = () => {
    let prevDate = new Date(nextPaymentDate);

    switch (frequency as any) {
      case 'DAILY':
        prevDate.setDate(prevDate.getDate() - 1);
        break;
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
      setCreatePastTransaction(false);
    }
  };

  const resetForm = () => {
    setName('');
    setAmount('');
    setSource(IncomeSourceType.SALARY);
    setFrequency(Period.MONTHLY);
    setBankAccountId('');
    setNextPaymentDate(new Date());
    setCreatePastTransaction(false);
    setShowPastCheckbox(false);
  };

  const handleSave = async () => {
    if (!amount || isNaN(parseFloat(amount))) {
      showError('Validation Error', 'Please enter a valid amount.', undefined, 'IncomeModal');
      return;
    }

    if (!bankAccountId) {
      showError('Validation Error', 'Please select a bank account.', undefined, 'IncomeModal');
      return;
    }

    setLoading(true);
    const data: SetIncomeRequest = {
      name: name.trim() || undefined,
      amount: parseFloat(amount),
      source,
      frequency,
      bankAccountId: bankAccountId || undefined,
      nextPaymentDate: nextPaymentDate.toISOString(),
      createPastTransaction: showPastCheckbox ? createPastTransaction : undefined,
    };

    const success = await wrapApiCall(
      async () => {
        if (income) {
          await incomeService.updateIncome(income.id, data);
        } else {
          await incomeService.createIncome(data);
        }
      },
      income ? 'Update Income Error' : 'Create Income Error',
      'IncomeModal'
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
      title={income ? 'Edit Income' : 'Add Income'}
      loading={loading}
      scope="IncomeModal"
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.form}>
          <Input
            label="Name (Optional)"
            placeholder="e.g. Main Salary"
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
            icon={<Coins size={20} color={textSecondaryColor} />}
          />

          <Select
            label="Source"
            data={incomeSourceData}
            value={source}
            onChange={(item) => setSource(item.value as IncomeSourceType)}
          />

          <Select
            label="Frequency"
            data={frequencyData}
            value={frequency}
            onChange={(item) => setFrequency(item.value as Period)}
          />

          <AccountSelect
            label="Deposit To"
            value={bankAccountId}
            onChange={setBankAccountId}
          />

          <DatePicker
            label="Next Payment Date"
            value={nextPaymentDate}
            onChange={setNextPaymentDate}
            icon={<Calendar size={20} color={textSecondaryColor} />}
          />

          {showPastCheckbox && (
            <Checkbox
              label={income ? "Update associated income for this month" : "I have already received this income for this month"}
              checked={createPastTransaction}
              onCheckedChange={setCreatePastTransaction}
              containerStyle={styles.checkboxContainer}
              checkboxStyle={styles.modernCheckbox}
              labelStyle={styles.checkboxLabel}
            />
          )}

          <Button
            title={income ? 'Update Income' : 'Add Income'}
            onPress={handleSave}
            loading={loading}
            style={{ marginTop: 16 }}
          />
        </View>
      </ScrollView>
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
    height: '80%',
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
  headerButton: {
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 20,
  },
  scrollContent: {
    padding: 24,
  },
  form: {
    gap: 16,
  },
  dateInputContainer: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontFamily: Fonts.medium,
    opacity: 0.8,
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    gap: 12,
  },
  modernCheckbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  checkboxLabel: {
    fontSize: 14,
    fontFamily: Fonts.medium,
  },
});
