import React, { useState, useCallback } from 'react';
import { View, StyleSheet, Dimensions, ActivityIndicator } from 'react-native';
import Carousel from 'react-native-reanimated-carousel';
import { TrendingDown, CheckCircle2 } from 'lucide-react-native';
import { useFocusEffect } from '@react-navigation/native';
import { DebtTypeLabels, DebtStatusLabels, Status as DebtStatus } from '@/constants';
import { useThemeColor } from '@/hooks/use-theme-color';
import { usePeriod } from '@/context/PeriodContext';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { DebtCard } from '@/components/debt-card';
import { debtService, DebtResponse } from '@/services/debt.service';
import {Fonts} from "@/constants/theme";

const { width } = Dimensions.get('window');
const CARD_WIDTH = width;

export function DebtCarousel() {
  const { currentMonth, currentYear } = usePeriod();
  const monthName = new Date(currentYear, currentMonth - 1).toLocaleString('default', { month: 'long' });
  const [activeIndex, setActiveIndex] = useState(0);
  const [debts, setDebts] = useState<DebtResponse[]>([]);
  const [loading, setLoading] = useState(true);

  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');

  useFocusEffect(
    useCallback(() => {
      fetchDebts();
    }, [currentMonth, currentYear])
  );

  const fetchDebts = async () => {
    try {
      setLoading(true);
      const response = await debtService.getDebts(currentMonth, currentYear);
      setDebts(response.data);
    } catch (error) {
      console.error('Failed to fetch debts', error);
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

  if (debts.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="subtitle" style={styles.title}>Debt Overview</ThemedText>
      </View>
      
      <Carousel
        loop={false}
        width={CARD_WIDTH}
        height={150}
        data={debts}
        scrollAnimationDuration={500}
        onSnapToItem={(index) => setActiveIndex(index)}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 15 }}>
            <DebtCard
              item={item}
              showDelete={false}
              monthName={monthName}
              onPress={() => {}}
            />
          </View>
        )}
      />

      <View style={styles.pagination}>
        {debts.map((_, index) => (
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
    marginHorizontal: -15,
  },
  centered: {
    height: 190,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 15,
  },
  title: {
    fontSize: 18,
    fontFamily: Fonts.rounded,
  },
  card: {
    borderRadius: 24,
    padding: 20,
    height: 170,
    borderWidth: 1,
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    backgroundColor: 'transparent',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'transparent',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(231, 76, 60, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  debtInfo: {
    backgroundColor: 'transparent',
  },
  lenderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  debtName: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: Fonts.rounded,
  },
  typeText: {
    fontSize: 13,
  },
  statusBadge: {
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  progressContainer: {
    backgroundColor: 'transparent',
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    backgroundColor: 'transparent',
  },
  progressText: {
    fontSize: 15,
  },
  remainingText: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: Fonts.rounded,
  },
  progressBackground: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 6,
    gap: 6,
    paddingHorizontal: 15,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 6,
    marginBottom: 15,
  },
  activeDot: {
    width: 20,
    height: 6,
  },
});
