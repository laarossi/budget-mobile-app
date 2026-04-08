import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Modal, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { X, Tag, Coins, Landmark } from 'lucide-react-native';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { debtService, DebtResponse, CreateDebtRequest, UpdateDebtRequest } from '@/services/debt.service';
import { bankAccountService, BankAccountResponse } from '@/services/bank-account.service';
import { DebtType, Status as DebtStatus, DebtTypeLabels, DebtStatusLabels } from '@/constants';
import { useError } from '@/context/ErrorContext';
import { useApiWrapper } from '@/hooks/use-api-wrapper';
import { Input } from './ui/input';
import { Select } from './ui/select';
import { Button } from './ui/button';

import { ErrorModal } from './error-modal';

import { BaseModal } from './ui/base-modal';

interface DebtModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  debt?: DebtResponse | null;
}

const debtTypeData = Object.entries(DebtTypeLabels).map(([value, label]) => ({
  label,
  value: value as DebtType
}));

const debtStatusData = Object.entries(DebtStatusLabels).map(([value, label]) => ({
  label,
  value: value as DebtStatus
}));

export function DebtModal({ visible, onClose, onSuccess, debt }: DebtModalProps) {
  const { showError } = useError();
  const { wrapApiCall } = useApiWrapper();
  const [lender, setLender] = useState('');
  const [type, setType] = useState<DebtType>(DebtType.CREDIT_CARD);
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState<DebtStatus>(DebtStatus.ACTIVE);
  const [bankAccountId, setBankAccountId] = useState<string | null>(null);
  const [bankAccounts, setBankAccounts] = useState<BankAccountResponse[]>([]);
  const [loading, setLoading] = useState(false);

  const cardBg = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const response = await bankAccountService.getAccounts();
      setBankAccounts(response.data);
    } catch (error) {
      console.error('Failed to fetch accounts:', error);
    }
  };

  useEffect(() => {
    if (debt) {
      setLender(debt.lender || '');
      setType(debt.type);
      setAmount(debt.originalAmount.toString());
      setStatus(debt.status);
      setBankAccountId(debt.bankAccountId || 'none');
    } else {
      resetForm();
    }
  }, [debt, visible]);

  const resetForm = () => {
    setLender('');
    setType(DebtType.CREDIT_CARD);
    setAmount('');
    setStatus(DebtStatus.ACTIVE);
    setBankAccountId(null);
  };

  const handleSave = async () => {
    if (!amount || isNaN(parseFloat(amount))) {
      showError('Validation Error', 'Please enter a valid amount.', undefined, 'DebtModal');
      return;
    }

    setLoading(true);
    const data = {
      lender: lender.trim() || undefined,
      type,
      originalAmount: parseFloat(amount),
      status,
      bankAccountId: bankAccountId === 'none' ? null : bankAccountId
    };

    const success = await wrapApiCall(
      async () => {
        if (debt) {
          await debtService.updateDebt(debt.id, data as UpdateDebtRequest);
        } else {
          await debtService.createDebt(data as CreateDebtRequest);
        }
      },
      debt ? 'Update Debt Error' : 'Create Debt Error',
      'DebtModal'
    );

    setLoading(false);
    if (success) {
      onSuccess();
      onClose();
    }
  };

  const accountDropdownData = [
    { label: 'None (Unlinked)', value: 'none' },
    ...bankAccounts.map(acc => ({ label: acc.name, value: acc.id }))
  ];

  return (
    <BaseModal
      visible={visible}
      onClose={onClose}
      title={debt ? 'Edit Debt' : 'Add Debt'}
      loading={loading}
      scope="DebtModal"
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.form}>
          <Input
            label="Lender / Name"
            placeholder="e.g. Chase Bank"
            value={lender}
            onChangeText={setLender}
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
            label="Debt Type"
            data={debtTypeData}
            value={type}
            onChange={(item) => setType(item.value as DebtType)}
          />

          <Select
            label="Linked Bank Account"
            data={accountDropdownData}
            value={bankAccountId}
            onChange={(item) => setBankAccountId(item.value)}
          />

          {debt && (
            <Select
              label="Status"
              data={debtStatusData}
              value={status}
              onChange={(item) => setStatus(item.value as DebtStatus)}
            />
          )}

          <Button
            title={debt ? 'Update Debt' : 'Add Debt'}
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
    height: '85%',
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
});
