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
  Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { User, Calendar, Users, ArrowRight, Globe, Coins } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import OnboardingHeader from '@/components/onboarding-header';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { DatePicker } from '@/components/ui/date-picker';
import { CountryPicker } from 'react-native-country-codes-picker';
import { onboardingService } from '@/services/onboarding.service';
import { useAuth } from '@/context/AuthContext';
import { OnboardingStatus } from '@/constants';
import { ApiError } from '@/services/api';
import { useError } from '@/context/ErrorContext';

const genderData = [
  { label: 'Male', value: 'Male' },
  { label: 'Female', value: 'Female' },
  { label: 'Other', value: 'Other' },
];


const currencyData = [
  { label: 'USD ($)', value: 'USD' },
  { label: 'EUR (€)', value: 'EUR' },
  { label: 'GBP (£)', value: 'GBP' },
  { label: 'AED (د.إ)', value: 'AED' },
  { label: 'SAR (ر.س)', value: 'SAR' },
  { label: 'EGP (ج.م)', value: 'EGP' },
  { label: 'INR (₹)', value: 'INR' },
  { label: 'JPY (¥)', value: 'JPY' },
  { label: 'CNY (¥)', value: 'CNY' },
  { label: 'AUD ($)', value: 'AUD' },
  { label: 'CAD ($)', value: 'CAD' },
  { label: 'CHF (Fr.)', value: 'CHF' },
  { label: 'KWD (د.ك)', value: 'KWD' },
  { label: 'QAR (ر.ق)', value: 'QAR' },
  { label: 'BHD (ب.د)', value: 'BHD' },
  { label: 'OMR (ر.ع.)', value: 'OMR' },
  { label: 'JOD (د.أ)', value: 'JOD' },
  { label: 'TRY (₺)', value: 'TRY' },
  { label: 'RUB (₽)', value: 'RUB' },
  { label: 'BRL (R$)', value: 'BRL' },
  { label: 'ZAR (R)', value: 'ZAR' },
  { label: 'MXN ($)', value: 'MXN' },
];

export default function PersonalInfoScreen() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState<Date>(new Date());
  const [gender, setGender] = useState<string | null>(null);
  const [country, setCountry] = useState<string | null>(null);
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [currency, setCurrency] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();
  const { updateOnboardingStatus } = useAuth();
  const { showError } = useError();
  const insets = useSafeAreaInsets();

  const backgroundColor = '#FFFFFF';
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');

  const handleNext = async () => {
    if (!firstName || !lastName || !birthDate || !gender || !country || !currency) {
      showError('Missing Info', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await onboardingService.updatePersonalInfo({
        firstName,
        lastName,
        gender,
        birthDate: birthDate.toISOString().split('T')[0],
        country: country || 'United States',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      });

      updateOnboardingStatus(OnboardingStatus.PERSONAL_DATA);
      router.push('/onboarding/account');
    } catch (error: any) {
      if (error instanceof ApiError && error.isDuplicate) {
        showError('Duplicate Information', error.message);
      } else {
        showError('Error', error.message || 'Failed to save personal info');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor, paddingTop: insets.top }]}>
      <OnboardingHeader 
        currentStep={1}
        totalSteps={4}
        stepLabel="Personal"
        title="Tell us about"
        titleAccent="yourself"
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
              <View style={{ flex: 1, marginRight: 8 }}>
                <Input
                  label="First Name"
                  placeholder="John"
                  value={firstName}
                  onChangeText={setFirstName}
                  autoCapitalize="words"
                  icon={<User size={20} color={textSecondaryColor} />}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Input
                  label="Last Name"
                  placeholder="Doe"
                  value={lastName}
                  onChangeText={setLastName}
                  autoCapitalize="words"
                  icon={<User size={20} color={textSecondaryColor} />}
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <DatePicker
                  label="Birth Date"
                  value={birthDate}
                  onChange={setBirthDate}
                  maximumDate={new Date()}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Select
                  label="Gender"
                  data={genderData}
                  value={gender}
                  onChange={item => setGender(item.value)}
                />
              </View>
            </View>

            <TouchableOpacity 
              onPress={() => setShowCountryPicker(true)}
              activeOpacity={0.7}
              style={{ marginTop: -20 }}
            >
              <Input
                label="Country"
                value={country || ''}
                placeholder="Select your country"
                editable={false}
                pointerEvents="none"
                icon={<Globe size={20} color={textSecondaryColor} />}
              />
            </TouchableOpacity>

            <Select
              label="Preferred Currency"
              data={currencyData}
              value={currency}
              onChange={item => setCurrency(item.value)}
              renderLeftIcon={() => (
                <Coins size={20} color={textSecondaryColor} style={{ marginRight: 8 }} />
              )}
            />

            <Button
              title="Continue"
              onPress={handleNext}
              loading={loading}
              icon={<ArrowRight size={20} color="#FFF" />}
              style={{ marginTop: 20, backgroundColor: tintColor }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <CountryPicker
        show={showCountryPicker}
        pickerButtonOnPress={(item) => {
          setCountry(item.name.en);
          setShowCountryPicker(false);
        }}
        onBackdropPress={() => setShowCountryPicker(false)}
        style={{
          modal: {
            height: 500,
          },
        }} lang={""} 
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
    gap: 24,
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
  row: {
    flexDirection: 'row',
    gap: 16,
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  skipButton: {
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipButtonText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalContent: {
    borderRadius: 20,
    overflow: 'hidden',
    alignItems: 'center',
    paddingTop: 8,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 16,
    gap: 20,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
  },
  modalButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
});
