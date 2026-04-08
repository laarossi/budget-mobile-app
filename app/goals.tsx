import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Dimensions
} from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import {
  Target,
  Calendar,
  Plus,
  X,
  Trash2,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  Banknote,
  Clock,
  ArrowRight
} from 'lucide-react-native';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { savingGoalService, SavingGoalResponse } from '@/services/saving-goal.service';
import { SavingGoalModal } from '@/components/saving-goal-modal';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Fonts } from "@/constants/theme";
import { useError } from '@/context/ErrorContext';
import { GradientBackground } from '@/components/gradient-background';
import { MonthSelector } from '@/components/month-selector';
import { usePeriod } from '@/context/PeriodContext';
import { GoalsSkeleton } from '@/components/ui/screen-skeletons';

const { width } = Dimensions.get('window');

export default function GoalsScreen() {
  const router = useRouter();
  const { showError, handleError } = useError();
  const { currentMonth, currentYear } = usePeriod();
  const monthName = new Date(currentYear, currentMonth - 1).toLocaleString('default', { month: 'long' });

  const cardBg = useThemeColor({}, 'surface');
  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const incomeSecondary = useThemeColor({}, 'incomeSecondary');

  const [goals, setGoals] = useState<SavingGoalResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<SavingGoalResponse | null>(null);

  useFocusEffect(
    useCallback(() => {
      fetchGoals();
    }, [currentMonth, currentYear])
  );

  const fetchGoals = async () => {
    try {
      setLoading(true);
      const res = await savingGoalService.getGoals(currentMonth, currentYear);
      setGoals(res.data);
    } catch (error) {
      handleError(error, 'Fetch Goals Error');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedGoal(null);
    setAdding(false);
  };

  const startEdit = (goal: SavingGoalResponse) => {
    setSelectedGoal(goal);
    setAdding(true);
  };

  const totalSaved = goals.reduce((sum, g) => sum + (g.totalSavedUntilPeriodInclusive ?? g.totalSaved), 0);
  const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  const renderGoalCard = (goal: SavingGoalResponse) => {
    const totalSaved = goal.totalSavedUntilPeriodInclusive ?? goal.totalSaved ?? 0;
    const totalSavedInPeriod = goal.totalSavedInPeriod ?? 0;
    const targetAmount = goal.targetAmount ?? 1;

    const baseSaved = Math.max(0, totalSaved - totalSavedInPeriod);
    
    const progress = Math.min(100, (totalSaved / targetAmount) * 100) || 0;
    const baseProgress = Math.min(100, (baseSaved / targetAmount) * 100) || 0;
    const periodProgressPercent = Math.min(100 - baseProgress, (totalSavedInPeriod / targetAmount) * 100) || 0;
    
    return (
      <TouchableOpacity 
        key={goal.id} 
        style={[styles.goalCard, { backgroundColor: cardBg, borderColor }]}
        onPress={() => router.push(`/saving-goal-transactions/${goal.id}`)}
      >
        <View style={styles.goalHeader}>
          <View style={[styles.iconBox, { backgroundColor: tintColor + '20' }]}>
            <Target size={22} color={tintColor} />
          </View>
          <View style={styles.goalTitleContainer}>
            <ThemedText style={styles.goalName}>{goal.name}</ThemedText>
            <ThemedText type="secondary" style={styles.goalTarget}>
              Target: ${(targetAmount).toLocaleString()}
            </ThemedText>
          </View>
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressInfo}>
            <View style={styles.progressLeft}>
              <ThemedText style={styles.currentAmountText}>${(totalSaved).toLocaleString()}</ThemedText>
              {totalSavedInPeriod > 0 && (
                <View style={styles.periodBadge}>
                  <View style={[styles.periodDot, { backgroundColor: '#34C759' }]} />
                  <ThemedText style={styles.periodText}>+${(totalSavedInPeriod).toLocaleString()} this month</ThemedText>
                </View>
              )}
            </View>
            <ThemedText type="secondary" style={styles.progressPercent}>{progress.toFixed(0)}%</ThemedText>
          </View>
          <ProgressBar 
            progress={baseProgress} 
            secondaryProgress={periodProgressPercent}
            color={progress >= 100 ? '#2ECC71' : tintColor}
            style={styles.progressBar}
          />
          <View style={styles.progressLabels}>
            <ThemedText type="secondary" style={styles.progressText}>
              ${Math.max(0, targetAmount - totalSaved).toLocaleString()} left
            </ThemedText>
            {goal.targetDate && (
              <View style={styles.dateContainer}>
                <Calendar size={12} color={textSecondaryColor} />
                <ThemedText type="secondary" style={styles.dateText}>{goal.targetDate}</ThemedText>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading && !adding && goals.length === 0) {
    return <GoalsSkeleton />;
  }

  return (
    <ThemedView style={styles.container}>
      <GradientBackground />
        <MonthSelector />
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <ThemedView style={[styles.summaryCard, { backgroundColor: cardBg, borderColor }]}>
          <View style={styles.summaryTop}>
            <View>
              <ThemedText type="secondary" style={styles.summaryLabel}>Total Saved</ThemedText>
              <ThemedText style={styles.summaryValue}>${(totalSaved ?? 0).toLocaleString()}</ThemedText>
              <ThemedText type="secondary" style={styles.summaryTotalTarget}>of ${(totalTarget ?? 0).toLocaleString()}</ThemedText>
            </View>
            <View style={[styles.progressCircle, { borderColor: incomeSecondary, borderWidth: 4 }]}>
              <ThemedText style={styles.progressCircleText}>{overallProgress.toFixed(0)}%</ThemedText>
            </View>
          </View>
        </ThemedView>

        <View style={styles.sectionHeader}>
          <ThemedText type="subtitle">Active Goals</ThemedText>
          <TouchableOpacity onPress={() => setAdding(true)}>
            <View style={[styles.addIconSmall, { backgroundColor: tintColor }]}>
              <Plus size={16} color="#FFF" />
            </View>
          </TouchableOpacity>
        </View>

        {goals.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIconContainer, { backgroundColor: tintColor + '10' }]}>
              <Target size={48} color={tintColor} />
            </View>
            <ThemedText style={styles.emptyTitle}>No goals yet</ThemedText>
            <ThemedText type="secondary" style={styles.emptyText}>
              Start saving for your future by creating your first goal.
            </ThemedText>
            <TouchableOpacity 
              style={[styles.emptyButton, { borderColor: tintColor }]}
              onPress={() => setAdding(true)}
            >
              <ThemedText style={{ color: tintColor, fontWeight: '600' }}>Create First Goal</ThemedText>
            </TouchableOpacity>
          </View>
        ) : (
          goals.map(renderGoalCard)
        )}
      </ScrollView>
      
      <TouchableOpacity 
        style={[styles.fab, { backgroundColor: tintColor }]}
        onPress={() => setAdding(true)}
      >
        <Plus size={24} color="#FFF" />
      </TouchableOpacity>

      <SavingGoalModal
        visible={adding}
        onClose={resetForm}
        onSuccess={fetchGoals}
        goal={selectedGoal}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 20,
    paddingBottom: 100,
    minHeight: '100%',
  },
  summaryCard: {
    padding: 24,
    borderRadius: 24,
    marginBottom: 30,
    borderWidth: 1,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  summaryValue: {
    fontSize: 32,
    fontFamily: Fonts.rounded,
    fontWeight: '700',
    lineHeight: 40,
    marginBottom: 4,
  },
  summaryTotalTarget: {
    fontSize: 12,
    marginTop: 2,
  },
  progressCircle: {
    width: 66,
    height: 66,
    borderRadius: 33,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressCircleText: {
    fontSize: 16,
    fontFamily: Fonts.rounded,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  addIconSmall: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goalCard: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 16,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  goalTitleContainer: {
    flex: 1,
  },
  goalName: {
    fontSize: 16,
    fontFamily: Fonts.rounded,
    fontWeight: '600',
  },
  goalTarget: {
    fontSize: 12,
    marginTop: 2,
  },
  goalAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editAction: {
    padding: 8,
    marginRight: 4,
  },
  deleteAction: {
    padding: 8,
  },
  progressSection: {
    marginTop: 4,
    paddingVertical: 2,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 8,
    gap: 8,
  },
  currentAmountText: {
    fontSize: 20,
    fontFamily: Fonts.rounded,
    fontWeight: '700',
    flexShrink: 1,
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '600',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  periodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  periodDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  periodText: {
    fontSize: 12,
    color: '#34C759',
    fontWeight: '600',
  },
  progressText: {
    fontSize: 12,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 12,
    marginLeft: 4,
  },
  formContainer: {
    padding: 24,
    paddingBottom: 40,
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  closeButton: {
    padding: 4,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginLeft: 4,
  },
  input: {
    height: 54,
    borderRadius: 16,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
  },
  amountInputContainer: {
    position: 'relative',
    justifyContent: 'center',
  },
  currencySymbol: {
    position: 'absolute',
    left: 16,
    fontSize: 16,
    fontWeight: '600',
    zIndex: 1,
  },
  amountInput: {
    paddingLeft: 30,
  },
  submitButton: {
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: Fonts.rounded,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptyText: {
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 20,
    marginBottom: 24,
  },
  emptyButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
});
