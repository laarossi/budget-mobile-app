import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { ProgressCircle } from '@/components/ui/progress-circle';
import { Card } from '@/components/ui/card';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 40;

interface MonthlySummaryProps {
  monthlyIncome: number;
  monthlyExpense: number;
  monthlySavings: number;
  formatValue: (value: number, isSavings?: boolean) => string;
}

export function MonthlySummary({ 
  monthlyIncome, 
  monthlyExpense, 
  monthlySavings, 
  formatValue 
}: MonthlySummaryProps) {
  const cardBg = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');
  const incomeColor = useThemeColor({}, 'income');
  const expenseColor = useThemeColor({}, 'expense');
  const incomeSecondary = useThemeColor({}, 'incomeSecondary');
  const borderColor = useThemeColor({}, 'border');

  const progressPercent = (monthlyExpense / monthlyIncome) * 100;

  const now = new Date();
  const monthName = now.toLocaleString('default', { month: 'long' });
  const year = now.getFullYear();

  return (
    <View style={styles.container}>
      {/* Monthly Summary Card */}
      <Card style={[styles.card, { minHeight: 140, backgroundColor: cardBg === '#FFFFFF' || cardBg === '#ffffff' ? '#FFFFFF' : cardBg }]}>
        <View style={styles.cardDecorativeCircle} />
        <View style={styles.cardMainSection}>
          <View style={styles.gaugeContainer}>
            <ProgressCircle
              progress={progressPercent / 100}
              size={80}
              thickness={6}
              color={expenseColor}
              unfilledColor={incomeSecondary}
              showsText={true}
              formatText={(progress) => `${Math.round(progress * 100)}%`}
              textStyle={{ fontSize: 14, color: textColor, fontWeight: '600' }}
            >
               <View style={{ position: 'absolute', top: 50, width: '100%', alignItems: 'center' }}>
                  <ThemedText style={{ fontSize: 8, fontWeight: '600', fontFamily: Fonts.rounded, color: secondaryTextColor }}>Spent</ThemedText>
               </View>
            </ProgressCircle>
          </View>
          
          <View style={styles.cardTextContent}>
            <View style={styles.cardHeader}>
              <View>
                <ThemedText type="subtitle" style={{ fontSize: 16, fontFamily: Fonts.rounded }}>
                  Monthly Summary
                </ThemedText>
                <ThemedText type="secondary" style={{ fontSize: 11 }}>
                  {monthName} {year}
                </ThemedText>
              </View>
            </View>

            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <View>
                  <ThemedText type="secondary" style={{ fontSize: 10 }}>Income</ThemedText>
                  <ThemedText style={[styles.statValue, { color: incomeColor }]}>{formatValue(monthlyIncome)}</ThemedText>
                </View>
              </View>

              <View style={styles.statItem}>
                <View>
                  <ThemedText type="secondary" style={{ fontSize: 10 }}>Recurring Expense</ThemedText>
                  <ThemedText style={[styles.statValue, { color: expenseColor }]}>{formatValue(monthlyExpense)}</ThemedText>
                </View>
              </View>

              <View style={styles.statItem}>
                <View>
                  <ThemedText type="secondary" style={{ fontSize: 10 }}>Savings</ThemedText>
                  <ThemedText style={[styles.statValue, { color: tintColor }]}>{formatValue(monthlySavings, true)}</ThemedText>
                </View>
              </View>
            </View>
          </View>
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
  },
  card: {
    width: CARD_WIDTH,
    overflow: 'hidden',
  },
  cardDecorativeCircle: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    top: -50,
    right: -50,
    backgroundColor: 'rgba(46, 204, 138, 0.05)',
    pointerEvents: 'none',
  },
  cardMainSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    backgroundColor: 'transparent',
  },
  cardTextContent: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'center',
  },
  cardHeader: {
    marginBottom: 8,
    backgroundColor: 'transparent',
  },
  gaugeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: 'transparent',
  },
  statItem: {
    backgroundColor: 'transparent',
  },
  statValue: {
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: Fonts.rounded,
  },
});
