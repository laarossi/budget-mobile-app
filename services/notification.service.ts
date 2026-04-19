import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { deviceService } from '@/services/device.service';
import { api } from './api';
import { NotificationResponse } from './api-types';

const FCM_TOKEN_KEY = 'fcm_token';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerForPushNotificationsAsync() {
  let token;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== 'granted') {
      console.log('Failed to get push token for push notification!');
      return;
    }
    
    // For FCM tokens in production, use getExpoPushTokenAsync with the projectId.
    // This allows Expo to manage the native tokens and avoids the "FirebaseApp not initialized" error.
    try {
      const projectId =
        Constants?.expoConfig?.extra?.eas?.projectId ??
        Constants?.easConfig?.projectId;
      
      if (!projectId) {
        console.warn('EAS Project ID not found in app.json. Expo Push Tokens might not work.');
      }

      token = (await Notifications.getExpoPushTokenAsync({
        projectId,
      })).data;
      console.log('Expo Push Token:', token);
    } catch (e) {
      console.error('Error getting Expo push token:', e);
    }
  } else {
    console.log('Must use physical device for Push Notifications');
  }

  return token;
}

export async function handleTokenUpdate(isAuthenticated: boolean) {
  if (!isAuthenticated) return;

  try {
    const currentToken = await registerForPushNotificationsAsync();
    if (!currentToken) return;

    const savedToken = await SecureStore.getItemAsync(FCM_TOKEN_KEY);

    if (currentToken !== savedToken) {
      console.log('FCM token changed or new. Registering with backend...');
      await deviceService.registerDevice(currentToken);
      await SecureStore.setItemAsync(FCM_TOKEN_KEY, currentToken);
    } else {
      console.log('FCM token unchanged.');
    }
  } catch (error) {
    console.error('Error handling token update:', error);
  }
}

export async function deleteStoredToken() {
  try {
    const savedToken = await SecureStore.getItemAsync(FCM_TOKEN_KEY);
    if (savedToken) {
      await deviceService.deleteDevice(savedToken);
      await SecureStore.deleteItemAsync(FCM_TOKEN_KEY);
      console.log('FCM token deleted from backend and local storage.');
    }
  } catch (error) {
    console.error('Error deleting FCM token:', error);
  }
}

export function listenToTokenRefresh(isAuthenticated: boolean) {
  if (!isAuthenticated) return () => {};

  const subscription = Notifications.addPushTokenListener(async (token) => {
    console.log('FCM token refreshed:', token.data);
    await deviceService.registerDevice(token.data);
    await SecureStore.setItemAsync(FCM_TOKEN_KEY, token.data);
  });

  return () => subscription.remove();
}

export function setupNotificationListeners() {
  const foregroundSubscription = Notifications.addNotificationReceivedListener(notification => {
    console.log('Notification received in foreground:', notification);
    // You can handle foreground notifications here if needed, 
    // though the setNotificationHandler already determines if an alert is shown.
  });

  const backgroundSubscription = Notifications.addNotificationResponseReceivedListener(response => {
    console.log('Notification response received (background/killed):', response);
    // You can navigate to a specific screen here based on notification data
    // Example: const { screen } = response.notification.request.content.data;
  });

  return () => {
    foregroundSubscription.remove();
    backgroundSubscription.remove();
  };
}

export const notificationApiService = {
  getNotifications: () =>
    api.get<NotificationResponse[]>('/notifications'),

  markAsRead: (id: string) =>
    api.patch<void>(`/notifications/${id}/read`, {}),

  markAllAsRead: () =>
    api.post<void>('/notifications/read-all', {}),
};
