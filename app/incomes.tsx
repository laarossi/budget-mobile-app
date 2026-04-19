import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator, Text,
} from 'react-native';
import { useError } from '@/context/ErrorContext';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Landmark, Briefcase, Plus, Trash2, Coins, ChevronRight, X, Tag, TrendingUp, Wallet, Gift, HelpCircle, DollarSign, AlertCircle } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';
import { IncomeDetailModal } from '@/components/income-detail-modal';
import { IncomeModal } from '@/components/income-modal';
import { GradientBackground } from '@/components/gradient-background';
import { Card } from '@/components/ui/card';
import { NotFound } from '@/components/ui/not-found';
import { incomeService, Income, IncomeDeletionStrategy } from '@/services/income.service';
import { IncomeSourceType, Period, IncomeSourceTypeLabels, PeriodLabels } from '@/constants';
import {SetIncomeRequest} from "@/services/onboarding.service";

const incomeSourceData = Object.entries(IncomeSourceTypeLabels).map(([value, label]) => ({
  label,
  value: value as IncomeSourceType
}));

const frequencyData = Object.entries(PeriodLabels).map(([value, label]) => ({
  label,
  value: value as Period
}));

export default function IncomesScreen() {
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedIncome, setSelectedIncome] = useState<Income | null>(null);

  const router = useRouter();
  const { showError, handleError } = useError();

  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');

  useFocusEffect(
    useCallback(() => {
      fetchIncomes();
    }, [])
  );

  const fetchIncomes = async () => {
    try {
      const response = await incomeService.getIncomes();
      setIncomes(response.data);
    } catch (error) {
      handleError(error, 'Fetch Incomes Error');
    } finally {
      setLoading(false);
    }
  };

  const handleEditPress = (item: Income) => {
    setSelectedIncome(item);
    setDetailModalVisible(true);
  };

  const handleDeleteIncome = (id: string, name?: string) => {
    Alert.alert(
      'Delete Income',
      `How would you like to delete "${name || 'this income source'}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete Income and Keep Transactions',
          style: 'default',
          onPress: () => performDeleteIncome(id, 'ONLY_INCOME')
        },
        { 
          text: 'Delete Income and Transactions of this month', 
          style: 'destructive',
          onPress: () => performDeleteIncome(id, 'INCOME_AND_CURRENT_MONTH_TRANSACTIONS')
        },
        { 
          text: 'Delete permanently', 
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Confirm Permanent Deletion',
              'This will also delete all related transactions for all months. If you want to keep them, choose "Income and Transactions of this month" instead.',
              [
                { text: 'Cancel', style: 'cancel' },
                { 
                  text: 'Delete Everything', 
                  style: 'destructive', 
                  onPress: () => performDeleteIncome(id, 'INCOME_AND_ALL_TRANSACTIONS') 
                }
              ]
            );
          }
        }
      ]
    );
  };

  const performDeleteIncome = async (id: string, strategy: IncomeDeletionStrategy) => {
    try {
      setLoading(true);
      await incomeService.deleteIncome(id, strategy);
      await fetchIncomes();
    } catch (error: any) {
      handleError(error, 'Delete Income Error');
    } finally {
      setLoading(false);
    }
  };

  const getIncomeTheme = (type: IncomeSourceType) => {
    const defaultTheme = {
      bg: '#1E293B', // Slate 800
      text: '#FFFFFF',
      lightBg: '#334155', // Slate 700
      tint: '#94A3B8' // Slate 400
    };

    switch (type) {
      case IncomeSourceType.SALARY:
        return {
          ...defaultTheme,
          icon: <Briefcase size={22} color="#FFFFFF" />,
        };
      case IncomeSourceType.INVESTMENT:
        return {
          ...defaultTheme,
          icon: <TrendingUp size={22} color="#FFFFFF" />,
        };
      case IncomeSourceType.BUSINESS:
        return {
          ...defaultTheme,
          icon: <Landmark size={22} color="#FFFFFF" />,
        };
      case IncomeSourceType.FREELANCE:
        return {
          ...defaultTheme,
          icon: <Wallet size={22} color="#FFFFFF" />,
        };
      case IncomeSourceType.GIFT:
        return {
          ...defaultTheme,
          icon: <Gift size={22} color="#FFFFFF" />,
        };
      default:
        return {
          ...defaultTheme,
          icon: <HelpCircle size={22} color="#FFFFFF" />,
        };
    }
  };

  const renderIncomeItem = (item: Income) => {
    const theme = getIncomeTheme(item.source);

    // @ts-ignore
    // @ts-ignore
    return (
      <Card
        key={item.id}
        style={[styles.incomeCard, {
          backgroundColor: theme.bg,
          borderColor: 'transparent',
          borderWidth: 0
        }]}
        // @ts-ignore
        onPress={() => handleEditPress(item)}
      >
        <View style={styles.cardTop}>
          <View style={styles.cardHeader}>
            <View>
              <ThemedText style={[styles.incomeSource, { color: '#FFFFFF' }]}>
                {item.name || IncomeSourceTypeLabels[item.source]}
              </ThemedText>
              <ThemedText style={[styles.incomeFrequency, { color: '#FFFFFF', opacity: 0.8 }]}>
                {PeriodLabels[item.frequency]}
              </ThemedText>
            </View>
          </View>
          <TouchableOpacity onPress={() => handleDeleteIncome(item.id, item.name)} style={[styles.deleteButton, { backgroundColor: 'rgba(255, 255, 255, 0.15)' }]}>
            <Trash2 size={18} color={'#FFFFFF'} style={{ opacity: 0.8 }} />
          </TouchableOpacity>
        </View>

        <View style={styles.amountContainer}>
          <View>
            <View style={styles.amountRow}>
              <DollarSign size={24} color={'#FFFFFF'} />
              <Text style={[styles.incomeAmount, { color: '#FFFFFF' }]}>
                {item.amount.toLocaleString()}
              </Text>
            </View>
          </View>
        </View>
      </Card>
    );
  };

  return (
    <ThemedView style={styles.container}>
      <GradientBackground />
      <View style={{ flex: 1 }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.sectionHeader}>
              <ThemedText type="subtitle">Your Income Sources</ThemedText>
              <TouchableOpacity 
                onPress={() => {
                  setSelectedIncome(null);
                  setModalVisible(true);
                }} 
                style={styles.plusButton}
              >
                <Plus size={24} color={tintColor} />
              </TouchableOpacity>
            </View>

            <View style={styles.listSection}>
              {loading ? (
                <ActivityIndicator size="small" color={tintColor} style={{ marginTop: 20 }} />
              ) : incomes.length > 0 ? (
                incomes.map((item) => renderIncomeItem(item))
              ) : (
                <NotFound
                  icon={<AlertCircle size={48} color={textSecondaryColor} />}
                  title="No incomes added yet"
                  description="Add your salary, investments, or other income sources to track your total earnings."
                  actionTitle="Add Income"
                  onAction={() => {
                    setSelectedIncome(null);
                    setModalVisible(true);
                  }}
                />
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
        <IncomeModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          onSuccess={fetchIncomes}
          income={selectedIncome}
        />

        <IncomeDetailModal
          visible={detailModalVisible}
          onClose={() => setDetailModalVisible(false)}
          onEdit={() => {
            setDetailModalVisible(false);
            setModalVisible(true);
          }}
          income={selectedIncome}
        />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  plusButton: {
    padding: 5,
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
    marginTop: 20,
    marginBottom: 20,
  },
  form: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    gap: 16,
    marginBottom: 24,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
    marginBottom: 4,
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
    height: 50,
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
    height: 50,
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
  submitButton: {
    height: 50,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  listSection: {
    gap: 12,
  },
  incomeCard: {
    padding: 24,
    borderRadius: 24,
    marginBottom: 16,
    minHeight: 140,
    justifyContent: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 0,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  incomeSource: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  incomeFrequency: {
    fontSize: 13,
    fontWeight: '500',
    fontFamily: Fonts.rounded,
    marginTop: 2,
  },
  deleteButton: {
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 10,
  },
  amountContainer: {
    marginTop: 16,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  incomeAmount: {
    fontSize: 32,
    fontWeight: '800',
    fontFamily: Fonts.rounded,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
});
