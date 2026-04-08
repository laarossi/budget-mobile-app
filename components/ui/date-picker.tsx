import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Platform,
  ViewStyle,
  StyleProp,
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Calendar } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';

export interface DatePickerProps {
  label?: string;
  value: Date;
  onChange: (date: Date) => void;
  mode?: 'date' | 'time' | 'datetime';
  maximumDate?: Date;
  minimumDate?: Date;
  placeholder?: string;
  icon?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  error?: string;
  disabled?: boolean;
}

export function DatePicker({
  label,
  value,
  onChange,
  mode = 'date',
  maximumDate,
  minimumDate,
  placeholder,
  icon,
  containerStyle,
  error,
  disabled = false,
}: DatePickerProps) {
  const [show, setShow] = useState(false);
  const [tempDate, setTempDate] = useState(value);

  const textColor = useThemeColor({}, 'text');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const borderColor = useThemeColor({}, 'border');
  const surfaceColor = useThemeColor({}, 'surface');
  const tintColor = useThemeColor({}, 'tint');
  const errorColor = useThemeColor({}, 'expense');

  const handleOpen = () => {
    if (disabled) return;
    setTempDate(value);
    setShow(true);
  };

  const handleCancel = () => {
    setShow(false);
  };

  const handleDone = () => {
    onChange(tempDate);
    setShow(false);
  };

  const onDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShow(false);
      if (selectedDate && event.type !== 'dismissed') {
        onChange(selectedDate);
      }
    } else {
      if (selectedDate) {
        setTempDate(selectedDate);
      }
    }
  };

  const formatDate = (date: Date) => {
    if (mode === 'time') {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    if (mode === 'datetime') {
      return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    }
    return date.toLocaleDateString();
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <ThemedText style={styles.label}>{label}</ThemedText>}
      
      <TouchableOpacity
        style={[
          styles.inputWrapper,
          {
            backgroundColor: surfaceColor,
            borderColor: error ? errorColor : borderColor,
            opacity: disabled ? 0.6 : 1,
          },
        ]}
        onPress={handleOpen}
        disabled={disabled}
      >
        <View style={styles.iconContainer}>
          {icon || <Calendar size={20} color={textSecondaryColor} />}
        </View>
        <ThemedText style={[styles.inputText, { color: textColor }]}>
          {formatDate(value) || placeholder}
        </ThemedText>
      </TouchableOpacity>

      {error && (
        <ThemedText style={[styles.errorText, { color: errorColor }]}>
          {error}
        </ThemedText>
      )}

      {Platform.OS === 'ios' ? (
        <Modal
          visible={show}
          transparent={true}
          animationType="fade"
          onRequestClose={handleCancel}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContent, { backgroundColor: surfaceColor }]}>
              <DateTimePicker
                value={tempDate}
                mode={mode}
                display="spinner"
                textColor={textColor}
                onChange={onDateChange}
                maximumDate={maximumDate}
                minimumDate={minimumDate}
              />
              <View style={styles.modalFooter}>
                <TouchableOpacity onPress={handleCancel} style={styles.modalButton}>
                  <ThemedText style={{ color: textSecondaryColor, fontWeight: '600' }}>
                    Cancel
                  </ThemedText>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleDone} style={styles.modalButton}>
                  <ThemedText style={{ color: tintColor, fontWeight: '700' }}>
                    Done
                  </ThemedText>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      ) : (
        show && (
          <DateTimePicker
            value={value}
            mode={mode}
            display="default"
            onChange={onDateChange}
            maximumDate={maximumDate}
            minimumDate={minimumDate}
          />
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
    marginBottom: 8,
    marginLeft: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    height: 52,
    paddingHorizontal: 16,
  },
  iconContainer: {
    marginRight: 12,
  },
  inputText: {
    fontSize: 16,
    fontFamily: Fonts.rounded,
  },
  errorText: {
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalContent: {
    borderRadius: 20,
    overflow: 'hidden',
    alignItems: 'center',
    paddingTop: 8,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    width: '100%',
    padding: 16,
    gap: 20,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0, 0, 0, 0.1)',
  },
  modalButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
});
