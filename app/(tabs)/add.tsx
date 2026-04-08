import React, { useState } from 'react';
import { StyleSheet, View, Pressable, ScrollView, SafeAreaView } from 'react-native';
import {Camera, Edit3, ChevronRight, Landmark, Target, PieChart, Coins, Repeat} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { GradientBackground } from '@/components/gradient-background';
import { TransactionModal } from '@/components/transaction-modal';
import { RecurringExpenseModal } from '@/components/recurring-expense-modal';

export function AddTransactionScreen() {
  const router = useRouter();
  const cardBg = useThemeColor({}, 'surface');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');

  const [transactionModalVisible, setTransactionModalVisible] = useState(false);
  const [recurringModalVisible, setRecurringModalVisible] = useState(false);

  const options = [
    {
      id: 'scan',
      title: 'Scan Receipt',
      description: 'Snap a photo and let AI do the work',
      icon: <Camera size={28} color={tintColor} />,
      onPress: () => console.log('Scan Receipt pressed'),
    },
    {
      id: 'manual',
      title: 'Add Transaction',
      description: 'Quickly enter transaction details',
      icon: <Edit3 size={28} color={tintColor} />,
      onPress: () => setTransactionModalVisible(true),
    },
    {
      id: 'recurring',
      title: 'Add Recurring Expense',
      description: 'Subscriptions, bills, and fixed costs',
      icon: <Repeat size={28} color={tintColor} />,
      onPress: () => setRecurringModalVisible(true),
    },
    {
      id: 'budget',
      title: 'Add Budget',
      description: 'Plan and track your budget',
      icon: <PieChart size={28} color={tintColor} />,
      onPress: () => router.push('/budget'),
    },
    {
      id: 'goals',
      title: 'Add Saving Goal',
      description: 'Set and track your saving goals',
      icon: <Target size={28} color={tintColor} />,
      onPress: () => router.push('/goals'),
    },
    {
      id: 'debts',
      title: 'Add Debt',
      description: 'Manage and track your debts',
      icon: <Landmark size={28} color={tintColor} />,
      onPress: () => router.push('/debts'),
    },
    {
      id: 'incomes',
      title: 'Add Income',
      description: 'Track your income sources',
      icon: <Coins size={28} color={tintColor} />,
      onPress: () => router.push('/incomes'),
    },
  ];

  return (
    <ThemedView style={styles.container}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <GradientBackground />
        <SafeAreaView />
        <ThemedView style={styles.header}>
          <ThemedText type="secondary" style={{ fontFamily: Fonts.rounded }}>
            Track your spending
          </ThemedText>
          <ThemedText type="title" style={{ fontFamily: Fonts.rounded }}>
            Add Transaction
          </ThemedText>
        </ThemedView>

        <View style={styles.optionsContainer}>
          {options.map((option) => (
            <Pressable
              key={option.id}
              style={({ pressed }) => [
                styles.optionCard,
                { backgroundColor: cardBg, borderColor, opacity: pressed ? 0.8 : 1 }
              ]}
              onPress={option.onPress}
            >
              <View style={styles.iconContainer}>
                {option.icon}
              </View>
              <ThemedText style={styles.optionTitle}>{option.title}</ThemedText>
              <ThemedText type="secondary" style={styles.optionDescription}>
                {option.description}
              </ThemedText>
            </Pressable>
          ))}
        </View>

        <View style={styles.infoBox}>
          <ThemedText style={[styles.infoText, { color: tintColor }]}>
            Tip: Scanning a receipt is 3x faster and automatically categorizes your recurring expenses.
          </ThemedText>
        </View>
      </ScrollView>

      <TransactionModal
        visible={transactionModalVisible}
        onClose={() => setTransactionModalVisible(false)}
        onSuccess={() => {
          setTransactionModalVisible(false);
          router.push('/history');
        }}
      />

      <RecurringExpenseModal
        visible={recurringModalVisible}
        onClose={() => setRecurringModalVisible(false)}
        onSuccess={() => {
          setRecurringModalVisible(false);
          router.push('/(tabs)');
        }}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingVertical: 20,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
    minHeight: '100%',
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 10,
    justifyContent: 'space-between',
  },
  optionCard: {
    width: '48%',
    aspectRatio: 1,
    padding: 16,
    borderRadius: 24,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 15,
    backgroundColor: 'rgba(26, 107, 74, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
    marginBottom: 4,
    textAlign: 'center',
  },
  optionDescription: {
    fontSize: 11,
    textAlign: 'center',
    opacity: 0.7,
  },
  infoBox: {
    marginTop: 32,
    padding: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(26, 107, 74, 0.05)',
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: 'rgba(26, 107, 74, 0.3)',
  },
  infoText: {
    fontSize: 13,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

export default AddTransactionScreen;
