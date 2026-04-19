import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import Animated, { 
  FadeIn, 
  FadeOut,
  SlideInRight,
  SlideOutLeft,
} from 'react-native-reanimated';
import { X, Calendar as CalendarIcon, DollarSign, Tag, FileText, Landmark, ArrowDownCircle, ArrowUpCircle, ChevronRight, Check, ArrowLeft, Plus, Trash2 } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { TransactionDirection, TransactionStatus, TransactionDirectionLabels, TransactionStatusLabels } from '@/constants';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Fonts } from '@/constants/theme';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { AccountSelect } from '@/components/ui/special-selects/AccountSelect';
import { BudgetSelect } from '@/components/ui/special-selects/BudgetSelect';
import { DebtSelect } from '@/components/ui/special-selects/DebtSelect';
import { GoalSelect } from '@/components/ui/special-selects/GoalSelect';
import { IncomeSelect } from '@/components/ui/special-selects/IncomeSelect';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DatePicker } from '@/components/ui/date-picker';
import { useApiWrapper } from '@/hooks/use-api-wrapper';
import { transactionService, TransactionRequest, TransactionResponse } from '@/services/transaction.service';
import { useError } from '@/context/ErrorContext';
import { AccountModal } from './account-modal';
import { BudgetModal } from './budget-modal';
import { DebtModal } from './debt-modal';
import { SavingGoalModal } from './saving-goal-modal';
import { IncomeModal } from './income-modal';
import { DescriptionModal } from './description-modal';

import { BaseModal } from './ui/base-modal';

interface TransactionModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  transaction?: TransactionResponse | null;
  initialBudgetId?: string;
  initialDebtId?: string;
  initialSavingGoalId?: string;
}

const directionData = Object.entries(TransactionDirectionLabels).map(([value, label]) => ({
  label,
  value: value as TransactionDirection,
  icon: value === TransactionDirection.INFLOW ? ArrowDownCircle : ArrowUpCircle,
  color: value === TransactionDirection.INFLOW ? '#22c55e' : '#ef4444' // Green for Inflow, Red for Outflow
}));

const statusData = Object.entries(TransactionStatusLabels).map(([value, label]) => ({
  label,
  value: value as TransactionStatus,
}));

