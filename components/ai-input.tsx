import React, { useState, useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, TextInput, Animated, ViewStyle, StyleProp } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { Fonts } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { bankAccountService } from '@/services/bank-account.service';

interface AiInputProps {
  style?: StyleProp<ViewStyle>;
}

export function AiInput({ style }: AiInputProps) {
  const [inputValue, setInputValue] = useState('');
  const [promptIndex, setPromptIndex] = useState(0);
  const [aiPrompt, setAiPrompt] = useState<string | null>(null);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  
  const textColor = useThemeColor({}, 'text');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  
  // Custom background: white in light, black in dark
  const backgroundColor = useThemeColor({ light: '#FFFFFF', dark: '#000000' }, 'background');

  const defaultPrompts = useMemo(() => [
    'How much did I spend today?',
    'What is my biggest recurring expense?',
    'How can I save more this month?',
    'Show my weekly spending trend',
    'What is my remaining budget?'
  ], []);

  const prompts = useMemo(() => {
    if (aiPrompt) {
      return [aiPrompt, ...defaultPrompts];
    }
    return defaultPrompts;
  }, [aiPrompt, defaultPrompts]);

  useEffect(() => {
    const fetchAiPrompt = async () => {
      try {
        const response = await bankAccountService.getAiPrompt();
        if (response.data && response.data.prompt) {
          setAiPrompt(response.data.prompt);
        }
      } catch (error) {
        console.warn('Failed to fetch AI prompt', error);
      }
    };

    fetchAiPrompt();
  }, []);

  useEffect(() => {
    let isMounted = true;
    
    const loop = () => {
      if (!isMounted) return;
      
      Animated.sequence([
        // Wait before starting next transition
        Animated.delay(3000),
        // Fade out
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start(() => {
        if (!isMounted) return;
        
        // Update index while the prompt is invisible
        setPromptIndex((prev) => (prev + 1) % prompts.length);
        
        // Fade in
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }).start(() => {
          if (isMounted) {
            loop();
          }
        });
      });
    };

    loop();

    return () => {
      isMounted = false;
      fadeAnim.stopAnimation();
    };
  }, [fadeAnim, prompts.length]);

  return (
    <View style={[styles.aiInputContainer, style]}>
      <ThemedView style={[styles.aiInputWrapper, { backgroundColor, borderColor }]}>
        <Sparkles size={20} color={tintColor} style={styles.aiIcon} />
        <View style={styles.inputStack}>
          {inputValue.length === 0 && (
            <Animated.View style={[styles.aiPlaceholderContainer, { opacity: fadeAnim }]} pointerEvents="none">
              <ThemedText style={styles.aiPlaceholder} type="secondary">
                {prompts[promptIndex]}
              </ThemedText>
            </Animated.View>
          )}
          <TextInput
            style={[styles.aiTextInput, { color: textColor }]}
            value={inputValue}
            onChangeText={setInputValue}
            placeholder=""
            placeholderTextColor="transparent"
          />
        </View>
      </ThemedView>
    </View>
  );
}

const styles = StyleSheet.create({
  aiInputContainer: {
    width: '100%',
  },
  aiInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  aiIcon: {
    marginRight: 12,
  },
  inputStack: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
  },
  aiPlaceholderContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  aiPlaceholder: {
    fontSize: 15,
    fontFamily: Fonts.rounded,
  },
  aiTextInput: {
    fontSize: 15,
    fontFamily: Fonts.rounded,
    height: '100%',
    width: '100%',
    paddingVertical: 0,
  },
});
