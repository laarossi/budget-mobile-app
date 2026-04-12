import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { CreditCard, Landmark, Wallet, Coins, Trash2 } from 'lucide-react-native';
import { BankAccountType, BankAccountTypeLabels } from '@/constants';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { BankAccountResponse } from '@/services/bank-account.service';
import { Fonts } from "@/constants/theme";

interface BankAccountCardProps {
  item: BankAccountResponse;
  onPress?: () => void;
  onDelete?: (id: string) => void;
}

export function BankAccountCard({ item, onPress, onDelete }: BankAccountCardProps) {
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');

  const getCardTheme = (type: BankAccountType) => {
    switch (type) {
      case BankAccountType.CREDIT_CARD:
        return {
          bg: '#1A1A1A',
          text: '#FFFFFF',
          secondaryText: 'rgba(255, 255, 255, 0.6)',
          accent: '#FFD700', // Gold
        };
      case BankAccountType.SAVINGS:
        return {
          bg: '#1E3A8A', // Deep Blue
          text: '#FFFFFF',
          secondaryText: 'rgba(255, 255, 255, 0.7)',
          accent: '#60A5FA',
        };
      case BankAccountType.CHECKING:
        return {
          bg: '#065F46', // Emerald Green
          text: '#FFFFFF',
          secondaryText: 'rgba(255, 255, 255, 0.7)',
          accent: '#34D399',
        };
      default:
        return {
          bg: surfaceColor,
          text: textColor,
          secondaryText: textSecondaryColor,
          accent: tintColor,
        };
    }
  };

  const renderIcon = (type: BankAccountType, color?: string) => {
    const iconColor = color || tintColor;
    switch (type) {
      case BankAccountType.CHECKING:
        return <Landmark size={24} color={iconColor} />;
      case BankAccountType.CREDIT_CARD:
        return <CreditCard size={24} color={iconColor} />;
      case BankAccountType.SAVINGS:
        return <Wallet size={24} color={iconColor} />;
      case BankAccountType.OTHER:
        return <Coins size={24} color={iconColor} />;
      default:
        return <Landmark size={24} color={iconColor} />;
    }
  };

  const theme = getCardTheme(item.type);
  const isDarkCard = theme.bg !== surfaceColor;

  return (
    <Card
      style={[
        styles.card,
        {
          backgroundColor: theme.bg,
          borderColor: isDarkCard ? 'transparent' : borderColor,
          shadowOpacity: isDarkCard ? 0.3 : 0.1,
        }
      ]}
      // @ts-ignore
      onPress={onPress}
    >
      <View style={styles.cardTop}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconContainer, { backgroundColor: isDarkCard ? 'rgba(255,255,255,0.1)' : 'rgba(201,168,76,0.1)' }]}>
            {renderIcon(item.type, isDarkCard ? theme.text : tintColor)}
          </View>
          <View style={{ flex: 1 }}>
            <ThemedText 
              style={[styles.accountName, { color: theme.text }]} 
              numberOfLines={1} 
              ellipsizeMode="tail"
            >
              {item.name}
            </ThemedText>
            <ThemedText type="secondary" style={[styles.accountType, { color: theme.secondaryText }]}>
              {BankAccountTypeLabels[item.type]}
            </ThemedText>
          </View>
        </View>
        {onDelete && (
          <View style={styles.topRightActions}>
            <TouchableOpacity onPress={() => onDelete(item.id)} style={styles.deleteButton}>
              <Trash2 size={18} color={isDarkCard ? theme.text : "#FF4B4B"} style={{ opacity: isDarkCard ? 0.8 : 1 }} />
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.balanceContainer}>
        <View>
          <ThemedText type="secondary" style={[styles.balanceLabel, { color: theme.secondaryText }]}>Balance</ThemedText>
          <ThemedText style={[styles.balanceValue, { color: theme.text }]}>${item.balance.toLocaleString()}</ThemedText>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: 24,
    minHeight: 150,
    borderWidth: 1,
    justifyContent: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    backgroundColor: 'transparent',
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'transparent',
  },
  deleteButton: {
    padding: 4,
  },
  cardHeader: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'transparent',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  accountName: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  accountType: {
    fontSize: 12,
    marginTop: -2,
  },
  balanceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    backgroundColor: 'transparent',
    marginTop: 20,
  },
  balanceLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 0,
  },
  balanceValue: {
    fontSize: 22,
    fontWeight: 'bold',
    fontFamily: Fonts.rounded,
  },
});
