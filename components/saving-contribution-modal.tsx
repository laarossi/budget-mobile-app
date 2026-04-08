import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Modal,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { X, Target, DollarSign } from 'lucide-react-native';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { GoalSelect } from '@/components/ui/special-selects/GoalSelect';
import { Card } from '@/components/ui/card';
import { Fonts } from '@/constants/theme';
import { savingGoalService, SavingGoalResponse } from '@/services/saving-goal.service';
import { transactionService, TransactionResponse, TransactionRequest } from '@/services/transaction.service';
import { useError } from '@/context/ErrorContext';
import { useApiWrapper } from '@/hooks/use-api-wrapper';

import { ErrorModal } from './error-modal';

import { BaseModal } from './ui/base-modal';

interface SavingContributionModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  transaction: TransactionResponse;
}

export function SavingContributionModal({ visible, onClose, onSuccess, transaction }: SavingContributionModalProps) {
  const { showError } = useError();
  const { wrapApiCall } = useApiWrapper();
  const cardBg = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const surfaceColor = useThemeColor({}, 'surface');

  const [savingGoalId, setSavingGoalId] = useState('');
  const [amount, setAmount] = useState(transaction.amount.toString());
  
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      setAmount(transaction.amount.toString());
    }
  }, [visible, transaction]);

  const handleSubmit = async () => {
    if (!savingGoalId || !amount) {
      showError('Missing Fields', 'Please select a goal and provide amount', undefined, 'SavingContributionModal');
      return;
    }

    const amountVal = parseFloat(amount);
    if (isNaN(amountVal) || amountVal <= 0) {
      showError('Invalid Amount', 'Please enter a valid positive amount', undefined, 'SavingContributionModal');
      return;
    }

    setSubmitting(true);
    const data: TransactionRequest = {
      bankAccountId: transaction.bankAccountId,
      direction: transaction.direction,
      amount: amountVal,
      date: transaction.date,
      merchant: transaction.merchant,
      description: transaction.description,
      status: transaction.status,
      savingGoalId,
    };

    const success = await wrapApiCall(
      () => transactionService.updateTransaction(transaction.id, data),
      'Mark as Saving Contribution Error',
      'SavingContributionModal'
    );

    setSubmitting(false);
    if (success) {
      onSuccess();
      onClose();
    }
  };

  return (
    <BaseModal
      visible={visible}
      onClose={onClose}
      title="Contribute to Goal"
      loading={submitting}
      scope="SavingContributionModal"
    >
      <View style={styles.content}>
        <GoalSelect
          label="Select Saving Goal *"
          value={savingGoalId}
          onChange={setSavingGoalId}
        />

        <Input
          label="Amount *"
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          placeholder="0.00"
          editable={!transaction.isExternal}
          icon={<DollarSign size={20} color={tintColor} />}
          error={transaction.isExternal ? "External transaction amount cannot be modified." : undefined}
        />

        <Button
          title="Confirm Contribution"
          onPress={handleSubmit}
          loading={submitting}
          style={{ marginTop: 8 }}
        />
      </View>
    </BaseModal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContainer: {
    borderRadius: 24,
    width: '100%',
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  closeButton: {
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
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 12,
    zIndex: 1,
  },
  input: {
    flex: 1,
    height: 52,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingLeft: 44,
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
  },
  selectedTextStyle: {
    fontSize: 16,
  },
  submitButton: {
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
});
