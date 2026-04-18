import { DefaultTheme, ThemeProvider as NavigationThemeProvider, DrawerActions, type NavigationProp } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { Drawer } from 'expo-router/drawer';
import { DrawerContentScrollView, DrawerItemList, DrawerItem } from '@react-navigation/drawer';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet, Text } from 'react-native';
import 'react-native-reanimated';
import { useSafeAreaInsets, SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { DMSerifDisplay_400Regular } from '@expo-google-fonts/dm-serif-display';
import { DMSans_400Regular, DMSans_500Medium } from '@expo-google-fonts/dm-sans';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { ErrorProvider, useError } from '@/context/ErrorContext';
import { registerShowError } from '@/services/error-handler';
import { PeriodProvider } from '@/context/PeriodContext';
import { ErrorModal } from '@/components/error-modal';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';
import { LayoutDashboard, User, Home, Receipt, PlusCircle, History, BarChart3, LifeBuoy, CreditCard, LogOut, Landmark, Target, Bot, Bell, Repeat, AlertTriangle } from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { OnboardingStatus } from '@/constants';
import { ActivityIndicator } from 'react-native';
import { useEffect } from 'react';
import AppHeader from "@/components/app-header";
import { FloatingAiAgent } from '@/components/floating-ai-agent';

import { registerForPushNotificationsAsync, setupNotificationListeners } from '@/services/notification.service';

export const unstable_settings = {
  anchor: '/login',
};

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <ErrorProvider>
            <PeriodProvider>
              <LayoutContent />
            </PeriodProvider>
          </ErrorProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function CustomDrawerContent(props: any) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const headerTextColor = useThemeColor({}, 'headerText');
  const drawerBg = useThemeColor({}, 'drawerBackground');
  const { logout, user } = useAuth();

  return (
    <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: drawerBg, overflow: 'hidden' }}>
      {/* Decorative circle */}
      <View style={styles.drawerDecorativeCircle} />
      
      <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 0 }}>
        <View style={styles.drawerHeader}>
          <Text style={[styles.drawerHeaderText, { color: headerTextColor }]}>
            {user?.firstName ? `Hey ${user.firstName}` : 'My App'}
          </Text>
          <Text style={[styles.drawerSubtitleText, { color: 'rgba(255, 255, 255, 0.7)' }]}>
            Take control of your finances
          </Text>
        </View>
        <View>
          <DrawerItemList {...props} />
        </View>
      </DrawerContentScrollView>
      <View style={[styles.drawerFooter, { paddingBottom: Math.max(insets.bottom, 25), paddingHorizontal: 10 }]}>
        <DrawerItem
          label="Logout"
          labelStyle={[styles.drawerLabel, { color: '#FFF' }]}
          icon={({ size }) => <LogOut size={size} color="#FFFFFF" />}
          onPress={async () => {
            console.log('Logout pressed');
            await logout();
            router.replace('/login');
          }}
        />
      </View>
    </View>
  );
}

