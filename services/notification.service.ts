import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { deviceService } from '@/services/device.service';

const FCM_TOKEN_KEY = 'fcm_token';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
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
    
    // In Expo Go, we should use getExpoPushTokenAsync, but for production FCM, 
    // we need getDevicePushTokenAsync or getExpoPushTokenAsync with projectId.
    // The requirement mentions FCM token, so we'll use getDevicePushTokenAsync 
    // for Android and getDevicePushTokenAsync for iOS if it's FCM.
    // However, expo-notifications works best with getExpoPushTokenAsync in many cases.
    // Given the requirement "FCM token", we use getDevicePushTokenAsync for native FCM tokens.
    try {
      token = (await Notifications.getDevicePushTokenAsync()).data;
      console.log('Native FCM/APNs token:', token);
    } catch (e) {
      console.error('Error getting device push token:', e);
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
