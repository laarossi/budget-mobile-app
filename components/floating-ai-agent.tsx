import React, { useEffect } from 'react';
import { StyleSheet, TouchableOpacity, View, Platform } from 'react-native';
import { Bot } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import * as Animated from 'react-native-reanimated';
import { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat, 
  withTiming, 
  withSequence, 
  Easing 
} from 'react-native-reanimated';
import { ThemedText } from './themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';

export function FloatingAiAgent() {
  const router = useRouter();
  const tintColor = useThemeColor({}, 'tint');
  
  const heartScale = useSharedValue(1);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    // Slower heartbeat animation consistent with ai-advisor.tsx
    heartScale.value = withRepeat(
      withSequence(
        withTiming(1.1, { duration: 300, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 300, easing: Easing.inOut(Easing.ease) }),
        withTiming(1.1, { duration: 300, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );

    // Subtle outer ring pulse
    pulseScale.value = withRepeat(
      withTiming(1.3, { duration: 2000, easing: Easing.out(Easing.ease) }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: withTiming(1 - (pulseScale.value - 1) / 0.3, { duration: 0 }),
  }));

  const handlePress = () => {
    router.push('/(tabs)/ai-advisor');
  };

  return (
    <View style={styles.container} pointerEvents="box-none">
      <TouchableOpacity 
        style={styles.buttonWrapper} 
        onPress={handlePress}
        activeOpacity={0.8}
      >
        <Animated.default.View style={[styles.pulseRing, { borderColor: tintColor }, ringStyle]} />
        
        <Animated.default.View style={[styles.mainButton, { backgroundColor: tintColor }, animatedStyle]}>
          <Bot size={24} color="#FFFFFF" />
        </Animated.default.View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    alignItems: 'flex-end',
    zIndex: 9999,
  },
  buttonWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
    zIndex: 2,
  },
  pulseRing: {
    position: 'absolute',
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    zIndex: 1,
  },
});
