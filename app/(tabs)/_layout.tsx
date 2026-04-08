import React from 'react';
import { Tabs, useRouter } from 'expo-router';
import { TabBar } from '@/components/tab-bar';
import { TouchableOpacity } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function TabLayout() {
  const router = useRouter();
  const headerTintColor = useThemeColor({}, 'headerText');
  const headerBackgroundColor = useThemeColor({}, 'headerBackground');

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
        }}
      />
      <Tabs.Screen
        name="ai-advisor"
        options={{
          title: 'AI Advisor',
          headerShown: true,
          headerTitleAlign: 'center',
          headerStyle: {
            backgroundColor: headerBackgroundColor,
          },
          headerTintColor: headerTintColor,
          headerLeft: () => (
            <TouchableOpacity 
              onPress={() => router.back()} 
              style={{ marginLeft: 15 }}
            >
              <ChevronLeft color={headerTintColor} size={28} />
            </TouchableOpacity>
          ),
          tabBarStyle: { display: 'none' },
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: 'Add',
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
        }}
      />
    </Tabs>
  );
}
