import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Button } from './button';
import { Fonts } from '@/constants/theme';

interface NotFoundProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionTitle?: string;
  onAction?: () => void;
  style?: ViewStyle;
}

export function NotFound({ 
  icon, 
  title, 
  description, 
  actionTitle, 
  onAction,
  style 
}: NotFoundProps) {
  const cardBg = useThemeColor({}, 'surface');
  const borderColor = useThemeColor({}, 'border');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');

  return (
    <View style={[styles.container, { backgroundColor: cardBg, borderColor }, style]}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <ThemedText style={styles.title}>{title}</ThemedText>
      {description && (
        <ThemedText style={[styles.description, { color: secondaryTextColor }]}>
          {description}
        </ThemedText>
      )}
      {actionTitle && onAction && (
        <Button 
          title={actionTitle} 
          onPress={onAction} 
          style={styles.actionButton}
          size="sm"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 32,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  iconContainer: {
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  actionButton: {
    marginTop: 4,
  },
});
