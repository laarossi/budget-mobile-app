import React, { useState } from 'react';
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
import { Landmark, ArrowRight, CreditCard, Wallet, Plus, Trash2, Tag, Coins } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import OnboardingHeader from '@/components/onboarding-header';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { onboardingService } from '@/services/onboarding.service';
import { useAuth } from '@/context/AuthContext';
import { OnboardingStatus, BankAccountType, BankAccountTypeLabels } from '@/constants';
import { ApiError } from '@/services/api';
import { useError } from '@/context/ErrorContext';

const accountTypeData = Object.entries(BankAccountTypeLabels).map(([value, label]) => ({
  label,
  value: value as BankAccountType,
}));

export default function AccountScreen() {
  const [name, setName] = useState('');
  const [type, setType] = useState<BankAccountType | null>(BankAccountType.CHECKING);
  const [balance, setBalance] = useState('');
  const [loading, setLoading] = useState(false);
  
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

  const handleNext = async () => {
    if (!name || !type || !balance) {
      showError('Missing Info', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await onboardingService.addBankAccount({
        name,
        type: type as BankAccountType,
        balance: parseFloat(balance),
      });

      updateOnboardingStatus(OnboardingStatus.ACCOUNT);
      router.push('/onboarding/income');
    } catch (error: any) {
      handleError(error, 'Error');
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = async () => {
    setLoading(true);
    try {
      await onboardingService.skipAccount();
      updateOnboardingStatus(OnboardingStatus.ACCOUNT);
      router.push('/onboarding/income');
    } catch (error: any) {
      handleError(error, 'Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor, paddingTop: insets.top }]}>
      <OnboardingHeader 
        currentStep={2}
        totalSteps={4}
        stepLabel="Accounts"
        title="Link your bank"
        titleAccent="accounts"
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
            <Input
              label="Account Name"
              placeholder="Main Checking"
              value={name}
              onChangeText={setName}
              icon={<Wallet size={20} color={textSecondaryColor} />}
            />

            <Select
              label="Account Type"
              data={accountTypeData}
              value={type}
              onChange={item => setType(item.value as BankAccountType)}
            />

            <Input
              label="Current Balance"
              placeholder="0.00"
              value={balance}
              onChangeText={setBalance}
              keyboardType="numeric"
              icon={<ThemedText style={{ color: textSecondaryColor, marginRight: 8, fontSize: 18 }}>$</ThemedText>}
            />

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
    gap: 20,
  },
  inputContainer: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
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
