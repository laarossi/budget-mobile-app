import { Stack } from 'expo-router';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';

export default function OnboardingLayout() {
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');

  return (
    <Stack screenOptions={{ 
      headerShown: false,
    }}>
      <Stack.Screen name="personal-info" options={{ title: 'Personal Info' }} />
      <Stack.Screen name="account" options={{ title: 'Bank Account' }} />
      <Stack.Screen name="income" options={{ title: 'Income' }} />
      <Stack.Screen name="budget" options={{ title: 'Budget' }} />
    </Stack>
  );
}
