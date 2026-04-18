import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Landmark, ArrowRight, Briefcase, Tag, Coins, Wallet, Calendar } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { Checkbox } from '@/components/ui/checkbox';
import { onboardingService } from '@/services/onboarding.service';
import { bankAccountService, BankAccountResponse } from '@/services/bank-account.service';
import { useAuth } from '@/context/AuthContext';
import { OnboardingStatus, IncomeSourceType, Period, IncomeSourceTypeLabels, PeriodLabels } from '@/constants';
import { useError } from '@/context/ErrorContext';
import OnboardingHeader from "@/components/onboarding-header";
import { AccountModal } from '@/components/account-modal';

const incomeSourceData = Object.entries(IncomeSourceTypeLabels).map(([value, label]) => {
  let icon: any = Briefcase;
  if (value === IncomeSourceType.SALARY) icon = Briefcase;
  if (value === IncomeSourceType.FREELANCE) icon = Briefcase;
  if (value === IncomeSourceType.INVESTMENT) icon = Coins;
  if (value === IncomeSourceType.BUSINESS) icon = Landmark;
  if (value === IncomeSourceType.OTHER) icon = Tag;
  
  return {
    label,
    value: value as IncomeSourceType,
    icon
  };
});

const frequencyData = Object.entries(PeriodLabels).map(([value, label]) => ({
  label,
  value: value as Period
}));

export default function IncomeScreen() {
  const [amount, setAmount] = useState('');
  const [name, setName] = useState('');
  const [source, setSource] = useState<IncomeSourceType | null>(IncomeSourceType.SALARY);
  const [frequency, setFrequency] = useState<Period | null>(Period.MONTHLY);
  const [bankAccountId, setBankAccountId] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<BankAccountResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingAccounts, setLoadingAccounts] = useState(false);
  const [accountModalVisible, setAccountModalVisible] = useState(false);
  const [nextPaymentDate, setNextPaymentDate] = useState<Date>(new Date());
  const [createPastTransaction, setCreatePastTransaction] = useState(false);
  const [showPastCheckbox, setShowPastCheckbox] = useState(false);
  
  const router = useRouter();
  const { updateOnboardingStatus } = useAuth();
  const { showError, handleError } = useError();
  const insets = useSafeAreaInsets();

  const backgroundColor = '#FFFFFF';
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');

  useEffect(() => {
    loadAccounts();
  }, []);

  useEffect(() => {
    checkPastTransactionEligibility();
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

  const loadAccounts = async () => {
    setLoadingAccounts(true);
    try {
      const response = await bankAccountService.getAccounts();
      setAccounts(response.data);
      if (response.data.length > 0) {
        setBankAccountId(response.data[0].id);
      }
    } catch (error) {
      console.error('Error loading accounts:', error);
    } finally {
      setLoadingAccounts(false);
    }
  };

  const accountData = accounts.map(acc => ({
    label: acc.name,
    value: acc.id,
  }));

  const handleNext = async () => {
    if (!amount || !source || !frequency) {
      showError('Missing Info', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await onboardingService.setIncome({
        amount: parseFloat(amount),
        source: source as IncomeSourceType,
        frequency: frequency as Period,
        name: name || undefined,
        bankAccountId: bankAccountId || undefined,
        nextPaymentDate: nextPaymentDate.toISOString(),
        createPastTransaction: showPastCheckbox ? createPastTransaction : undefined,
      });

      updateOnboardingStatus(OnboardingStatus.INCOME);
      router.push('/onboarding/budget');
    } catch (error: any) {
      handleError(error, 'Error');
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = async () => {
    setLoading(true);
    try {
      await onboardingService.skipIncome();
      updateOnboardingStatus(OnboardingStatus.INCOME);
      router.push('/onboarding/budget');
    } catch (error: any) {
      handleError(error, 'Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor, paddingTop: insets.top }]}>
      <OnboardingHeader 
        currentStep={3}
        totalSteps={4}
        stepLabel="Income" 
        title="Set your monthly"
        titleAccent="income"
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.form}>
            <View style={styles.row}>
              <View style={{ flex: 1.5 }}>
                <Input
                  label="Name (Optional)"
                  placeholder="My Salary"
                  value={name}
                  onChangeText={setName}
                  icon={<Tag size={20} color={textSecondaryColor} />}
                  containerStyle={{ marginBottom: 0 }}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Input
                  label="Amount"
                  placeholder="5000"
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="numeric"
                  icon={<Coins size={20} color={textSecondaryColor} />}
                  containerStyle={{ marginBottom: 0 }}
                />
              </View>
            </View>

            <Select
              label="Source"
              data={incomeSourceData}
              value={source}
              onChange={item => setSource(item.value as IncomeSourceType)}
            />

            <Select
              label="Linked Account"
              data={accountData}
              placeholder={loadingAccounts ? "Loading accounts..." : "Select Account"}
              value={bankAccountId}
              onChange={item => setBankAccountId(item.value)}
              onCreateNew={() => setAccountModalVisible(true)}
              createNewLabel="+ Create New Account"
              renderLeftIcon={() => (
                <Wallet size={20} color={textSecondaryColor} style={{ marginRight: 8 }} />
              )}
            />

            <Select
              label="Frequency"
              data={frequencyData}
              value={frequency}
              onChange={item => setFrequency(item.value as Period)}
            />

            <DatePicker
              label="Next Payment Date"
              value={nextPaymentDate}
              onChange={setNextPaymentDate}
              icon={<Calendar size={20} color={textSecondaryColor} />}
            />

            {showPastCheckbox && (
              <Checkbox
                label="I have already received this income for this month"
                checked={createPastTransaction}
                onCheckedChange={setCreatePastTransaction}
                containerStyle={styles.checkboxContainer}
                labelStyle={styles.checkboxLabel}
              />
            )}

            <Button
              title="Next"
              onPress={handleNext}
              loading={loading}
              icon={<ArrowRight size={20} color="#FFF" />}
              style={{ marginTop: 20, backgroundColor: tintColor }}
            />

            <Button
              variant="ghost"
              title="Skip for now"
              onPress={handleSkip}
              disabled={loading}
              style={{ marginTop: 12 }}
              textStyle={{ color: '#000000' }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <AccountModal
        visible={accountModalVisible}
        onClose={() => setAccountModalVisible(false)}
        onSuccess={(newAccount) => {
          if (newAccount) {
            loadAccounts();
            setBankAccountId(newAccount.id);
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  form: {
    gap: 16,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: -8,
    gap: 12,
  },
  checkboxLabel: {
    fontSize: 14,
    fontFamily: Fonts.medium,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  inputContainer: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
    marginBottom: 10
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    marginTop: 20,
    flex: 1,
    height: '100%',
    fontSize: 16,
    fontFamily: Fonts.rounded,
  },
  dropdown: {
    height: 56,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  placeholderStyle: {
    fontSize: 16,
    fontFamily: Fonts.rounded,
  },
  selectedTextStyle: {
    fontSize: 16,
    fontFamily: Fonts.rounded,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderRadius: 16,
    marginTop: 20,
    gap: 8,
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  skipButton: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
  },
  skipButtonText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
  },
});
