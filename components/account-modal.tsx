import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Modal, TouchableOpacity, TextInput, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { X, Trash2 } from 'lucide-react-native';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { bankAccountService, BankAccountResponse, AddBankAccountRequest } from '@/services/bank-account.service';
import { BankAccountType, BankAccountTypeLabels } from '@/constants';
import { useError } from '@/context/ErrorContext';
import { useApiWrapper } from '@/hooks/use-api-wrapper';
import { Select } from './ui/select';

import { ErrorModal } from './error-modal';

import { BaseModal } from './ui/base-modal';

interface AccountModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: (account: BankAccountResponse) => void;
  account?: BankAccountResponse | null;
}

const accountTypeData = Object.entries(BankAccountTypeLabels).map(([value, label]) => ({
  label,
  value: value as BankAccountType,
}));

export function AccountModal({ visible, onClose, onSuccess, account }: AccountModalProps) {
  const { showError } = useError();
  const { wrapApiCall } = useApiWrapper();
  const [name, setName] = useState('');
  const [type, setType] = useState<BankAccountType>(BankAccountType.CHECKING);
  const [balance, setBalance] = useState('');
  const [loading, setLoading] = useState(false);

  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const errorColor = useThemeColor({}, 'expense');

  useEffect(() => {
    if (account) {
      setName(account.name);
      setType(account.type);
      setBalance(account.balance.toString());
    } else {
      resetForm();
    }
  }, [account, visible]);

  const resetForm = () => {
    setName('');
    setType(BankAccountType.CHECKING);
    setBalance('');
  };

  const handleSave = async () => {
    if (!name.trim() || !balance || isNaN(parseFloat(balance))) {
      showError('Validation Error', 'Please enter a valid name and balance.', undefined, 'AccountModal');
      return;
    }

    setLoading(true);
    const data: AddBankAccountRequest = {
      name: name.trim(),
      type,
      balance: parseFloat(balance),
    };

    let result: any = null;
    const success = await wrapApiCall(
      async () => {
        let response;
        if (account) {
          response = await bankAccountService.updateAccount(account.id, data);
        } else {
          response = await bankAccountService.createAccount(data);
        }
        result = response.data;
      },
      account ? 'Update Account Error' : 'Create Account Error',
      'AccountModal'
    );

    setLoading(false);
    if (success && result) {
      onSuccess(result);
      onClose();
    }
  };

  const handleDelete = async () => {
    if (!account) return;

    Alert.alert(
      'Delete Account',
      `Are you sure you want to delete "${account.name}" permanently? This will also delete all associated transactions.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete permanently', 
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Confirm Permanent Deletion',
              'This will also delete all associated transactions. This action cannot be undone.',
              [
                { text: 'Cancel', style: 'cancel' },
                { 
                  text: 'Delete Everything', 
                  style: 'destructive', 
                  onPress: async () => {
                    setLoading(true);
                    const success = await wrapApiCall(
                      () => bankAccountService.deleteAccount(account.id),
                      'Delete Account Error',
                      'AccountModal'
                    );
                    setLoading(false);
                    if (success) {
                      onClose();
                      // @ts-ignore - we need to signal deletion
                      onSuccess(null as any);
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

  return (
    <BaseModal
      visible={visible}
      onClose={onClose}
      title={account ? 'Edit Account' : 'New Account'}
      loading={loading}
      scope="AccountModal"
      headerRight={account ? (
        <TouchableOpacity onPress={handleDelete} style={styles.deleteButtonHeader}>
          <Trash2 size={24} color={errorColor} />
        </TouchableOpacity>
      ) : null}
    >
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Account Name</ThemedText>
          <TextInput
            style={[styles.input, { color: textColor, borderColor }]}
            placeholder="e.g. Main Checking"
            placeholderTextColor={secondaryTextColor}
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.inputGroup}>
          <Select
            label="Account Type"
            data={accountTypeData}
            value={type}
            onChange={item => setType(item.value as BankAccountType)}
          />
        </View>

        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Initial Balance</ThemedText>
          <TextInput
            style={[styles.input, { color: textColor, borderColor }]}
            placeholder="0.00"
            placeholderTextColor={secondaryTextColor}
            keyboardType="decimal-pad"
            value={balance}
            onChangeText={setBalance}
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
              {account ? 'Update Account' : 'Create Account'}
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
    maxHeight: '80%',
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
