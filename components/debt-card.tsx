import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { 
  CreditCard, 
  Banknote, 
  Home, 
  Car, 
  GraduationCap, 
  Briefcase, 
  HeartPulse, 
  Coins, 
  AlertCircle,
  Trash2,
  CheckCircle2
} from 'lucide-react-native';
import { DebtType, Status as DebtStatus, DebtTypeLabels, DebtStatusLabels } from '@/constants';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { DebtResponse } from '@/services/debt.service';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Fonts } from "@/constants/theme";

interface DebtCardProps {
  item: DebtResponse;
  onPress?: () => void;
  onEditIconPress?: () => void;
  onDeletePress?: () => void;
  showDelete?: boolean;
  monthName?: string;
}

export function DebtCard({ 
  item, 
  onPress, 
  onEditIconPress, 
  onDeletePress, 
  showDelete = true,
  monthName
}: DebtCardProps) {
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');

  const renderIcon = (type: DebtType) => {
    const size = 22;
    const color = tintColor;
    switch (type) {
      case DebtType.CREDIT_CARD: return <CreditCard size={size} color={color} />;
      case DebtType.PERSONAL_LOAN: return <Banknote size={size} color={color} />;
      case DebtType.MORTGAGE: return <Home size={size} color={color} />;
      case DebtType.CAR_LOAN: return <Car size={size} color={color} />;
      case DebtType.STUDENT_LOAN: return <GraduationCap size={size} color={color} />;
      case DebtType.LINE_OF_CREDIT: return <Briefcase size={size} color={color} />;
      case DebtType.MEDICAL: return <HeartPulse size={size} color={color} />;
      case DebtType.OTHER: return <Coins size={size} color={color} />;
      default: return <AlertCircle size={size} color={color} />;
    }
  };

  const getStatusColor = (status: DebtStatus) => {
    switch (status) {
      case DebtStatus.ACTIVE: return '#3498DB';
      case DebtStatus.CLOSED: return '#2ECC71';
      case DebtStatus.CANCELLED: return '#E74C3C';
      case DebtStatus.PENDING: return '#F1C40F';
      default: return textSecondaryColor;
    }
  };

  const totalPaidUntilPeriodInclusive = item.totalPaidUntilPeriodInclusive ?? 0;
  const totalPaidInPeriod = item.totalPaidInPeriod ?? 0;
  const originalAmount = item.originalAmount ?? 1; // avoid division by zero

  const basePaid = Math.max(0, totalPaidUntilPeriodInclusive - totalPaidInPeriod);
  
  const overallProgress = Math.min(100, (totalPaidUntilPeriodInclusive / originalAmount) * 100) || 0;
  const baseProgress = Math.min(100, (basePaid / originalAmount) * 100) || 0;
  const periodProgressPercent = Math.min(100 - baseProgress, (totalPaidInPeriod / originalAmount) * 100) || 0;
  
  const isPaid = totalPaidUntilPeriodInclusive >= originalAmount;

  return (
    <Card style={styles.debtItem} onPress={onPress}>
      <View style={styles.topRow}>
        <View style={styles.leftSection}>
          <TouchableOpacity onPress={onEditIconPress} style={styles.iconContainer} disabled={!onEditIconPress}>
            {renderIcon(item.type)}
          </TouchableOpacity>
          <View style={styles.debtInfo}>
            <View style={styles.lenderRow}>
              <ThemedText numberOfLines={1} ellipsizeMode="tail" style={styles.lenderName}>{item.lender || 'Unnamed Lender'}</ThemedText>
            </View>
            <ThemedText type="secondary" style={styles.debtType}>
              {DebtTypeLabels[item.type]}
            </ThemedText>
          </View>
        </View>
        <View style={styles.rightSection}>
          <View style={styles.amountContainer}>
            <ThemedText style={styles.amountText}>${(originalAmount).toLocaleString()}</ThemedText>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
              <ThemedText style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                {DebtStatusLabels[item.status as keyof typeof DebtStatusLabels] || item.status}
              </ThemedText>
            </View>
          </View>
          {showDelete && onDeletePress && (
            <TouchableOpacity onPress={onDeletePress} style={{ padding: 4 }}>
              <Trash2 size={18} color="#FF4B4B" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <View style={styles.paidInPeriodContainer}>
            <View style={[styles.periodDot, { backgroundColor: '#34C759' }]} />
            <ThemedText type="secondary" style={styles.paidText}>
              Paid ${totalPaidInPeriod.toLocaleString()}{monthName ? ` in ${monthName}` : ''}
            </ThemedText>
          </View>
          <View style={styles.progressRight}>
            <ThemedText type="secondary" style={styles.progressPercentage}>
              {overallProgress.toFixed(0)}%
            </ThemedText>
            <ThemedText style={styles.remainingText}>
              • ${(originalAmount - totalPaidUntilPeriodInclusive).toLocaleString()} left
            </ThemedText>
          </View>
        </View>
        <ProgressBar 
          progress={baseProgress} 
          secondaryProgress={periodProgressPercent}
          color={isPaid ? '#2ECC71' : tintColor}
          style={styles.progressBar}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  debtItem: {
    padding: 16,
    marginBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'transparent',
    flex: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(201, 168, 76, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  debtInfo: {
    backgroundColor: 'transparent',
    flex: 1,
  },
  lenderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'transparent',
    marginRight: 10
  },
  lenderName: {
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: Fonts.rounded,
  },
  debtType: {
    fontSize: 12,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'transparent',
  },
  amountContainer: {
    alignItems: 'flex-end',
    backgroundColor: 'transparent',
  },
  amountText: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  progressSection: {
    marginTop: 12,
    backgroundColor: 'transparent',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
    backgroundColor: 'transparent',
  },
  paidInPeriodContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'transparent',
  },
  periodDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  paidText: {
    fontSize: 12,
  },
  progressPercentage: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
  },
  progressRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'transparent',
  },
  remainingText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
    color: '#8E8E93',
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    marginBottom: 10
  },
});