export function TransactionModal({ 
  visible, 
  onClose, 
  onSuccess, 
  transaction,
  initialBudgetId,
  initialDebtId,
  initialSavingGoalId
}: TransactionModalProps) {
  const router = useRouter();
  const { showError, handleError } = useError();
  const { wrapApiCall } = useApiWrapper();
  const cardBg = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const errorColor = useThemeColor({}, 'expense');

  const [bankAccountId, setBankAccountId] = useState('');
  const [direction, setDirection] = useState<TransactionDirection>(TransactionDirection.OUTFLOW);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString());
  const [merchant, setMerchant] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TransactionStatus>(TransactionStatus.COMPLETED);
  const [isExternal, setIsExternal] = useState(false);

  // New Step state
  const [step, setStep] = useState(1);
  const TOTAL_STEPS = 2;
  const [budgetId, setBudgetId] = useState<string | undefined>(initialBudgetId);
  const [debtId, setDebtId] = useState<string | undefined>(initialDebtId);
  const [savingGoalId, setSavingGoalId] = useState<string | undefined>(initialSavingGoalId);
  const [incomeId, setIncomeId] = useState<string | undefined>(undefined);

  const [submitting, setSubmitting] = useState(false);

  // Quick Create Modals
  const [accountModalVisible, setAccountModalVisible] = useState(false);
  const [budgetModalVisible, setBudgetModalVisible] = useState(false);
  const [debtModalVisible, setDebtModalVisible] = useState(false);
  const [goalModalVisible, setGoalModalVisible] = useState(false);
  const [incomeModalVisible, setIncomeModalVisible] = useState(false);
  const [descriptionModalVisible, setDescriptionModalVisible] = useState(false);

  const resetForm = () => {
    setBankAccountId('');
    setDirection(TransactionDirection.OUTFLOW);
    setAmount('');
    setDate(new Date().toISOString());
    setMerchant('');
    setDescription('');
    setStatus(TransactionStatus.COMPLETED);
    setIsExternal(false);
    setStep(1);
    setBudgetId(initialBudgetId);
    setDebtId(initialDebtId);
    setSavingGoalId(initialSavingGoalId);
    setIncomeId(undefined);
  };

  useEffect(() => {
    if (visible) {
      if (transaction) {
        setBankAccountId(transaction.bankAccountId || 'none');
        setDirection(transaction.direction);
        setAmount(transaction.amount.toString());
        setDate(transaction.date);
        setMerchant(transaction.merchant);
        setDescription(transaction.description || '');
        setStatus(transaction.status);
        setIsExternal(transaction.isExternal);
        setBudgetId(transaction.budgetId || undefined);
        setDebtId(transaction.debtId || undefined);
        setSavingGoalId(transaction.savingGoalId || undefined);
        setIncomeId(transaction.incomeId || undefined);
        setStep(1);
      } else {
        resetForm();
      }
    }
  }, [visible, transaction, initialBudgetId, initialDebtId, initialSavingGoalId]);

  const handleSubmit = async () => {
    if (!amount || !merchant || !date) {
      showError('Missing Fields', 'Please fill in all required fields', undefined, 'TransactionModal');
      return;
    }

    if (budgetId === '') {
      showError('Missing Budget', 'Please select a budget or uncheck the "Part of a budget?" checkbox', undefined, 'TransactionModal');
      return;
    }

    if (debtId === '') {
      showError('Missing Debt', 'Please select a debt or uncheck the "Allocate to Debt?" checkbox', undefined, 'TransactionModal');
      return;
    }

    if (savingGoalId === '') {
      showError('Missing Goal', 'Please select a saving goal or uncheck the "Allocate to Saving Goal?" checkbox', undefined, 'TransactionModal');
      return;
    }

    if (incomeId === '') {
      showError('Missing Income', 'Please select an income source or uncheck the "Link to Income?" checkbox', undefined, 'TransactionModal');
      return;
    }

    const amountVal = parseFloat(amount);
    if (isNaN(amountVal) || amountVal <= 0) {
      showError('Invalid Amount', 'Please enter a valid positive amount', undefined, 'TransactionModal');
      return;
    }

    setSubmitting(true);
    
    const data: TransactionRequest = {
      bankAccountId: bankAccountId === 'none' || !bankAccountId ? null : bankAccountId,
      direction,
      amount: amountVal,
      date: new Date(date).toISOString(),
      merchant,
      description,
      status,
      budgetId: budgetId || undefined,
      debtId: debtId || undefined,
      savingGoalId: savingGoalId || undefined,
      incomeId: incomeId || undefined,
    };

    const apiCall = transaction ? 
      transactionService.updateTransaction(transaction.id, data) : 
      transactionService.createTransaction(data);

    const result = await wrapApiCall(apiCall, 'Save Transaction Error', 'TransactionModal');

    setSubmitting(false);
    
    if (result) {
      onSuccess();
      onClose();
    }
  };

  const handleDelete = async () => {
    if (!transaction) return;

    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction permanently?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete permanently', 
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Confirm Permanent Deletion',
              'Are you sure you want to delete this transaction permanently? This action cannot be undone.',
              [
                { text: 'Cancel', style: 'cancel' },
                { 
                  text: 'Delete Transaction', 
                  style: 'destructive', 
                  onPress: async () => {
                    setSubmitting(true);
                    const result = await wrapApiCall(
                      transactionService.deleteTransaction(transaction.id),
                      'Delete Transaction Error',
                      'TransactionModal'
                    );
                    setSubmitting(false);
                    
                    if (result) {
                      onSuccess();
                      onClose();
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

  const nextStep = () => {
    if (step === 1) {
      if (!amount || !date || !merchant) {
        showError('Missing Fields', 'Please fill in date, amount and merchant', undefined, 'TransactionModal');
        return;
      }
      setStep(2);
    }
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const toggleAllocation = (type: 'budget' | 'debt' | 'goal' | 'income') => {
    if (type === 'budget') {
      if (budgetId !== undefined) {
        setBudgetId(undefined);
      } else {
        setBudgetId('');
        setDebtId(undefined);
        setSavingGoalId(undefined);
        setIncomeId(undefined);
      }
    } else if (type === 'debt') {
      if (debtId !== undefined) {
        setDebtId(undefined);
      } else {
        setDebtId('');
        setBudgetId(undefined);
        setSavingGoalId(undefined);
        setIncomeId(undefined);
      }
    } else if (type === 'goal') {
      if (savingGoalId !== undefined) {
        setSavingGoalId(undefined);
      } else {
        setSavingGoalId('');
        setBudgetId(undefined);
        setDebtId(undefined);
        setIncomeId(undefined);
      }
    } else if (type === 'income') {
      if (incomeId !== undefined) {
        setIncomeId(undefined);
      } else {
        setIncomeId('');
        setBudgetId(undefined);
        setDebtId(undefined);
        setSavingGoalId(undefined);
      }
    }
  };

  const clearAllocations = () => {
    setBudgetId(undefined);
    setDebtId(undefined);
    setSavingGoalId(undefined);
    setIncomeId(undefined);
  };

  return (
    <BaseModal
      visible={visible}
      onClose={onClose}
      title={transaction ? 'Edit Transaction' : 'New Transaction'}
      loading={submitting}
      scope="TransactionModal"
    >
      <View style={{ flex: 1 }}>
        <View style={styles.progressBarContainer}>
          <View>
            <ThemedText style={[styles.stepIndicator, { color: textSecondaryColor }]}>Step {step} of {TOTAL_STEPS}</ThemedText>
          </View>
          <View style={[styles.progressBar, { backgroundColor: borderColor, marginTop: 8 }]}>
            <Animated.View 
              style={[
                styles.progressFill, 
                { 
                  backgroundColor: tintColor,
                  width: `${(step / TOTAL_STEPS) * 100}%` 
                }
              ]} 
            />
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.formScroll} keyboardShouldPersistTaps="handled">
            {step === 1 && (
              <Animated.View entering={FadeIn} exiting={FadeOut} style={styles.stepContainer}>
                <AccountSelect
                  label="Bank Account *"
                  // @ts-ignore
                  disabled={isExternal || !!transaction}
                  value={bankAccountId}
                  onChange={setBankAccountId}
                  onCreateNew={() => setAccountModalVisible(true)}
                />
                <View>
                  {isExternal && (
                    <ThemedText style={{ fontSize: 12, color: textSecondaryColor, marginTop: 4 }}>
                      This is an external transaction. Key fields cannot be modified.
                    </ThemedText>
                  )}
                  {!isExternal && transaction && (
                    <ThemedText style={{ fontSize: 12, color: textSecondaryColor, marginTop: 4 }}>
                      Certain fields cannot be modified during update.
                    </ThemedText>
                  )}
                </View>

                <View style={styles.row}>
                  <View style={{ flex: 1, marginRight: 12 }}>
                    <Input
                      label="Amount *"
                      editable={!isExternal}
                      value={amount}
                      onChangeText={setAmount}
                      keyboardType="decimal-pad"
                      placeholder="0.00"
                      icon={<DollarSign size={20} color={tintColor} />}
                      style={isExternal && { opacity: 0.6 }}
                    />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Select
                      label="Direction *"
                      disabled={isExternal}
                      data={directionData}
                      value={direction}
                      onChange={item => {
                        const newDirection = item.value as TransactionDirection;
                        if (newDirection !== direction) {
                          setDirection(newDirection);
                          clearAllocations();
                        }
                      }}
                      renderLeftIcon={() => {
                        const item = directionData.find(d => d.value === direction);
                        if (item) {
                          const Icon = item.icon;
                          return <Icon size={20} color={item.color} style={{ marginRight: 8 }} />;
                        }
                        return null;
                      }}
                    />
                  </View>
                </View>

                <Input
                  label="Merchant *"
                  value={merchant}
                  onChangeText={setMerchant}
                  placeholder="e.g. Starbucks, Amazon"
                  icon={<Tag size={20} color={tintColor} />}
                />

                <DatePicker
                  label="Date & Time *"
                  value={new Date(date)}
                  mode="datetime"
                  onChange={(newDate) => setDate(newDate.toISOString())}
                  icon={<CalendarIcon size={20} color={tintColor} />}
                />

                <TouchableOpacity 
                  activeOpacity={0.7}
                  onPress={() => setDescriptionModalVisible(true)}
                >
                  <View pointerEvents="none">
                    <Input
                      label="Description (Optional)"
                      value={description}
                      onChangeText={setDescription}
                      placeholder="Small note about this"
                      icon={<FileText size={20} color={tintColor} />}
                      editable={false}
                    />
                  </View>
                </TouchableOpacity>
              </Animated.View>
            )}

            {step === 2 && (
              <Animated.View entering={SlideInRight} exiting={SlideOutLeft} style={styles.stepContainer}>
                <ThemedText style={styles.stepTitle}>Allocate Transaction (Optional)</ThemedText>
                <ThemedText style={{ fontSize: 13, color: textSecondaryColor, marginBottom: 12 }}>
                  You can optionally link this transaction to {direction === TransactionDirection.INFLOW ? "an income source." : "a budget, debt, or saving goal."}
                </ThemedText>
                
                {/* Budget Selection Section */}
                {direction === TransactionDirection.OUTFLOW && (
                  <View style={styles.allocationRow}>
                    <Checkbox
                      label="Part of a budget?"
                      checked={budgetId !== undefined}
                      onCheckedChange={() => toggleAllocation('budget')}
                      containerStyle={styles.checkboxContainer}
                      checkboxStyle={styles.modernCheckbox}
                      labelStyle={styles.checkboxLabel}
                    />

                    {budgetId !== undefined && (
                      <View style={styles.allocationDetails}>
                        <BudgetSelect
                          containerStyle={{ marginBottom: 0 }}
                          value={budgetId}
                          onChange={val => setBudgetId(val || '')}
                          placeholder="Select Budget"
                          onCreateNew={() => setBudgetModalVisible(true)}
                        />
                      </View>
                    )}
                  </View>
                )}

                {/* Debt Selection Section */}
                {direction === TransactionDirection.OUTFLOW && (
                  <View style={styles.allocationRow}>
                    <Checkbox
                      label="Allocate to Debt?"
                      checked={debtId !== undefined}
                      onCheckedChange={() => toggleAllocation('debt')}
                      containerStyle={styles.checkboxContainer}
                      checkboxStyle={styles.modernCheckbox}
                      labelStyle={styles.checkboxLabel}
                    />

                    {debtId !== undefined && (
                      <View style={styles.allocationDetails}>
                        <DebtSelect
                          containerStyle={{ marginBottom: 0 }}
                          value={debtId}
                          onChange={val => setDebtId(val || '')}
                          placeholder="Select Debt"
                          onCreateNew={() => setDebtModalVisible(true)}
                        />
                      </View>
                    )}
                  </View>
                )}

                {/* Saving Selection Section */}
                {direction === TransactionDirection.OUTFLOW && (
                  <View style={styles.allocationRow}>
                    <Checkbox
                      label="Allocate to Saving Goal?"
                      checked={savingGoalId !== undefined}
                      onCheckedChange={() => toggleAllocation('goal')}
                      containerStyle={styles.checkboxContainer}
                      checkboxStyle={styles.modernCheckbox}
                      labelStyle={styles.checkboxLabel}
                    />

                    {savingGoalId !== undefined && (
                      <View style={styles.allocationDetails}>
                        <GoalSelect
                          containerStyle={{ marginBottom: 0 }}
                          value={savingGoalId}
                          onChange={val => setSavingGoalId(val || '')}
                          placeholder="Select Goal"
                          onCreateNew={() => setGoalModalVisible(true)}
                        />
                      </View>
                    )}
                  </View>
                )}

                {/* Income Selection Section */}
                {direction === TransactionDirection.INFLOW && (
                  <View style={styles.allocationRow}>
                    <Checkbox
                      label="Link to Income?"
                      checked={incomeId !== undefined}
                      onCheckedChange={() => toggleAllocation('income')}
                      containerStyle={styles.checkboxContainer}
                      checkboxStyle={styles.modernCheckbox}
                      labelStyle={styles.checkboxLabel}
                    />

                    {incomeId !== undefined && (
                      <View style={styles.allocationDetails}>
                        <IncomeSelect
                          value={incomeId}
                          onChange={val => setIncomeId(val || '')}
                          placeholder="Select Income Source"
                          onCreateNew={() => setIncomeModalVisible(true)}
                        />
                      </View>
                    )}
                  </View>
                )}

                <View style={{ marginTop: 'auto', paddingTop: 20 }}>
                  <ThemedText style={{ fontSize: 13, color: textSecondaryColor, textAlign: 'center', fontStyle: 'italic' }}>
                    Transactions can be tied to at most one entity ({direction === TransactionDirection.INFLOW ? "Income" : "Budget, Debt, or Goal"}).
                  </ThemedText>
                </View>
              </Animated.View>
            )}
          </ScrollView>

        <View style={styles.modalFooter}>
          {transaction && (
            <TouchableOpacity 
              style={[styles.deleteButtonFull, { borderColor: errorColor, marginBottom: 16 }]} 
              onPress={handleDelete}
              disabled={submitting}
            >
              <Trash2 size={20} color={errorColor} style={{ marginRight: 8 }} />
              <ThemedText style={[styles.deleteButtonText, { color: errorColor }]}>
                Delete Transaction
              </ThemedText>
            </TouchableOpacity>
          )}
          <View style={styles.footerActions}>
            {step > 1 && (
              <TouchableOpacity 
                style={[styles.footerButton, styles.backIconBtn, { backgroundColor: 'rgba(0,0,0,0.05)' }]} 
                onPress={prevStep}
              >
                <ArrowLeft size={24} color={textColor} />
              </TouchableOpacity>
            )}

            {step < TOTAL_STEPS ? (
              <View style={styles.finalButtonsRow}>
                <TouchableOpacity 
                  style={[styles.footerButton, styles.nextButton, { backgroundColor: tintColor, flex: 1 }]} 
                  onPress={nextStep}
                >
                  <ThemedText style={styles.nextButtonText}>Next</ThemedText>
                  <ChevronRight size={20} color="#FFF" />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.finalButtonsRow}>
                <TouchableOpacity 
                  style={[styles.footerButton, styles.finishButton, { backgroundColor: tintColor, flex: 1 }]} 
                  onPress={handleSubmit}
                  disabled={submitting}
                >
                  {submitting ? <ActivityIndicator color="#FFF" /> : <ThemedText style={styles.finishButtonText}>{transaction ? 'Update' : 'Create'}</ThemedText>}
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        <AccountModal
          visible={accountModalVisible}
          onClose={() => setAccountModalVisible(false)}
          onSuccess={(account) => {
            if (account) setBankAccountId(account.id);
          }}
        />
        <BudgetModal
          visible={budgetModalVisible}
          onClose={() => setBudgetModalVisible(false)}
          onSuccess={() => {}} // Success is handled by re-fetching in Select
        />
        <DebtModal
          visible={debtModalVisible}
          onClose={() => setDebtModalVisible(false)}
          onSuccess={() => {}}
        />
        <SavingGoalModal
          visible={goalModalVisible}
          onClose={() => setGoalModalVisible(false)}
          onSuccess={() => {}}
        />
        <IncomeModal
          visible={incomeModalVisible}
          onClose={() => setIncomeModalVisible(false)}
          onSuccess={() => {}}
        />
        <DescriptionModal
          visible={descriptionModalVisible}
          onClose={() => setDescriptionModalVisible(false)}
          value={description}
          onSave={setDescription}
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
  modalContainer: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    height: '90%',
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    paddingBottom: 12,
  },
  stepIndicator: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  progressBarContainer: {
    paddingHorizontal: 24,
    marginBottom: 12,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  closeButton: {
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 20,
  },
  formScroll: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 40,
  },
  stepContainer: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 20,
    fontFamily: Fonts.rounded,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
    opacity: 0.8,
    fontFamily: Fonts.rounded,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 14,
    zIndex: 1,
  },
  input: {
    flex: 1,
    height: 56,
    borderWidth: 1.5,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingLeft: 46,
    fontSize: 16,
    fontFamily: Fonts.rounded,
  },
  inputContainer: {
    marginBottom: 16,
    width: '100%',
  },
  dateInputLabel: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
    marginBottom: 8,
    marginLeft: 4,
  },
  dateInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 18,
    paddingHorizontal: 16,
    height: 56,
  },
  dateInputIcon: {
    marginRight: 12,
  },
  dateInputText: {
    fontSize: 16,
    fontFamily: Fonts.rounded,
  },
  dropdown: {
    height: 56,
    borderWidth: 1.5,
    borderRadius: 18,
    paddingHorizontal: 12,
  },
  placeholderStyle: {
    fontSize: 16,
  },
  selectedTextStyle: {
    fontSize: 16,
  },
  pctInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pctSuffix: {
    position: 'absolute',
    right: 14,
    fontSize: 16,
    fontWeight: '700',
    opacity: 0.6,
  },
  allocationRow: {
    marginBottom: 20,
    borderRadius: 22,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  modernCheckbox: {
    width: 28,
    height: 28,
    borderRadius: 10,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  checkboxLabel: {
    fontSize: 17,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  allocationDetails: {
    marginTop: 8,
  },
  splitInputCol: {
    marginBottom: 16,
  },
  progressBarWrapper: {
    height: 4,
    marginTop: 8,
    marginBottom: 4,
  },
  miniProgressBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    borderWidth: 0.5,
  },
  miniProgressFill: {
    height: '100%',
  },
  calculatedPrice: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  splitHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  removeSplitBtn: {
    width: 52,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 16,
  },
  addAnotherBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    marginTop: 4,
  },
  addAnotherText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  totalPercentageContainer: {
    alignItems: 'center',
    marginTop: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  totalPercentageText: {
    fontSize: 16,
    fontWeight: '800',
  },
  modalFooter: {
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  footerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deleteButtonFull: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    width: '100%',
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
  },
  footerButton: {
    height: 60,
    borderRadius: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  backIconBtn: {
    width: 60,
    marginRight: 12,
  },
  nextButton: {
    flex: 1,
  },
  nextButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
    marginRight: 6,
  },
  finalButtonsRow: {
    flex: 1,
    flexDirection: 'row',
  },
  skipButton: {
    flex: 1,
    borderWidth: 1.5,
    marginRight: 12,
  },
  skipButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  finishButton: {
    flex: 1.2,
  },
  finishButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
  },
});
