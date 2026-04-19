import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { CreditCard, Landmark, Wallet, ChevronRight, ChevronLeft, Plus, X, Trash2, Coins, Tag, Briefcase, Cpu } from 'lucide-react-native';
import { BankAccountType, BankAccountTypeLabels } from '@/constants';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { BankAccountCard } from '@/components/bank-account-card';
import { bankAccountService, BankAccountResponse, AddBankAccountRequest } from '@/services/bank-account.service';
import { Fonts } from "@/constants/theme";
import { useError } from '@/context/ErrorContext';
import { GradientBackground } from '@/components/gradient-background';
import { NotFound } from '@/components/ui/not-found';

const accountTypeData = Object.entries(BankAccountTypeLabels).map(([value, label]) => ({
  label,
  value: value as BankAccountType,
}));

export default function AccountsScreen() {
  const router = useRouter();
  const { showError, handleError } = useError();

  const cardBg = useThemeColor({}, 'surface');
  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');

  const [accounts, setAccounts] = useState<BankAccountResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [type, setType] = useState<BankAccountType | null>(BankAccountType.CHECKING);
  const [balance, setBalance] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      fetchAccounts();
    }, [])
  );

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const response = await bankAccountService.getAccounts();
      setAccounts(response.data);
    } catch (error) {
      handleError(error, 'Fetch Accounts Error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddAccount = async () => {
    if (!name || !type || !balance) {
      showError('Missing Info', 'Please fill in all fields');
      return;
    }

    setSubmitting(true);
    try {
      const requestData: AddBankAccountRequest = {
        name,
        type: type as BankAccountType,
        balance: parseFloat(balance),
      };

      if (editingId) {
        const response = await bankAccountService.updateAccount(editingId, requestData);
        const updatedAccounts = accounts.map(acc =>
          acc.id === editingId ? response.data : acc
        );
        setAccounts(updatedAccounts);
        resetForm();
        return;
      }

      const response = await bankAccountService.createAccount(requestData);
      setAccounts([...accounts, response.data]);
      resetForm();
    } catch (error: any) {
      handleError(error, 'Save Account Error');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setAdding(false);
    setEditingId(null);
    setName('');
    setType(BankAccountType.CHECKING);
    setBalance('');
  };

  const handleEditPress = (item: BankAccountResponse) => {
    setEditingId(item.id);
    setName(item.name);
    setType(item.type);
    setBalance(item.balance.toString());
    setAdding(true);
  };

  const handleDeleteAccount = (id: string) => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete this bank account permanently?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete permanently',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Confirm Permanent Deletion',
              'Are you sure you want to delete this bank account and all its transaction history permanently? This action cannot be undone.',
              [
                { text: 'Cancel', style: 'cancel' },
                { 
                  text: 'Delete Everything', 
                  style: 'destructive', 
                  onPress: async () => {
                    try {
                      setLoading(true);
                      await bankAccountService.deleteAccount(id);
                      setAccounts(accounts.filter(acc => acc.id !== id));
                    } catch (error: any) {
                      handleError(error, 'Delete Account Error');
                    } finally {
                      setLoading(false);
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



  const renderItem = ({ item }: { item: BankAccountResponse }) => {
    return (
      <BankAccountCard
        item={item}
        onPress={() => handleEditPress(item)}
        onDelete={handleDeleteAccount}
      />
    );
  };

  return (
    <ThemedView style={styles.container}>
      <GradientBackground />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.sectionHeader}>
            <ThemedText type="subtitle">Your Bank Accounts</ThemedText>
            <TouchableOpacity
              onPress={() => {
                if (adding) {
                  resetForm();
                } else {
                  setAdding(true);
                }
              }}
              style={styles.plusButton}
            >
              {adding ? <X size={24} color={textSecondaryColor} /> : <Plus size={24} color={tintColor} />}
            </TouchableOpacity>
          </View>

          {adding && (
            <Card style={styles.form}>
              <ThemedText style={styles.formTitle}>{editingId ? 'Edit Account' : 'Add New Account'}</ThemedText>

              <Input
                label="Account Name"
                placeholder="My Primary Account"
                value={name}
                onChangeText={setName}
                icon={<Tag size={20} color={textSecondaryColor} />}
              />

              <Input
                label="Balance"
                placeholder="1000"
                value={balance}
                onChangeText={setBalance}
                keyboardType="numeric"
                icon={<Coins size={20} color={textSecondaryColor} />}
              />

              <Select
                label="Account Type"
                data={accountTypeData}
                placeholder="Select Type"
                value={type}
                onChange={item => setType(item.value as BankAccountType)}
              />

              <Button
                title={editingId ? 'Update Account' : 'Add Account'}
                onPress={handleAddAccount}
                loading={submitting}
                style={{ marginTop: 8 }}
              />
            </Card>
          )}

          <View style={styles.listSection}>
            {loading && !adding ? (
              <ActivityIndicator size="small" color={tintColor} style={{ marginTop: 20 }} />
            ) : accounts.length > 0 ? (
              accounts.map((item) => (
                <View key={item.id} style={{ marginBottom: 12 }}>
                  {renderItem({ item })}
                </View>
              ))
            ) : (
              <NotFound
                icon={<Landmark size={48} color={textSecondaryColor} />}
                title="No accounts found"
                description="Add a bank account to start tracking your finances."
                style={{ marginTop: 20 }}
              />
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    minHeight: '100%',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 20,
  },
  plusButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  form: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 24,
    gap: 16,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: Fonts.rounded,
    marginBottom: 8,
  },
  inputContainer: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    height: 52,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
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
    fontFamily: Fonts.rounded,
  },
  selectedTextStyle: {
    fontSize: 16,
    fontFamily: Fonts.rounded,
  },
  submitButton: {
    height: 52,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: Fonts.rounded,
  },
  listSection: {
    gap: 16,
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 40,
  },
});