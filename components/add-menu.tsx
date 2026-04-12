import React from 'react';
import { StyleSheet, TouchableOpacity, View, Modal, Pressable } from 'react-native';
import { Plus, Receipt } from 'lucide-react-native';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

interface AddMenuProps {
  visible: boolean;
  onClose: () => void;
  onAddItem: () => void;
  onAddTransaction: () => void;
  itemType: 'Goal' | 'Budget' | 'Debt';
  anchorPosition?: { top: number; right: number };
}

export function AddMenu({ 
  visible, 
  onClose, 
  onAddItem, 
  onAddTransaction, 
  itemType,
  anchorPosition = { top: 60, right: 20 }
}: AddMenuProps) {
  const cardBg = useThemeColor({}, 'surface');
  const borderColor = useThemeColor({}, 'border');
  const tintColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');

  if (!visible) return null;

  return (
    <Modal
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
      animationType="fade"
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={[
          styles.menuContainer, 
          { 
            backgroundColor: cardBg, 
            borderColor, 
            top: anchorPosition.top, 
            right: anchorPosition.right 
          }
        ]}>
          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => {
              onAddItem();
              onClose();
            }}
          >
            <View style={[styles.iconContainer, { backgroundColor: tintColor + '20' }]}>
              <Plus size={18} color={tintColor} />
            </View>
            <ThemedText style={styles.menuText}>Add {itemType}</ThemedText>
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: borderColor }]} />

          <TouchableOpacity 
            style={styles.menuItem} 
            onPress={() => {
              onAddTransaction();
              onClose();
            }}
          >
            <View style={[styles.iconContainer, { backgroundColor: tintColor + '20' }]}>
              <Receipt size={18} color={tintColor} />
            </View>
            <ThemedText style={styles.menuText}>Add Transaction</ThemedText>
          </TouchableOpacity>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  menuContainer: {
    position: 'absolute',
    width: 200,
    borderRadius: 16,
    borderWidth: 1,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 10,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuText: {
    fontSize: 14,
    fontFamily: Fonts.rounded,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginHorizontal: 8,
    marginVertical: 4,
  },
});
