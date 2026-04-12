import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Dimensions, ActivityIndicator, TouchableOpacity } from 'react-native';
import Carousel from 'react-native-reanimated-carousel';
import { CreditCard, Landmark, Wallet, Coins, Cpu } from 'lucide-react-native';
import { BankAccountType } from '@/constants';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Card } from '@/components/ui/card';
import { BankAccountCard } from '@/components/bank-account-card';
import { bankAccountService, BankAccountResponse } from '@/services/bank-account.service';
import {Fonts} from "@/constants/theme";

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 40;

export function LinkedAccounts() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [accounts, setAccounts] = useState<BankAccountResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const cardBg = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const response = await bankAccountService.getAccounts();
      setAccounts(response.data);
    } catch (error) {
      console.error('Failed to fetch accounts', error);
    } finally {
      setLoading(false);
    }
  };


  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="small" color={tintColor} />
      </View>
    );
  }

  if (accounts.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="subtitle" style={styles.title}>Linked Accounts</ThemedText></View>
      <Carousel
        loop={false}
        width={CARD_WIDTH}
        height={170}
        data={accounts}
        scrollAnimationDuration={500}
        onSnapToItem={(index) => setActiveIndex(index)}
        renderItem={({ item }) => (
          <BankAccountCard 
            item={item}
            onPress={() => {}}
          />
        )}
      />

      <View style={styles.pagination}>
        {accounts.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              { backgroundColor: index === activeIndex ? tintColor : borderColor },
              index === activeIndex && styles.activeDot,
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
    width: '100%',
  },
  centered: {
    height: 170,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  title: {
    fontSize: 18,
    fontFamily: Fonts.rounded,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '600',
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 12,
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  activeDot: {
    width: 20,
    height: 6,
    borderRadius: 3,
  },
});
