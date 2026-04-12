import React from 'react';
import { StyleSheet, View, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { AlertCircle, RefreshCcw, Home } from 'lucide-react-native';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function ErrorScreen() {
  const router = useRouter();
  const theme = useColorScheme() ?? 'light';
  const colors = Colors[theme as keyof typeof Colors];
  const { message, code } = useLocalSearchParams();

  const handleRetry = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)');
    }
  };

  const handleGoHome = () => {
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <View style={[styles.iconContainer, { backgroundColor: colors.expense + '20' }]}>
          <AlertCircle size={80} color={colors.expense} />
        </View>

        <ThemedText type="title" style={styles.title}>
          Something went wrong
        </ThemedText>
        
        <ThemedText style={styles.message}>
          {message || "We're having some trouble connecting to our servers. Please try again later."}
        </ThemedText>

        {code && (
          <ThemedText style={[styles.code, { color: colors.textSecondary }]}>
            Error code: {code}
          </ThemedText>
        )}

        <View style={styles.buttonContainer}>
          <Button 
            title="Try Again" 
            onPress={handleRetry}
            style={styles.button}
            icon={<RefreshCcw size={20} color="#FFF" />}
          />
          
          <TouchableOpacity 
            onPress={handleGoHome}
            style={[styles.secondaryButton, { borderColor: colors.border }]}
          >
            <Home size={20} color={colors.text} />
            <ThemedText style={styles.secondaryButtonText}>Go to Home</ThemedText>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    textAlign: 'center',
    marginBottom: 16,
  },
  message: {
    fontSize: 18,
    textAlign: 'center',
    opacity: 0.8,
    marginBottom: 12,
    lineHeight: 26,
  },
  code: {
    fontSize: 14,
    marginBottom: 40,
    fontFamily: 'SpaceMono', // Assuming SpaceMono is available as it is standard in Expo
  },
  buttonContainer: {
    width: '100%',
    gap: 16,
  },
  button: {
    height: 56,
  },
  secondaryButton: {
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
