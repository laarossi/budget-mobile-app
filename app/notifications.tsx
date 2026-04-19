import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, TouchableOpacity, ScrollView, View, Dimensions, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft, Bell, BellOff, Info, AlertTriangle, CheckCircle, TrendingUp, Clock } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { notificationApiService } from '@/services/notification.service';
import { NotificationResponse, NotificationType } from '@/services/api-types';
import { useError } from '@/context/ErrorContext';

import { NotFound } from '@/components/ui/not-found';

const { width } = Dimensions.get('window');


export default function NotificationsScreen() {
  const router = useRouter();
  const { handleError } = useError();
  const [notifications, setNotifications] = useState<NotificationResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const tintColor = useThemeColor({}, 'tint');
  const cardBg = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const borderColor = useThemeColor({}, 'border');
  const expenseColor = useThemeColor({}, 'expense');
  const incomeColor = useThemeColor({}, 'income');

  const fetchNotifications = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      const response = await notificationApiService.getNotifications();
      setNotifications(response.data);
    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchNotifications(false);
  }, []);

  const handleMarkAsRead = async (id: string) => {
    try {
      // Optimistic update
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, read: true } : n)
      );
      await notificationApiService.markAsRead(id);
    } catch (error) {
      // Rollback on error
      fetchNotifications(false);
      handleError(error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      // Optimistic update
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      await notificationApiService.markAllAsRead();
    } catch (error) {
      // Rollback on error
      fetchNotifications(false);
      handleError(error);
    }
  };

  const formatTime = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 172800) return 'Yesterday';
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case NotificationType.WARNING: return <AlertTriangle size={20} color="#F1C40F" />;
      case NotificationType.SUCCESS: return <CheckCircle size={20} color={incomeColor} />;
      default: return <Info size={20} color="#3498DB" />;
    }
  };

  const renderNotification = (notification: NotificationResponse) => (
    <TouchableOpacity 
      key={notification.id} 
      style={[
        styles.notificationItem, 
        { 
          backgroundColor: notification.read ? 'transparent' : cardBg + '40',
          borderBottomColor: borderColor 
        }
      ]}
      onPress={() => !notification.read && handleMarkAsRead(notification.id)}
    >
      <View style={[styles.iconContainer, { backgroundColor: 'rgba(0,0,0,0.05)' }]}>
        {getIcon(notification.type)}
      </View>
      <View style={styles.textContainer}>
        <View style={styles.notificationHeader}>
          <ThemedText style={[styles.title, !notification.read && styles.unreadTitle]}>
            {notification.title}
          </ThemedText>
          <View style={styles.timeContainer}>
            <Clock size={10} color={secondaryTextColor} />
            <ThemedText type="secondary" style={styles.timeText}>{formatTime(notification.createdAt)}</ThemedText>
          </View>
        </View>
        <ThemedText type="secondary" style={styles.message} numberOfLines={2}>
          {notification.message}
        </ThemedText>
      </View>
      {!notification.read && <View style={[styles.unreadDot, { backgroundColor: tintColor }]} />}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" color={tintColor} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={{ flex: 1 }}>
        {notifications.length > 0 ? (
          <ScrollView 
            contentContainerStyle={styles.content} 
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={tintColor} />
            }
          >
            <TouchableOpacity style={styles.markAllRead} onPress={handleMarkAllAsRead}>
               <ThemedText style={{ color: tintColor, fontSize: 14, textAlign: 'right', marginBottom: 10 }}>Mark all read</ThemedText>
            </TouchableOpacity>
            {notifications.map(renderNotification)}
            <View style={styles.footer}>
              <ThemedText type="secondary" style={styles.footerText}>
                No more notifications
              </ThemedText>
            </View>
          </ScrollView>
        ) : (
          <NotFound
            icon={<BellOff size={48} color={secondaryTextColor} />}
            title="All caught up!"
            description="You have no new notifications at the moment."
          />
        )}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: Fonts.rounded,
    fontWeight: '700',
  },
  content: {
    paddingTop: 10,
  },
  notificationItem: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    fontFamily: Fonts.rounded,
    fontWeight: '500',
  },
  unreadTitle: {
    fontWeight: '700',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 11,
    marginLeft: 4,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: 10,
  },
  footer: {
    padding: 30,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
  },
  emptyState: {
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
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 16,
  },
  markAllRead: {
    paddingHorizontal: 26,
    alignItems: 'flex-end',
  },
});
