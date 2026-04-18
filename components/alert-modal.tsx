import React, { useState, useEffect } from 'react';
import { StyleSheet, View, TouchableOpacity, TextInput, ScrollView, ActivityIndicator } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { ThemedText } from './themed-text';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { alertService, AlertRequest } from '@/services/alert.service';
import { budgetService, Budget } from '@/services/budget.service';
import { savingGoalService, SavingGoalResponse } from '@/services/saving-goal.service';
import { debtService, DebtResponse } from '@/services/debt.service';
import { bankAccountService, BankAccountResponse } from '@/services/bank-account.service';
import { useError } from '@/context/ErrorContext';
import { useApiWrapper } from '@/hooks/use-api-wrapper';
import { BaseModal } from './ui/base-modal';

interface AlertModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type AlertTargetType = 'budget' | 'debt' | 'savingGoal' | 'bankAccount';

export function AlertModal({ visible, onClose, onSuccess }: AlertModalProps) {
  const { showError } = useError();
  const { wrapApiCall } = useApiWrapper();
  
  const [name, setName] = useState('');
  const [threshold, setThreshold] = useState('');
  const [targetType, setTargetType] = useState<AlertTargetType>('budget');
  const [targetId, setTargetId] = useState<string>('');
  
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [debts, setDebts] = useState<DebtResponse[]>([]);
  const [goals, setGoals] = useState<SavingGoalResponse[]>([]);
  const [accounts, setAccounts] = useState<BankAccountResponse[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(false);
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [showTargetPicker, setShowTargetPicker] = useState(false);

  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');

  useEffect(() => {
    if (visible) {
      resetForm();
      fetchData();
    }
  }, [visible]);

  const resetForm = () => {
    setName('');
    setThreshold('');
    setTargetType('budget');
    setTargetId('');
  };

  const fetchData = async () => {
    setFetchingData(true);
    try {
      const [budgetsRes, debtsRes, goalsRes, accountsRes] = await Promise.all([
        budgetService.getBudgets(),
        debtService.getDebts(),
        savingGoalService.getGoals(),
        bankAccountService.getAccounts()
      ]);
      
      setBudgets(budgetsRes.data);
      setDebts(debtsRes.data);
      setGoals(goalsRes.data);
      setAccounts(accountsRes.data);
      
      // Set default targetId if available
      if (budgetsRes.data.length > 0) setTargetId(budgetsRes.data[0].id);
    } catch (error) {
      console.error('Failed to fetch data for alert modal:', error);
    } finally {
      setFetchingData(false);
    }
  };

  const handleTargetTypeChange = (type: AlertTargetType) => {
    setTargetType(type);
    setShowTypePicker(false);
    
    // Set first available item as default
    if (type === 'budget' && budgets.length > 0) setTargetId(budgets[0].id);
    else if (type === 'debt' && debts.length > 0) setTargetId(debts[0].id);
    else if (type === 'savingGoal' && goals.length > 0) setTargetId(goals[0].id);
    else if (type === 'bankAccount' && accounts.length > 0) setTargetId(accounts[0].id);
    else setTargetId('');
  };

  const handleSave = async () => {
    if (!name.trim() || !threshold || isNaN(parseFloat(threshold)) || !targetId) {
      showError('Validation Error', 'Please fill in all fields correctly.', undefined, 'AlertModal');
      return;
    }

    setLoading(true);
    const request: AlertRequest = {
      name: name.trim(),
      threshold: parseFloat(threshold),
      budgetId: targetType === 'budget' ? targetId : undefined,
      debtId: targetType === 'debt' ? targetId : undefined,
      savingGoalId: targetType === 'savingGoal' ? targetId : undefined,
      bankAccountId: targetType === 'bankAccount' ? targetId : undefined,
    };

    const success = await wrapApiCall(
      () => alertService.createAlert(request),
      'Create Alert Error',
      'AlertModal'
    );

    setLoading(false);
    if (success) {
      onSuccess();
      onClose();
    }
  };

  const getTargetName = (id: string) => {
    if (targetType === 'budget') return budgets.find(b => b.id === id)?.name || 'Select Budget';
    if (targetType === 'debt') return debts.find(d => d.id === id)?.lender || 'Select Debt';
    if (targetType === 'savingGoal') return goals.find(g => g.id === id)?.name || 'Select Goal';
    if (targetType === 'bankAccount') return accounts.find(a => a.id === id)?.name || 'Select Account';
    return 'Select Target';
  };

  const targetTypeLabels = {
    budget: 'Budget',
    debt: 'Debt',
    savingGoal: 'Saving Goal',
    bankAccount: 'Bank Account'
  };

  return (
    <BaseModal
      visible={visible}
      onClose={onClose}
      title="Create Alert"
    >
      <ScrollView style={styles.form}>
        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Alert Name</ThemedText>
          <TextInput
            style={[styles.input, { borderColor, color: useThemeColor({}, 'text') }]}
            placeholder="e.g., High Spending Alert"
            placeholderTextColor={secondaryTextColor}
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Alert Type</ThemedText>
          <TouchableOpacity
            style={[styles.pickerButton, { borderColor }]}
            onPress={() => setShowTypePicker(!showTypePicker)}
          >
            <ThemedText>{targetTypeLabels[targetType]}</ThemedText>
            <ChevronDown size={20} color={secondaryTextColor} />
          </TouchableOpacity>
          
          {showTypePicker && (
            <View style={styles.pickerOptions}>
              {(Object.keys(targetTypeLabels) as AlertTargetType[]).map((type) => (
                <TouchableOpacity
                  key={type}
                  style={styles.pickerOption}
                  onPress={() => handleTargetTypeChange(type)}
                >
                  <ThemedText style={targetType === type ? { color: tintColor, fontWeight: '600' } : {}}>
                    {targetTypeLabels[type]}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Target {targetTypeLabels[targetType]}</ThemedText>
          <TouchableOpacity
            style={[styles.pickerButton, { borderColor }]}
            onPress={() => setShowTargetPicker(!showTargetPicker)}
            disabled={fetchingData}
          >
            {fetchingData ? (
              <ActivityIndicator size="small" color={tintColor} />
            ) : (
              <ThemedText>{getTargetName(targetId)}</ThemedText>
            )}
            <ChevronDown size={20} color={secondaryTextColor} />
          </TouchableOpacity>
          
          {showTargetPicker && (
            <View style={styles.pickerOptions}>
              {targetType === 'budget' && budgets.map(b => (
                <TouchableOpacity key={b.id} style={styles.pickerOption} onPress={() => { setTargetId(b.id); setShowTargetPicker(false); }}>
                  <ThemedText style={targetId === b.id ? { color: tintColor, fontWeight: '600' } : {}}>{b.name}</ThemedText>
                </TouchableOpacity>
              ))}
              {targetType === 'debt' && debts.map(d => (
                <TouchableOpacity key={d.id} style={styles.pickerOption} onPress={() => { setTargetId(d.id); setShowTargetPicker(false); }}>
                  <ThemedText style={targetId === d.id ? { color: tintColor, fontWeight: '600' } : {}}>{d.lender}</ThemedText>
                </TouchableOpacity>
              ))}
              {targetType === 'savingGoal' && goals.map(g => (
                <TouchableOpacity key={g.id} style={styles.pickerOption} onPress={() => { setTargetId(g.id); setShowTargetPicker(false); }}>
                  <ThemedText style={targetId === g.id ? { color: tintColor, fontWeight: '600' } : {}}>{g.name}</ThemedText>
                </TouchableOpacity>
              ))}
              {targetType === 'bankAccount' && accounts.map(a => (
                <TouchableOpacity key={a.id} style={styles.pickerOption} onPress={() => { setTargetId(a.id); setShowTargetPicker(false); }}>
                  <ThemedText style={targetId === a.id ? { color: tintColor, fontWeight: '600' } : {}}>{a.name}</ThemedText>
                </TouchableOpacity>
              ))}
              {targetType === 'budget' && budgets.length === 0 && <ThemedText style={styles.emptyText}>No budgets found</ThemedText>}
              {targetType === 'debt' && debts.length === 0 && <ThemedText style={styles.emptyText}>No debts found</ThemedText>}
              {targetType === 'savingGoal' && goals.length === 0 && <ThemedText style={styles.emptyText}>No goals found</ThemedText>}
              {targetType === 'bankAccount' && accounts.length === 0 && <ThemedText style={styles.emptyText}>No accounts found</ThemedText>}
            </View>
          )}
        </View>

        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Threshold Amount ($)</ThemedText>
          <TextInput
            style={[styles.input, { borderColor, color: useThemeColor({}, 'text') }]}
            placeholder="0.00"
            placeholderTextColor={secondaryTextColor}
            keyboardType="numeric"
            value={threshold}
            onChangeText={setThreshold}
          />
          <ThemedText style={styles.helpText}>
            You will be notified when this amount is reached.
          </ThemedText>
        </View>

        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: tintColor }]}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <ThemedText style={styles.saveButtonText}>Create Alert</ThemedText>
          )}
        </TouchableOpacity>
      </ScrollView>
    </BaseModal>
  );
}

const styles = StyleSheet.create({
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontFamily: Fonts.rounded,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 15,
    fontSize: 16,
  },
  pickerButton: {
    height: 50,
    borderWidth: 1,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
  },
  pickerOptions: {
    marginTop: 5,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 12,
    overflow: 'hidden',
  },
  pickerOption: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  helpText: {
    fontSize: 12,
    marginTop: 5,
    opacity: 0.6,
  },
  saveButton: {
    height: 55,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  saveButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  emptyText: {
    padding: 15,
    textAlign: 'center',
    opacity: 0.5,
  }
});
