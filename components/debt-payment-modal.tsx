import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Modal,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { X, Landmark, DollarSign, Calendar } from 'lucide-react-native';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DebtSelect } from '@/components/ui/special-selects/DebtSelect';
import { Card } from '@/components/ui/card';
import { Fonts } from '@/constants/theme';
import { debtService, DebtResponse } from '@/services/debt.service';
import { transactionService, TransactionResponse, TransactionRequest } from '@/services/transaction.service';
import { useError } from '@/context/ErrorContext';
import { useApiWrapper } from '@/hooks/use-api-wrapper';

import { ErrorModal } from './error-modal';

import { BaseModal } from './ui/base-modal';

interface DebtPaymentModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  transaction: TransactionResponse;
}

export function DebtPaymentModal({ visible, onClose, onSuccess, transaction }: DebtPaymentModalProps) {
  const { showError } = useError();
  const { wrapApiCall } = useApiWrapper();
  const cardBg = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const surfaceColor = useThemeColor({}, 'surface');

  const [debtId, setDebtId] = useState('');
  const [amount, setAmount] = useState(transaction.amount.toString());
  const [paymentDate, setPaymentDate] = useState(transaction.date);
  
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      setAmount(transaction.amount.toString());
      setPaymentDate(transaction.date);
    }
  }, [visible, transaction]);

  const handleSubmit = async () => {
    if (!debtId || !amount || !paymentDate) {
      showError('Missing Fields', 'Please select a debt and provide amount/date', undefined, 'DebtPaymentModal');
      return;
    }

    const amountVal = parseFloat(amount);
    if (isNaN(amountVal) || amountVal <= 0) {
      showError('Invalid Amount', 'Please enter a valid positive amount', undefined, 'DebtPaymentModal');
      return;
    }

    setSubmitting(true);
    const data: TransactionRequest = {
      bankAccountId: transaction.bankAccountId,
      direction: transaction.direction,
      amount: amountVal,
      date: new Date(paymentDate).toISOString(),
      merchant: transaction.merchant,
      description: transaction.description,
      status: transaction.status,
      debtId,
    };

    const success = await wrapApiCall(
      () => transactionService.updateTransaction(transaction.id, data),
      'Mark as Debt Payment Error',
      'DebtPaymentModal'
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
      title="Mark as Debt Payment"
      loading={submitting}
      scope="DebtPaymentModal"
    >
      <View style={styles.content}>
        <DebtSelect
          label="Select Debt *"
          value={debtId}
          onChange={setDebtId}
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

        <Input
          label="Payment Date *"
          value={paymentDate}
          onChangeText={setPaymentDate}
          placeholder="YYYY-MM-DD HH:MM"
          icon={<Calendar size={20} color={tintColor} />}
        />

        <Button
          title="Confirm Payment"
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
