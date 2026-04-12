import React from 'react';
import {
  StyleSheet,
  View,
  Modal,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { X, Edit2, Calendar, Tag, Clock, DollarSign, Briefcase, TrendingUp, Landmark, Wallet, Gift, HelpCircle } from 'lucide-react-native';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Fonts } from '@/constants/theme';
import { Income } from '@/services/income.service';
import { IncomeSourceType, PeriodLabels, IncomeSourceTypeLabels } from '@/constants';

import { ErrorModal } from './error-modal';
import {BaseModal} from "@/components/ui/base-modal";

interface IncomeDetailModalProps {
  visible: boolean;
  onClose: () => void;
  onEdit: () => void;
  income: Income | null;
}

export function IncomeDetailModal({ visible, onClose, onEdit, income }: IncomeDetailModalProps) {
  const cardBg = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const incomeColor = useThemeColor({}, 'income');

  if (!income) return null;

  const getIncomeIcon = (type: IncomeSourceType) => {
    switch (type) {
      case IncomeSourceType.SALARY: return Briefcase;
      case IncomeSourceType.INVESTMENT: return TrendingUp;
      case IncomeSourceType.BUSINESS: return Landmark;
      case IncomeSourceType.FREELANCE: return Wallet;
      case IncomeSourceType.GIFT: return Gift;
      default: return HelpCircle;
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
      title="Income Details"
      scope="IncomeDetailModal"
      headerRight={
        <TouchableOpacity onPress={onEdit} style={styles.headerButton}>
          <Edit2 size={22} color={tintColor} />
        </TouchableOpacity>
      }
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
            <View style={styles.amountSection}>
              <ThemedText style={[styles.amountText, { color: incomeColor }]}>
                ${income.amount.toLocaleString()}
              </ThemedText>
              <View style={[styles.statusBadge, { backgroundColor: incomeColor + '15' }]}>
                <ThemedText style={[styles.statusText, { color: incomeColor }]}>
                  {PeriodLabels[income.frequency]}
                </ThemedText>
              </View>
            </View>

            <View style={[styles.divider, { backgroundColor: borderColor }]} />

            <DetailItem 
              icon={Tag} 
              label="Name" 
              value={income.name || IncomeSourceTypeLabels[income.source]} 
            />
            
            <DetailItem 
              icon={getIncomeIcon(income.source)} 
              label="Source" 
              value={IncomeSourceTypeLabels[income.source]} 
            />

            <DetailItem 
              icon={Clock} 
              label="Frequency" 
              value={PeriodLabels[income.frequency]} 
            />

            {income.nextPaymentDate && (
              <DetailItem 
                icon={Calendar} 
                label="Next Payment" 
                value={new Date(income.nextPaymentDate).toLocaleDateString()} 
              />
            )}

            <DetailItem 
              icon={Calendar} 
              label="Created At" 
              value={new Date(income.createdAt).toLocaleDateString()} 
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
  statusBadge: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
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