function LayoutContent() {
  const backgroundColor = useThemeColor({}, 'background');
  const drawerBackgroundColor = useThemeColor({}, 'drawerBackground');
  const headerTextColor = useThemeColor({}, 'headerText');
  const activeBackgroundColor = useThemeColor({}, 'headerIconBackground');
  const activeTintColor = useThemeColor({}, 'headerIcon');
  const { isLoading, isAuthenticated, onboardingStatus, user } = useAuth();
  const { showError, clearErrors } = useError();
  const router = useRouter();
  const segments = useSegments();

  const [fontsLoaded] = useFonts({
    DMSerifDisplay_400Regular,
    DMSans_400Regular,
    DMSans_500Medium,
  });

  useEffect(() => {
    registerForPushNotificationsAsync().catch(err => 
      console.error('Error in registerForPushNotificationsAsync:', err)
    );

    const cleanup = setupNotificationListeners();
    return () => cleanup();
  }, []);

  useEffect(() => {
    // Clear errors on navigation, but ONLY if we are moving between major segments
    // to avoid clearing errors shown during actions that stay on the same screen 
    // or trigger an internal routing change that should still show the error.
    if (segments.length > 0 && segments[0] !== '(tabs)') {
       clearErrors();
    }
  }, [segments]);

  useEffect(() => {
    // Register the global error handler
    registerShowError((title, message, code) => {
      console.log(`[Layout] globalShowError called: ${title}`);
      showError(title, message, code);
    });
  }, [showError]);

  useEffect(() => {
    if (isLoading) return;

    console.log('Layout useEffect state:', { isAuthenticated, onboardingStatus, segments });

    const inAuthGroup = (segments[0] as any) === 'login' || (segments[0] as any) === 'signup' || (segments[0] as any) === 'forgot-password' || (segments[0] as any) === '(auth)' || ((segments as any).length === 0 || (segments[0] as any) === 'index');

    if (!isAuthenticated && !inAuthGroup) {
      // Redirect to welcome screen (index) if not authenticated and not in auth screens
      console.log('Redirecting to /');
      router.replace('/');
    } else if (isAuthenticated && (((segments[0] as any) === 'index') || (segments as any).length === 0)) {
      // Redirect to home if authenticated and trying to access welcome screen
      console.log('Redirecting to / (tabs)');
      router.replace('/(tabs)');
    } else if (isAuthenticated && inAuthGroup && (segments[0] as any) !== 'index' && (segments as any).length !== 0) {
      // Redirect to home if authenticated and trying to access login/signup/etc
      console.log('Redirecting to / (tabs) from auth group');
      router.replace('/(tabs)');
    } else if (isAuthenticated && onboardingStatus && onboardingStatus !== OnboardingStatus.COMPLETED) {
      // Direct redirect to onboarding if not completed
      const inOnboardingGroup = segments[0] === 'onboarding';
      
      // Map status to route
      let targetRoute = '';
      const normalizedStatus = String(onboardingStatus).trim();
      
      if (normalizedStatus === OnboardingStatus.STARTED || normalizedStatus.toLowerCase() === 'started' || normalizedStatus.toLowerCase() === 'registered') {
        targetRoute = '/onboarding/personal-info';
      } else if (normalizedStatus === OnboardingStatus.PERSONAL_DATA || normalizedStatus.toLowerCase() === 'personal_data') {
        targetRoute = '/onboarding/account';
      } else if (normalizedStatus === OnboardingStatus.INCOME || normalizedStatus.toLowerCase() === 'income') {
        targetRoute = '/onboarding/budget';
      } else if (normalizedStatus === OnboardingStatus.ACCOUNT || normalizedStatus.toLowerCase() === 'account') {
        targetRoute = '/onboarding/income';
      } else if (normalizedStatus === OnboardingStatus.BUDGET || normalizedStatus.toLowerCase() === 'budget') {
        targetRoute = '/onboarding/complete';
      }

      console.log('Onboarding check:', { onboardingStatus, normalizedStatus, inOnboardingGroup, segments, targetRoute });

      // Only redirect if not already in onboarding or if at the wrong step
      if (targetRoute && (!inOnboardingGroup || segments[1] !== targetRoute.split('/').pop())) {
        console.log('Redirecting to onboarding:', targetRoute);
        router.replace(targetRoute as any);
      }
    }
  }, [isLoading, isAuthenticated, onboardingStatus, segments]);

  if (isLoading || !fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor }}>
        <ActivityIndicator size="large" color={activeTintColor} />
      </View>
    );
  }

    const inAuthGroup = (segments[0] as any) === 'login' || (segments[0] as any) === 'signup' || (segments[0] as any) === 'forgot-password' || (segments[0] as any) === '(auth)' || (segments.length === 0 || (segments[0] as any) === 'index');
    const inOnboardingGroup = (segments[0] as string) === 'onboarding';
    const showTabBar = isAuthenticated && !inAuthGroup && !inOnboardingGroup && onboardingStatus === OnboardingStatus.COMPLETED;
    const showFloatingAi = isAuthenticated && !inAuthGroup && !inOnboardingGroup && segments[0] !== '(tabs)' && segments[0] !== 'ai-advisor';

  return (
    <NavigationThemeProvider value={DefaultTheme}>
      <SafeAreaView style={{ flex: 1 }} edges={['left', 'right', 'bottom']}>
        <View style={{ flex: 1 }}>
          <Drawer
            drawerContent={(props) => <CustomDrawerContent {...props} />}
            screenOptions={{
              header: ({ navigation, options, route }: { navigation: NavigationProp<any>, options: any, route: any }) => {
                const showBackButton = route.name === 'budget-transactions/[id]' || route.name === 'saving-goal-transactions/[id]' || route.name === 'debt-transactions/[id]' || route.name === '(tabs)/ai-advisor';
                return (
                  <AppHeader
                    userName={user?.firstName || "User"}
                    title={options.title || options.drawerLabel}
                    subtitle={options.headerSubtitle}
                    isSignedIn={isAuthenticated}
                    showBackButton={showBackButton}
                    onBackPress={() => {
                      if (router.canGoBack()) {
                        router.back();
                      } else {
                        let fallback = '/budget';
                        if (route.name === 'saving-goal-transactions/[id]') fallback = '/goals';
                        if (route.name === 'debt-transactions/[id]') fallback = '/debts';
                        if (route.name === '(tabs)/ai-advisor') fallback = '/(tabs)';
                        router.replace(fallback as any);
                      }
                    }}
                    onLoginPress={() => {
                      router.push('/login');
                    }}
                  />
                );
              },
              headerShown: true,
              drawerStyle: {
                backgroundColor: drawerBackgroundColor,
                width: 280,
              },
              drawerActiveBackgroundColor: activeBackgroundColor,
              drawerActiveTintColor: 'white',
              drawerInactiveTintColor: headerTextColor,
              drawerLabelStyle: styles.drawerLabel,
            }}
          >
            <Drawer.Screen
              name="index"
              options={{
                drawerItemStyle: { display: 'none' },
                headerShown: false,
              }}
            />
            <Drawer.Screen
              name="(tabs)"
              options={{
                drawerLabel: 'Home',
                headerShown: false,
                drawerIcon: ({ color, size }) => <Home size={size} color={color} />,
              }}
            />
            <Drawer.Screen
              name="budget"
              options={{
                drawerLabel: 'Budget',
                title: 'Monthly Budget', // @ts-ignore
                headerSubtitle: 'Track your spending',
                drawerIcon: ({ color, size }) => <BarChart3 size={size} color={color} />,
              }}
            />
            <Drawer.Screen
              name="incomes"
              options={{
                drawerLabel: 'Incomes',
                title: 'My Incomes', // @ts-ignore
                headerSubtitle: 'Manage your revenue',
                drawerIcon: ({ color, size }) => <PlusCircle size={size} color={color} />,
              }}
            />
            <Drawer.Screen
              name="accounts"
              options={{
                drawerLabel: 'Accounts',
                title: 'Linked Accounts', // @ts-ignore
                headerSubtitle: 'Your financial overview',
                drawerIcon: ({ color, size }) => <Landmark size={size} color={color} />,
              }}
            />
            <Drawer.Screen
              name="debts"
              options={{
                drawerLabel: 'Debts',
                title: 'My Debts', // @ts-ignore
                headerSubtitle: 'Manage your liabilities',
                drawerIcon: ({ color, size }) => <CreditCard size={size} color={color} />,
              }}
            />
            <Drawer.Screen
              name="recurring-expenses"
              options={{
                drawerLabel: 'Recurring Expenses',
                title: 'Recurring Expenses',// @ts-ignore
                headerSubtitle: 'Manage your subscriptions',
                drawerIcon: ({ color, size }) => <Repeat size={size} color={color} />,
              }}
            />
            <Drawer.Screen
              name="goals"
              options={{
                drawerLabel: 'Saving Goals',
                title: 'Saving Goals',// @ts-ignore
                headerSubtitle: 'Plan your future',
                drawerIcon: ({ color, size }) => <Target size={size} color={color} />,
              }}
            />
            <Drawer.Screen
              name="alerts"
              options={{
                drawerLabel: 'Alerts',
                title: 'Alerts',
                drawerIcon: ({ color, size }) => <AlertTriangle size={size} color={color} />,
              }}
            />
            <Drawer.Screen
              name="notifications"
              options={{
                drawerLabel: 'Notifications',
                title: 'Notifications',// @ts-ignore
                headerSubtitle: 'Stay updated',
                drawerIcon: ({ color, size }) => <Bell size={size} color={color} />,
              }}
            />
            <Drawer.Screen
              name="support"
              options={{
                drawerLabel: 'Support',
                title: 'Support',// @ts-ignore
                headerSubtitle: 'How can we help?',
                drawerIcon: ({ color, size }) => <LifeBuoy size={size} color={color} />,
              }}
            />
            <Drawer.Screen
              name="profile"
              options={{
                drawerLabel: 'Profile',
                title: 'Profile',// @ts-ignore
                headerSubtitle: 'Manage your account',
                drawerIcon: ({ color, size }) => <User size={size} color={color} />,
              }}
            />
            <Drawer.Screen
              name="edit-profile"
              options={{
                drawerItemStyle: { display: 'none' },
              }}
            />
            <Drawer.Screen
              name="login"
              options={{
                drawerItemStyle: { display: 'none' },
                headerShown: false,
              }}
            />
            <Drawer.Screen
              name="signup"
              options={{
                drawerItemStyle: { display: 'none' },
                headerShown: false,
              }}
            />
            <Drawer.Screen
              name="forgot-password"
              options={{
                drawerItemStyle: { display: 'none' },
                headerShown: false,
              }}
            />
            <Drawer.Screen
              name="modal"
              options={{
                drawerItemStyle: { display: 'none' },
              }}
            />
            <Drawer.Screen
              name="onboarding"
              options={{
                drawerItemStyle: { display: 'none' },
                headerShown: false,
              }}
            />
            <Drawer.Screen
              name="budget-transactions/[id]"
              options={{
                drawerItemStyle: { display: 'none' },
                title: 'Budget Details',
                  // @ts-ignore
                headerSubtitle: 'View Transactions'
              }}
            />
            <Drawer.Screen
              name="saving-goal-transactions/[id]"
              options={{
                drawerItemStyle: { display: 'none' },
                title: 'Saving Goal',
                  // @ts-ignore
                headerSubtitle: 'View Transactions'
              }}
            />
            <Drawer.Screen
              name="debt-transactions/[id]"
              options={{
                drawerItemStyle: { display: 'none' },
                title: 'Debt Details',
                  // @ts-ignore
                headerSubtitle: 'View Payments'
              }}
            />
            <Drawer.Screen
              name="error-page"
              options={{
                drawerItemStyle: { display: 'none' },
              }}
            />
            <Drawer.Screen
              name="upgrade-plan"
              options={{
                drawerItemStyle: { display: 'none' },
              }}
            />
          </Drawer>
          {showFloatingAi && <FloatingAiAgent />}
        </View>
        <ErrorModal />
      </SafeAreaView>
    </NavigationThemeProvider>
  );
}

const styles = StyleSheet.create({
  drawerLabel: {
    fontFamily: Fonts.rounded,
    fontSize: 16,
  },
  drawerDecorativeCircle: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    top: -50,
    right: -50,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    pointerEvents: 'none',
  },
  drawerHeader: {
    marginTop: 15,
    marginBottom: 30,
  },
  drawerHeaderText: {
    fontSize: 36,
    marginHorizontal: 15,
    fontFamily: 'DMSerifDisplay_400Regular',
    lineHeight: 44,
  },
  drawerSubtitleText: {
    fontSize: 16,
    marginHorizontal: 15,
    fontFamily: 'DMSans_400Regular',
    marginTop: 8,
  },
  drawerFooter: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 10,
  },
});
