import React from 'react';
import { Tabs, useRouter } from 'expo-router';
import { TabBar } from '@/components/tab-bar';
import { TouchableOpacity } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { useThemeColor } from '@/hooks/use-theme-color';
import AppHeader from "@/components/app-header";
import { useAuth } from '@/context/AuthContext';

export default function TabLayout() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        header: ({ navigation, options, route }) => {
          const showBackButton = route.name === 'ai-advisor';
          const title = options.headerTitle as string || options.title;
          return (
            <AppHeader
              userName={user?.firstName || "User"}
              title={title}
              subtitle={options.headerSubtitle as string}
              isSignedIn={isAuthenticated}
              showBackButton={showBackButton}
              onBackPress={() => {
                if (router.canGoBack()) {
                  router.back();
                } else {
                  router.replace('/(tabs)');
                }
              }}
              onLoginPress={() => {
                router.push('/login');
              }}
            />
          );
        },
        headerShown: true,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerSubtitle: 'Welcome back',
        } as any}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'Your Transactions',
          headerSubtitle: 'History',
        } as any}
      />
      <Tabs.Screen
        name="ai-advisor"
        options={{
          title: 'Financial Advisor',
          headerSubtitle: 'Get smart financial advice',
          headerTitle: 'Financial Advisor',
          tabBarStyle: { display: 'none' },
        } as any}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: 'Add Transaction',
          headerSubtitle: 'New entry',
        } as any}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          headerSubtitle: 'Manage your account',
        } as any}
      />
    </Tabs>
  );
}
