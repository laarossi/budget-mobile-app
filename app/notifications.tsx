import React from 'react';
import { StyleSheet, TouchableOpacity, ScrollView, View, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft, Bell, BellOff, Info, AlertTriangle, CheckCircle, TrendingUp, Clock } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

const { width } = Dimensions.get('window');

interface NotificationData {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'alert';
  time: string;
  read: boolean;
}

const notifications: NotificationData[] = [
  {
    id: '1',
    title: 'Budget Alert',
    message: 'You have spent 90% of your shopping budget for March.',
    type: 'warning',
    time: '2 hours ago',
    read: false,
  },
  {
    id: '2',
    title: 'Goal Achieved!',
    message: 'Congratulations! You reached your saving goal "Emergency Fund".',
    type: 'success',
    time: 'Yesterday',
    read: true,
  },
  {
    id: '3',
    title: 'New Tip',
    message: 'Users who track their recurring expenses save 20% more on average.',
    type: 'info',
    time: '2 days ago',
    read: true,
  },
  {
    id: '4',
    title: 'Upcoming Bill',
    message: 'Your Netflix subscription ($15.99) is due tomorrow.',
    type: 'alert',
    time: '3 days ago',
    read: true,
  },
];

export default function NotificationsScreen() {
  const router = useRouter();
  const tintColor = useThemeColor({}, 'tint');
  const cardBg = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const secondaryTextColor = useThemeColor({}, 'textSecondary');
  const borderColor = useThemeColor({}, 'border');
  const expenseColor = useThemeColor({}, 'expense');
  const incomeColor = useThemeColor({}, 'income');

  const getIcon = (type: string) => {
    switch (type) {
      case 'warning': return <AlertTriangle size={20} color="#F1C40F" />;
      case 'success': return <CheckCircle size={20} color={incomeColor} />;
      case 'alert': return <Bell size={20} color={expenseColor} />;
      default: return <Info size={20} color="#3498DB" />;
    }
  };

  const renderNotification = (notification: NotificationData) => (
    <TouchableOpacity 
      key={notification.id} 
      style={[
        styles.notificationItem, 
        { 
          backgroundColor: notification.read ? 'transparent' : cardBg + '40',
          borderBottomColor: borderColor 
        }
      ]}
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
            <ThemedText type="secondary" style={styles.timeText}>{notification.time}</ThemedText>
          </View>
        </View>
        <ThemedText type="secondary" style={styles.message} numberOfLines={2}>
          {notification.message}
        </ThemedText>
      </View>
      {!notification.read && <View style={[styles.unreadDot, { backgroundColor: tintColor }]} />}
    </TouchableOpacity>
  );

  return (
    <ThemedView style={styles.container}>
      <View style={{ flex: 1 }}>
        {notifications.length > 0 ? (
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <TouchableOpacity style={styles.markAllRead} onPress={() => console.log('Mark all read')}>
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
          <View style={styles.emptyState}>
            <View style={[styles.emptyIconContainer, { backgroundColor: 'rgba(0,0,0,0.05)' }]}>
              <BellOff size={48} color={secondaryTextColor} />
            </View>
            <ThemedText type="subtitle" style={styles.emptyTitle}>All caught up!</ThemedText>
            <ThemedText type="secondary" style={styles.emptyText}>
              You have no new notifications at the moment.
            </ThemedText>
          </View>
        )}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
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
