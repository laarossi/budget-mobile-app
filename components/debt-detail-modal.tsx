import React from 'react';
import {
  StyleSheet,
  View,
  Modal,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { X, Edit2, Calendar, Tag, Clock, DollarSign, CreditCard, Landmark, Home, Car, GraduationCap, Briefcase, HeartPulse, Coins, AlertCircle } from 'lucide-react-native';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Fonts } from '@/constants/theme';
import { DebtResponse } from '@/services/debt.service';
import { DebtType, DebtTypeLabels, DebtStatusLabels } from '@/constants';

import { ErrorModal } from './error-modal';
import {BaseModal} from "@/components/ui/base-modal";

interface DebtDetailModalProps {
  visible: boolean;
  onClose: () => void;
  onEdit: () => void;
  debt: DebtResponse | null;
  getAccountName: (id: string | null) => string;
}

export function DebtDetailModal({ visible, onClose, onEdit, debt, getAccountName }: DebtDetailModalProps) {
  const cardBg = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const expenseColor = useThemeColor({}, 'expense');
  const incomeColor = useThemeColor({}, 'income');

  if (!debt) return null;

  const progress = Math.min(100, (debt.totalPaid / debt.originalAmount) * 100) || 0;
  const isPaid = debt.totalPaid >= debt.originalAmount;

  const getDebtIcon = (type: DebtType) => {
    switch (type) {
      case DebtType.CREDIT_CARD: return CreditCard;
      case DebtType.PERSONAL_LOAN: return DollarSign;
      case DebtType.MORTGAGE: return Home;
      case DebtType.CAR_LOAN: return Car;
      case DebtType.STUDENT_LOAN: return GraduationCap;
      case DebtType.LINE_OF_CREDIT: return Briefcase;
      case DebtType.MEDICAL: return HeartPulse;
      case DebtType.OTHER: return Coins;
      default: return AlertCircle;
    }
  };

  const DetailItem = ({ icon: Icon, label, value, color }: { icon: any, label: string, value: string | React.ReactNode, color?: string }) => (
    <View style={styles.detailItem}>
      <View style={[styles.iconContainer, { backgroundColor: (color || tintColor) + '15' }]}>
        <Icon size={20} color={color || tintColor} />
      </View>
      <View style={styles.detailInfo}>
        <ThemedText style={styles.detailLabel}>{label}</ThemedText>
        {typeof value === 'string' ? (
          <ThemedText style={styles.detailValue}>{value}</ThemedText>
        ) : (
          value
        )}
      </View>
    </View>
  );

  return (
    <BaseModal
      visible={visible}
      onClose={onClose}
      title="Debt Details"
      scope="DebtDetailModal"
      headerRight={
        <TouchableOpacity onPress={onEdit} style={styles.headerButton}>
          <Edit2 size={22} color={tintColor} />
        </TouchableOpacity>
      }
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.amountSection}>
              <ThemedText style={[styles.amountText, { color: expenseColor }]}>
                ${(debt.originalAmount - debt.totalPaid).toLocaleString()}
              </ThemedText>
              <ThemedText type="secondary" style={styles.limitText}>
                Remaining of ${debt.originalAmount.toLocaleString()}
              </ThemedText>
              
              <View style={styles.progressContainer}>
                <View style={[styles.progressBarBg, { backgroundColor: borderColor }]}>
                  <View 
                    style={[
                      styles.progressBarFill, 
                      { 
                        width: `${progress}%`, 
                        backgroundColor: isPaid ? incomeColor : tintColor 
                      }
                    ]} 
                  />
                </View>
                <View style={styles.progressLabels}>
                  <ThemedText style={styles.progressLabel}>
                    Paid: ${debt.totalPaid.toLocaleString()}
                  </ThemedText>
                  <ThemedText style={styles.progressLabel}>
                    {progress.toFixed(0)}%
                  </ThemedText>
                </View>
              </View>
            </View>

            <View style={[styles.divider, { backgroundColor: borderColor }]} />

            <DetailItem 
              icon={Tag} 
              label="Lender" 
              value={debt.lender || 'Unnamed Lender'} 
            />
            
            <DetailItem 
              icon={getDebtIcon(debt.type)} 
              label="Type" 
              value={DebtTypeLabels[debt.type]} 
            />

            <DetailItem 
              icon={Landmark} 
              label="Linked Account" 
              value={getAccountName(debt.bankAccountId)} 
            />

            <DetailItem 
              icon={Clock} 
              label="Status" 
              value={DebtStatusLabels[debt.status as keyof typeof DebtStatusLabels] || debt.status} 
            />

            <DetailItem 
              icon={Calendar} 
              label="Created At" 
              value={new Date(debt.createdAt).toLocaleDateString()} 
            />
          </ScrollView>
    </BaseModal>
  );
}

const styles = StyleSheet.create({
  headerButton: {
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 20,
  },
  scrollContent: {
    padding: 24,
  },
  amountSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  amountText: {
    fontSize: 44,
    fontWeight: '800',
    fontFamily: Fonts.rounded,
    lineHeight: 52,
    paddingVertical: 4,
  },
  limitText: {
    fontSize: 16,
    marginBottom: 16,
  },
  progressContainer: {
    width: '100%',
    marginTop: 8,
  },
  progressBarBg: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(0,0,0,0.5)',
  },
  divider: {
    height: 1,
    marginBottom: 24,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  detailInfo: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 13,
    opacity: 0.6,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
  },
});
