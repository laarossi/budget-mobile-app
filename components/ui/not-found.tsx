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
  const secondaryTextColor = useThemeColor({}, 'textSecondary');

  return (
    <View style={[styles.container, style]}>
      <View style={[styles.emptyIconContainer, { backgroundColor: 'rgba(0,0,0,0.05)' }]}>
        {icon}
      </View>
      <ThemedText type="subtitle" style={styles.emptyTitle}>{title}</ThemedText>
      {description && (
        <ThemedText type="secondary" style={styles.emptyText}>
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
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 16,
  },
  actionButton: {
    marginTop: 20,
  },
});
