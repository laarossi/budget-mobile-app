import React, { useState, useCallback } from 'react';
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { User, Calendar, Users, Globe, Coins, ArrowLeft, Save } from 'lucide-react-native';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { DatePicker } from '@/components/ui/date-picker';
import { CountryPicker } from 'react-native-country-codes-picker';
import { userService } from '@/services/user.service';
import { useError } from '@/context/ErrorContext';
import {ThemedText} from "@/components/themed-text";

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

export default function EditProfileScreen() {
  const router = useRouter();
  const { showError } = useError();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState<Date>(new Date());
  const [gender, setGender] = useState<string | null>(null);
  const [country, setCountry] = useState<string | null>(null);
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [currency, setCurrency] = useState<string | null>(null);

  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');

  useFocusEffect(
    useCallback(() => {
      fetchUserData();
    }, [])
  );

  const fetchUserData = async () => {
    try {
      const response = await userService.getCurrentUser();
      const user = response.data;
      setFirstName(user.firstName);
      setLastName(user.lastName);
      setGender(user.gender || null);
      setCountry(user.country);
      setCurrency(user.currency);
      if (user.birthDate) {
        setBirthDate(new Date(user.birthDate));
      }
    } catch (error: any) {
      showError('Error', error.message || 'Failed to fetch user data');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!firstName || !lastName || !gender || !country || !currency) {
      showError('Missing Info', 'Please fill in all fields');
      return;
    }

    setSaving(true);
    try {
      await userService.updateUser({
        firstName,
        lastName,
        gender,
        birthDate: birthDate.toISOString().split('T')[0],
        country: country || 'United States',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        currency: currency || 'USD',
      });

      Alert.alert('Success', 'Profile updated successfully', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error: any) {
      showError('Error', error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor, justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={tintColor} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color={textColor} />
          </TouchableOpacity>
          <ThemedText type="subtitle" style={styles.title}>Edit Profile</ThemedText>
          <TouchableOpacity onPress={handleSave} disabled={saving} style={styles.saveButton}>
            {saving ? (
              <ActivityIndicator size="small" color={tintColor} />
            ) : (
              <Save size={24} color={tintColor} />
            )}
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.form}>
            <Input
              label="First Name"
              placeholder="First Name"
              value={firstName}
              onChangeText={setFirstName}
              icon={<User size={20} color={textSecondaryColor} />}
            />

            <Input
              label="Last Name"
              placeholder="Last Name"
              value={lastName}
              onChangeText={setLastName}
              icon={<User size={20} color={textSecondaryColor} />}
            />

            <DatePicker
              label="Birth Date"
              value={birthDate}
              onChange={setBirthDate}
              maximumDate={new Date()}
            />

            <Select
              label="Gender"
              data={genderData}
              placeholder="Select Gender"
              value={gender}
              onChange={item => setGender(item.value)}
              renderLeftIcon={() => (
                <Users size={20} color={textSecondaryColor} style={{ marginRight: 8 }} />
              )}
            />

            <TouchableOpacity 
              onPress={() => setShowCountryPicker(true)}
              activeOpacity={0.7}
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
              label="Currency"
              data={currencyData}
              placeholder="Select Currency"
              value={currency}
              onChange={item => setCurrency(item.value)}
              renderLeftIcon={() => (
                <Coins size={20} color={textSecondaryColor} style={{ marginRight: 8 }} />
              )}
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
          }} lang={""}      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    padding: 5,
  },
  saveButton: {
    padding: 5,
  },
  title: {
    fontFamily: Fonts.rounded,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  form: {
    gap: 20,
    marginTop: 20,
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
});
