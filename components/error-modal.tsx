import React from 'react';
import { Modal, StyleSheet, View, TouchableOpacity, ScrollView } from 'react-native';
import { XCircle, AlertCircle, AlertTriangle } from 'lucide-react-native';
import { useError } from '@/context/ErrorContext';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';

export function ErrorModal({ scope }: { scope?: string }) {
  const { errors, hideError, clearErrors, logoutAndRedirect } = useError();
  const tintColor = useThemeColor({}, 'tint');
  const errorColor = useThemeColor({}, 'expense');
  const surfaceColor = useThemeColor({}, 'surface');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');

  // Filter errors for this specific scope
  const scopedErrors = errors.filter(err => err.scope === scope);

  if (scopedErrors.length === 0) {
    return null;
  }

  // Prioritize authentication error, otherwise show the first one
  const authError = scopedErrors.find(err => err.code === 'AUTHENTICATION_REQUIRED');
  const currentError = authError || scopedErrors[0];
  const isAuthError = !!authError;

  console.log(`[ErrorModal${scope ? `:${scope}` : ''}] Rendering modal for: ${currentError.title} (visible: ${scopedErrors.length > 0})`);

  const handleDismiss = async () => {
    if (isAuthError) {
      if (typeof logoutAndRedirect === 'function') {
        await logoutAndRedirect();
      } else {
        clearErrors(scope);
      }
    } else {
      // When closing the error modal, we reset errors for this scope
      clearErrors(scope);
    }
  };

  return (
    <Modal
      transparent
      visible={scopedErrors.length > 0}
      animationType="fade"
      onRequestClose={handleDismiss}
      onDismiss={handleDismiss}
      presentationStyle="overFullScreen"
      statusBarTranslucent={true}
    >
      <View style={[styles.overlay, { zIndex: 9999 }]}>
        <ThemedView style={[styles.modalContent, { backgroundColor: surfaceColor, elevation: 10 }]}>
          <View style={styles.header}>
            <AlertCircle size={32} color={errorColor} />
            <ThemedText type="subtitle" style={styles.title}>{currentError.title}</ThemedText>
          </View>
          
          <View style={styles.messageArea}>
            <ThemedText style={styles.message}>{currentError.message}</ThemedText>
            {currentError.code && (
              <ThemedText style={[styles.code, { color: textSecondaryColor }]}>
                Error Code: {currentError.code.toUpperCase()}
              </ThemedText>
            )}
            
            {scopedErrors.length > 1 && !isAuthError && (
              <ThemedText style={[styles.moreErrors, { color: textSecondaryColor }]}>
                and {scopedErrors.length - 1} more errors
              </ThemedText>
            )}
          </View>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: tintColor }]}
            onPress={handleDismiss}
          >
            <ThemedText style={styles.buttonText}>
              {isAuthError ? 'Authenticate' : 'Dismiss'}
            </ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  messageArea: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
  },
  message: {
    textAlign: 'center',
    marginBottom: 8,
    fontSize: 16,
    lineHeight: 22,
  },
  code: {
    fontSize: 12,
    marginBottom: 8,
    fontFamily: Fonts.mono,
  },
  moreErrors: {
    fontSize: 12,
    fontFamily: Fonts.rounded,
    opacity: 0.6,
    fontStyle: 'italic',
  },
  button: {
    width: '100%',
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
  },
});
