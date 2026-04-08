import React from 'react';
import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { Skeleton } from './skeleton';
import { Card } from './card';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const { width } = Dimensions.get('window');

export function DashboardSkeleton() {
  const theme = useColorScheme() ?? 'light';
  const colors = Colors[theme as keyof typeof Colors];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Greeting Skeleton */}
        <View style={styles.greetingSection}>
          <Skeleton width={200} height={28} borderRadius={4} style={{ marginBottom: 8 }} />
          <Skeleton width={150} height={16} borderRadius={4} />
        </View>

        {/* Circular Progress Skeleton */}
        <View style={styles.mainBudgetContainer}>
          <View style={styles.gaugeContainer}>
            <Skeleton width={180} height={180} borderRadius={90} />
          </View>

          {/* Data Cards Row Skeleton */}
          <View style={styles.dataCardsRow}>
             <Card style={[styles.dataCardFull, { backgroundColor: colors.background }]} variant="outline">
                <Skeleton width="60%" height={20} style={{ alignSelf: 'center', marginBottom: 10 }} />
                <Skeleton width="40%" height={30} style={{ alignSelf: 'center', marginBottom: 5 }} />
                <Skeleton width="30%" height={14} style={{ alignSelf: 'center' }} />
             </Card>
             {[1, 2, 3, 4].map((i) => (
                <Card key={i} style={[styles.dataCard, { backgroundColor: colors.background }]} variant="outline">
                    <Skeleton width="80%" height={14} style={{ marginBottom: 8 }} />
                    <Skeleton width="60%" height={20} style={{ marginBottom: 4 }} />
                    <Skeleton width="40%" height={12} />
                </Card>
             ))}
          </View>
        </View>

        {/* AI Insight Skeleton */}
        <Card style={styles.aiInsightCard}>
          <Skeleton width={100} height={20} style={{ marginBottom: 12 }} />
          <Skeleton width="100%" height={16} style={{ marginBottom: 8 }} />
          <Skeleton width="80%" height={16} style={{ marginBottom: 16 }} />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Skeleton width={80} height={32} borderRadius={16} />
            <Skeleton width={80} height={32} borderRadius={16} />
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

export function DebtsSkeleton() {
    const theme = useColorScheme() ?? 'light';
    const colors = Colors[theme];
    
    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={{ marginBottom: 20 }}>
                    <Skeleton width={150} height={32} style={{ marginBottom: 10 }} />
                    <Skeleton width="100%" height={50} borderRadius={12} />
                </View>
                {[1, 2, 3].map((i) => (
                    <Card key={i} style={{ marginBottom: 16, height: 120 }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 }}>
                            <Skeleton width={120} height={20} />
                            <Skeleton width={60} height={20} borderRadius={10} />
                        </View>
                        <Skeleton width="100%" height={8} borderRadius={4} style={{ marginBottom: 15 }} />
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                            <Skeleton width={80} height={16} />
                            <Skeleton width={80} height={16} />
                        </View>
                    </Card>
                ))}
            </ScrollView>
        </View>
    );
}

export function GoalsSkeleton() {
    const theme = useColorScheme() ?? 'light';
    const colors = Colors[theme];
    
    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <Card style={{ marginBottom: 24, padding: 20 }}>
                    <Skeleton width={150} height={20} style={{ marginBottom: 15 }} />
                    <Skeleton width="100%" height={12} borderRadius={6} style={{ marginBottom: 10 }} />
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Skeleton width={100} height={24} />
                        <Skeleton width={60} height={24} />
                    </View>
                </Card>
                {[1, 2, 3].map((i) => (
                    <Card key={i} style={{ marginBottom: 16, height: 160 }}>
                        <View style={{ flexDirection: 'row', gap: 12, marginBottom: 15 }}>
                            <Skeleton width={40} height={40} borderRadius={20} />
                            <View style={{ flex: 1, justifyContent: 'center' }}>
                                <Skeleton width="60%" height={20} style={{ marginBottom: 4 }} />
                                <Skeleton width="40%" height={14} />
                            </View>
                        </View>
                        <Skeleton width="100%" height={8} borderRadius={4} style={{ marginBottom: 15 }} />
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                            <Skeleton width={100} height={20} />
                            <Skeleton width={80} height={20} />
                        </View>
                    </Card>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 60,
  },
  greetingSection: {
    marginBottom: 30,
  },
  mainBudgetContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  gaugeContainer: {
    marginBottom: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dataCardsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    width: '100%',
  },
  dataCard: {
    width: (width - 40 - 12) / 2,
    padding: 16,
    borderRadius: 20,
  },
  dataCardFull: {
    width: '100%',
    padding: 16,
    borderRadius: 20,
    marginBottom: 0,
  },
  aiInsightCard: {
    padding: 20,
    borderRadius: 24,
    marginBottom: 30,
  },
});
