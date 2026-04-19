import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Modal, TouchableOpacity, TextInput, ScrollView, Alert, ActivityIndicator, Platform } from 'react-native';
import { X, Trash2, Calendar } from 'lucide-react-native';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { savingGoalService, SavingGoalResponse, CreateSavingGoalRequest, UpdateSavingGoalRequest } from '@/services/saving-goal.service';
import { useError } from '@/context/ErrorContext';
import { useApiWrapper } from '@/hooks/use-api-wrapper';

import { ErrorModal } from './error-modal';

import { BaseModal } from './ui/base-modal';

interface SavingGoalModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  goal?: SavingGoalResponse | null;
}

export function SavingGoalModal({ visible, onClose, onSuccess, goal }: SavingGoalModalProps) {
  const { showError } = useError();
  const { wrapApiCall } = useApiWrapper();
  
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [initialAmount, setInitialAmount] = useState('0');
  const [loading, setLoading] = useState(false);

  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const errorColor = useThemeColor({}, 'expense');

  useEffect(() => {
    if (goal) {
      setName(goal.name);
      setTargetAmount(goal.targetAmount.toString());
      setTargetDate(goal.targetDate || '');
      setStartDate(goal.startDate || '');
      setInitialAmount((goal.initialAmount || 0).toString());
    } else {
      resetForm();
    }
  }, [goal, visible]);

  const resetForm = () => {
    setName('');
    setTargetAmount('');
    setTargetDate('');
    setStartDate(new Date().toISOString().split('T')[0]);
    setInitialAmount('0');
  };

  const handleSave = async () => {
    if (!name.trim() || !targetAmount) {
      showError('Missing Info', 'Name and Target Amount are required', undefined, 'SavingGoalModal');
      return;
    }

    const targetVal = parseFloat(targetAmount);
    if (isNaN(targetVal) || targetVal <= 0) {
      showError('Invalid Amount', 'Target Amount must be a positive number', undefined, 'SavingGoalModal');
      return;
    }

    setLoading(true);
    const initialVal = parseFloat(initialAmount) || 0;
    const data = {
      name: name.trim(),
      targetAmount: targetVal,
      targetDate: targetDate || null,
      startDate: startDate || null,
      initialAmount: initialVal,
    };

    const apiCall = () => goal
      ? savingGoalService.updateGoal(goal.id, data)
      : savingGoalService.createGoal(data);

    const success = await wrapApiCall(
      apiCall, 
      goal ? 'Update Goal Error' : 'Create Goal Error',
      'SavingGoalModal'
    );

    setLoading(false);
    if (success) {
      onSuccess();
      onClose();
    }
  };

  const handleDelete = async () => {
    if (!goal) return;

    Alert.alert(
      'Delete Goal',
      `How would you like to delete "${goal.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete Goal and Keep Transactions',
          style: 'default',
          onPress: () => performDelete('ONLY_SAVING_GOAL')
        },
        { 
          text: 'Delete Goal and Transactions of this month', 
          style: 'destructive',
          onPress: () => performDelete('SAVING_GOAL_AND_CURRENT_MONTH_TRANSACTIONS')
        },
        { 
          text: 'Delete permanently', 
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Confirm Permanent Deletion',
              'This will also delete all related transactions for all months. If you want to keep them, choose "Goal and Transactions of this month" instead.',
              [
                { text: 'Cancel', style: 'cancel' },
                { 
                  text: 'Delete Everything', 
                  style: 'destructive', 
                  onPress: () => performDelete('SAVING_GOAL_AND_ALL_TRANSACTIONS') 
                }
              ]
            );
          }
        }
      ]
    );
  };

  const performDelete = async (strategy: SavingGoalDeletionStrategy) => {
    if (!goal) return;
    
    setLoading(true);
    const success = await wrapApiCall(
      () => savingGoalService.deleteGoal(goal.id, strategy),
      'Delete Goal Error',
      'SavingGoalModal'
    );
    setLoading(false);
    if (success) {
      onClose();
      onSuccess();
    }
  };

  return (
    <BaseModal
      visible={visible}
      onClose={onClose}
      title={goal ? 'Edit Saving Goal' : 'New Saving Goal'}
      loading={loading}
      scope="SavingGoalModal"
      headerRight={goal ? (
        <TouchableOpacity onPress={handleDelete} style={styles.deleteButtonHeader}>
          <Trash2 size={24} color={errorColor} />
        </TouchableOpacity>
      ) : null}
    >
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Goal Name</ThemedText>
          <TextInput
            style={[styles.input, { color: textColor, borderColor }]}
            placeholder="e.g. New Car, Vacation"
            placeholderTextColor={secondaryTextColor}
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
            <ThemedText style={styles.label}>Target Amount</ThemedText>
            <TextInput
              style={[styles.input, { color: textColor, borderColor }]}
              placeholder="0.00"
              placeholderTextColor={secondaryTextColor}
              keyboardType="decimal-pad"
              value={targetAmount}
              onChangeText={setTargetAmount}
            />
          </View>

          <View style={[styles.inputGroup, { flex: 1 }]}>
            <ThemedText style={styles.label}>Initial Amount</ThemedText>
            <TextInput
              style={[styles.input, { color: textColor, borderColor }]}
              placeholder="0.00"
              placeholderTextColor={secondaryTextColor}
              keyboardType="decimal-pad"
              value={initialAmount}
              onChangeText={setInitialAmount}
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Target Date (Optional)</ThemedText>
          <View style={styles.dateInputContainer}>
            <TextInput
              style={[styles.input, { color: textColor, borderColor, flex: 1 }]}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={secondaryTextColor}
              value={targetDate}
              onChangeText={setTargetDate}
            />
            <Calendar size={20} color={secondaryTextColor} style={styles.calendarIcon} />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Start Date</ThemedText>
          <View style={styles.dateInputContainer}>
            <TextInput
              style={[styles.input, { color: textColor, borderColor, flex: 1 }]}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={secondaryTextColor}
              value={startDate}
              onChangeText={setStartDate}
            />
            <Calendar size={20} color={secondaryTextColor} style={styles.calendarIcon} />
          </View>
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
              {goal ? 'Update Goal' : 'Create Goal'}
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
  row: {
    flexDirection: 'row',
  },
  dateInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  calendarIcon: {
    position: 'absolute',
    right: 15,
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
