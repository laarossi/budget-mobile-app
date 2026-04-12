import React, { useState, useEffect } from 'react';
import { Select, type SelectItem } from '@/components/ui/select';
import { bankAccountService, type BankAccountResponse } from '@/services/bank-account.service';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ViewStyle, StyleSheet, View, StyleProp, TextStyle } from 'react-native';
import { BankAccountType, BankAccountTypeLabels } from '@/constants';
import { ThemedText } from '@/components/themed-text';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

interface AccountSelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
  selectedTextStyle?: StyleProp<TextStyle>;
  disabled?: boolean;
  onCreateNew?: () => void;
}

export function AccountSelect({ 
  label = "Account", 
  value, 
  onChange, 
  error, 
  placeholder = "Select an account",
  style,
  selectedTextStyle,
  disabled = false,
  onCreateNew
}: AccountSelectProps) {
  const [accounts, setAccounts] = useState<SelectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const tintColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');

  const getCardColor = (type: BankAccountType) => {
    switch (type) {
      case BankAccountType.CREDIT_CARD: return '#1A1A1A';
      case BankAccountType.SAVINGS: return '#1E3A8A';
      case BankAccountType.CHECKING: return '#065F46';
      default: return '#666';
    }
  };

  const formatCurrency = (amount: number) => {
    return `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const renderAccountItem = (item: SelectItem) => {
    const isSelected = item.value === value;
    const account = (item as any).raw as BankAccountResponse;
    const color = getCardColor(account?.type || BankAccountType.OTHER);
    
    return (
      <View style={[
        styles.itemContainer,
        isSelected && { backgroundColor: `${tintColor}20` }
      ]}>
        <View style={[styles.miniCard, { backgroundColor: color }]}>
          <MaterialCommunityIcons 
            name={item.icon ? (item as any).iconName : 'bank'} 
            size={14} 
            color="#FFF" 
          />
        </View>
        <View style={styles.itemTextContainer}>
          <View style={styles.itemLabelRow}>
            <ThemedText 
              style={styles.itemLabel} 
              numberOfLines={1} 
              ellipsizeMode="tail"
            >
              {item.label}
            </ThemedText>
            {account && (
              <ThemedText style={styles.itemBalance}>
                {formatCurrency(account.balance)}
              </ThemedText>
            )}
          </View>
          <ThemedText type="secondary" style={styles.itemSubtext}>
            {account ? BankAccountTypeLabels[account.type] : 'Account'}
          </ThemedText>
        </View>
      </View>
    );
  };

  const renderSelected = () => {
    const selectedItem = accounts.find(a => a.value === value);
    if (!selectedItem) return null;

    const account = (selectedItem as any).raw as BankAccountResponse;
    const color = getCardColor(account?.type || BankAccountType.OTHER);

    return (
      <View style={styles.selectedContainer}>
        <View style={[styles.miniCardSmall, { backgroundColor: color }]}>
          <MaterialCommunityIcons 
            name={selectedItem.icon ? (selectedItem as any).iconName : 'bank'} 
            size={10} 
            color="#FFF" 
          />
        </View>
        <View style={styles.selectedTextContainer}>
          <ThemedText 
            style={styles.selectedLabel} 
            numberOfLines={1} 
            ellipsizeMode="tail"
          >
            {selectedItem.label}
          </ThemedText>
          {account && (
            <ThemedText style={styles.selectedBalance}>
              {formatCurrency(account.balance)}
            </ThemedText>
          )}
        </View>
      </View>
    );
  };

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        setLoading(true);
        const response = await bankAccountService.getAccounts();
        const formattedAccounts = response.data.map((acc: BankAccountResponse) => {
          let iconName: keyof typeof MaterialCommunityIcons.glyphMap = 'bank';
          if (acc.type === BankAccountType.SAVINGS) iconName = 'piggy-bank';
          if (acc.type === BankAccountType.CREDIT_CARD) iconName = 'credit-card';
          if (acc.type === BankAccountType.CHECKING) iconName = 'bank';

          return {
            label: acc.name,
            value: acc.id,
            icon: (props: any) => <MaterialCommunityIcons name={iconName} {...props} />,
            iconName,
            raw: acc,
          };
        });
        setAccounts(formattedAccounts);
      } catch (error) {
        console.error('Failed to fetch accounts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAccounts();
  }, []);

  return (
    <Select
      label={label}
      placeholder={loading ? "Loading accounts..." : placeholder}
      data={accounts}
      value={value || null}
      onChange={(item) => onChange(item.value)}
      error={error}
      style={style}
      selectedTextStyle={[styles.selectedTextStyleHidden, selectedTextStyle]}
      disabled={loading || disabled}
      onCreateNew={onCreateNew}
      createNewLabel="+ Create New Account"
      renderItem={renderAccountItem}
      renderLeftIcon={() => renderSelected()}
    />
  );
}

const styles = StyleSheet.create({
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 12,
  },
  miniCard: {
    width: 36,
    height: 24,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  miniCardSmall: {
    width: 24,
    height: 16,
    borderRadius: 3,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  itemTextContainer: {
    flex: 1,
  },
  itemLabel: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
    flex: 1, // Changed to flex: 1
  },
  itemLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1, // Ensure row takes available space
  },
  itemSubtext: {
    fontSize: 12,
  },
  itemBalance: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
    marginLeft: 8,
  },
  selectedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 8,
  },
  selectedTextContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedLabel: {
    fontSize: 16,
    fontWeight: '500',
    fontFamily: Fonts.rounded,
    flex: 1,
  },
  selectedBalance: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
    marginLeft: 8,
  },
  selectedTextStyleHidden: {
    fontSize: 1,
    opacity: 0,
    width: 0,
    height: 0,
    flex: 0,
  }
});
