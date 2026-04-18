import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Zap, TrendingUp, Home, Coffee, ShoppingCart, Heart, Landmark, Repeat } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { TransactionResponse } from '@/services/transaction.service';
import { TransactionDirection } from '@/constants';

interface TransactionItemProps {
  transaction: TransactionResponse;
  onPress?: () => void;
  showAccount?: boolean;
  accountName?: string;
  incomeName?: string;
  budgetName?: string;
  debtName?: string;
  savingGoalName?: string;
  recurringExpenseName?: string;
  isOdd?: boolean;
}

export function TransactionItem({ 
  transaction, 
  onPress, 
  showAccount, 
  accountName, 
  incomeName,
  budgetName,
  debtName,
  savingGoalName,
  recurringExpenseName,
  isOdd 
}: TransactionItemProps) {
  const tintColor = useThemeColor({}, 'tint');
  const incomeColor = useThemeColor({}, 'income');
  const expenseColor = useThemeColor({}, 'expense');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const manualTextColor = useThemeColor({}, 'textSecondary'); // or a specific lighter color if needed
  
  const borderColor = useThemeColor({}, 'border');
  
  const backgroundColor = isOdd 
    ? useThemeColor({}, 'background') 
    : useThemeColor({}, 'surface');

  const getIcon = (merchant: string) => {
    const m = (merchant || '').toLowerCase();
    if (m.includes('starlink') || m.includes('internet') || m.includes('utility')) return <Zap size={20} color={tintColor} />;
    if (m.includes('salary') || m.includes('income')) return <TrendingUp size={20} color={tintColor} />;
    if (m.includes('netflix') || m.includes('rent') || m.includes('home')) return <Home size={20} color={tintColor} />;
    if (m.includes('starbucks') || m.includes('coffee') || m.includes('food')) return <Coffee size={20} color={tintColor} />;
    if (m.includes('grocery') || m.includes('shop')) return <ShoppingCart size={20} color={tintColor} />;
    if (m.includes('gym') || m.includes('health')) return <Heart size={20} color={tintColor} />;
    return <Landmark size={20} color={tintColor} />;
  };

  const getDateParts = (dateString: string) => {
    const date = new Date(dateString);
    
    return {
      day: date.getDate().toString(),
      month: date.toLocaleDateString(undefined, { month: 'short' }).toUpperCase()
    };
  };

  const { day, month } = getDateParts(transaction.date);

  const displayName = transaction.merchant || (transaction.isRecurring && recurringExpenseName) || budgetName || savingGoalName || incomeName || debtName || 'Transaction';

  return (
    <TouchableOpacity 
      style={[styles.transactionItem, { backgroundColor, borderBottomColor: borderColor }]} 
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}
    >
      <View style={styles.dateBlock}>
        <ThemedText style={styles.dateDay}>{day}</ThemedText>
        {month ? <ThemedText style={styles.dateMonth}>{month}</ThemedText> : null}
      </View>
      <View style={styles.leftSection}>
        <View style={styles.iconContainer}>
          {getIcon(transaction.merchant || displayName)}
        </View>
        <View style={styles.info}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <ThemedText numberOfLines={1} ellipsizeMode="tail" style={styles.name}>{displayName}</ThemedText>
            {transaction.isRecurring && (
              <Repeat size={12} color={secondaryTextColor} />
            )}
          </View>
          <View>
            <ThemedText type="secondary" style={styles.category}>
              {transaction.direction === TransactionDirection.INFLOW ? 'Income' : 'Expense'}
            </ThemedText>
            {showAccount && (
              accountName ? (
                <ThemedText type="secondary" style={styles.category}>{accountName}</ThemedText>
              ) : (
                <ThemedText style={[styles.category, { color: manualTextColor }]}>NO ACCOUNT</ThemedText>
              )
            )}
            {incomeName && (
              <ThemedText type="secondary" style={styles.category}>{incomeName}</ThemedText>
            )}
            {budgetName && (
              <ThemedText type="secondary" style={styles.category}>Budget: {budgetName}</ThemedText>
            )}
            {debtName && (
              <ThemedText type="secondary" style={styles.category}>Debt: {debtName}</ThemedText>
            )}
            {savingGoalName && (
              <ThemedText type="secondary" style={styles.category}>Saving: {savingGoalName}</ThemedText>
            )}
            {transaction.isRecurring && recurringExpenseName && recurringExpenseName !== displayName && (
              <ThemedText type="secondary" style={styles.category}>Recurring: {recurringExpenseName}</ThemedText>
            )}
          </View>
        </View>
      </View>
      <ThemedText 
        style={[
          styles.amount, 
          { color: transaction.direction === TransactionDirection.INFLOW ? incomeColor : expenseColor }
        ]}
      >
        {transaction.direction === TransactionDirection.INFLOW ? '+' : '-'}${transaction.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
      </ThemedText>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 0,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  leftSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'transparent',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(201, 168, 76, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'center',
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  category: {
    fontSize: 12,
  },
  dateBlock: {
    width: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  dateDay: {
    marginTop: 5,
    fontSize: 20,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
    lineHeight: 22,
  },
  dateMonth: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    opacity: 0.6,
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
    marginLeft: 12,
    textAlign: 'right',
  },
});
