import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Modal, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { X, FileText, Check } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';
import { Button } from './ui/button';

interface DescriptionModalProps {
  visible: boolean;
  onClose: () => void;
  value: string;
  onSave: (value: string) => void;
}

export function DescriptionModal({ visible, onClose, value, onSave }: DescriptionModalProps) {
  const [description, setDescription] = useState(value);
  const cardBg = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');

  useEffect(() => {
    if (visible) {
      setDescription(value);
    }
  }, [visible, value]);

  const handleSave = () => {
    onSave(description);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <TouchableOpacity 
          style={styles.backdrop} 
          activeOpacity={1} 
          onPress={onClose} 
        />
        <ThemedView style={[styles.container, { backgroundColor: cardBg }]}>
          <View style={styles.header}>
            <View style={styles.headerTitleContainer}>
              <FileText size={20} color={tintColor} style={styles.headerIcon} />
              <ThemedText style={styles.title}>Description</ThemedText>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color={textSecondaryColor} />
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <View style={[styles.inputWrapper, { borderColor }]}>
              <TextInput
                style={[styles.input, { color: textColor }]}
                value={description}
                onChangeText={setDescription}
                placeholder="Add a note about this transaction..."
                placeholderTextColor={textSecondaryColor}
                multiline
                numberOfLines={4}
                autoFocus
                textAlignVertical="top"
              />
            </View>

            <Button
              title="Save Description"
              onPress={handleSave}
              icon={<Check size={20} color="#fff" />}
              style={styles.saveButton}
            />
          </View>
        </ThemedView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  container: {
    width: '100%',
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(0,0,0,0.05)',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    marginRight: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  closeButton: {
    padding: 4,
  },
  content: {
    padding: 20,
  },
  inputWrapper: {
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 120,
    marginBottom: 20,
  },
  input: {
    fontSize: 16,
    fontFamily: Fonts.rounded,
    flex: 1,
  },
  saveButton: {
    width: '100%',
  },
});
