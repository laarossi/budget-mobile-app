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
}

export function TransactionItem({ transaction, onPress, showAccount, accountName, incomeName }: TransactionItemProps) {
  const tintColor = useThemeColor({}, 'tint');
  const incomeColor = useThemeColor({}, 'income');
  const expenseColor = useThemeColor({}, 'expense');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const manualTextColor = useThemeColor({}, 'textSecondary'); // or a specific lighter color if needed

  const getIcon = (merchant: string) => {
    const m = merchant.toLowerCase();
    if (m.includes('starlink') || m.includes('internet') || m.includes('utility')) return <Zap size={20} color={tintColor} />;
    if (m.includes('salary') || m.includes('income')) return <TrendingUp size={20} color={tintColor} />;
    if (m.includes('netflix') || m.includes('rent') || m.includes('home')) return <Home size={20} color={tintColor} />;
    if (m.includes('starbucks') || m.includes('coffee') || m.includes('food')) return <Coffee size={20} color={tintColor} />;
    if (m.includes('grocery') || m.includes('shop')) return <ShoppingCart size={20} color={tintColor} />;
    if (m.includes('gym') || m.includes('health')) return <Heart size={20} color={tintColor} />;
    return <Landmark size={20} color={tintColor} />;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  return (
    <TouchableOpacity 
      style={styles.transactionItem} 
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}
    >
      <View style={styles.leftSection}>
        <View style={styles.iconContainer}>
          {getIcon(transaction.merchant)}
        </View>
        <View style={styles.info}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <ThemedText numberOfLines={1} ellipsizeMode="tail" style={styles.name}>{transaction.merchant}</ThemedText>
            {transaction.isRecurring && (
              <Repeat size={12} color={secondaryTextColor} />
            )}
          </View>
          <ThemedText type="secondary" numberOfLines={1} ellipsizeMode="tail" style={styles.category}>
            {transaction.description || 'Transaction'} • {formatDate(transaction.date)}
            {showAccount ? (accountName ? ` • ${accountName}` : <ThemedText style={{ color: manualTextColor }}> • NO ACCOUNT</ThemedText>) : ''}
            {incomeName ? ` • ${incomeName}` : ''}
          </ThemedText>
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
    backgroundColor: 'transparent',
    paddingVertical: 4,
  },
  leftSection: {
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
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
  },
  category: {
    fontSize: 12,
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
});
