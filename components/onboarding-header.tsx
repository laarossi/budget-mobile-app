import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFonts, DMSans_400Regular, DMSans_500Medium } from '@expo-google-fonts/dm-sans';
import { DMSerifDisplay_400Regular } from '@expo-google-fonts/dm-serif-display';

interface OnboardingHeaderProps {
  currentStep: number; // e.g. 2
  totalSteps: number; // e.g. 4
  stepLabel: string; // e.g. "Accounts"
  title: string; // e.g. "Link your bank accounts"
  titleAccent?: string; // optional second line with accent color
}

const C = {
  bg: '#0d2b1e',
  accent: '#1a6b4a',
  mint: '#7dd8b5',
  gold: '#f5c842',
  white: '#ffffff',
};

const OnboardingHeader: React.FC<OnboardingHeaderProps> = ({
                                                             currentStep,
                                                             totalSteps,
                                                             stepLabel,
                                                             title,
                                                             titleAccent,
                                                           }) => {
  const insets = useSafeAreaInsets();
  const [fontsLoaded] = useFonts({
    DMSerifDisplay_400Regular,
    DMSans_400Regular,
    DMSans_500Medium,
  });

  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    progressAnim.setValue(0);
    Animated.spring(progressAnim, {
      toValue: 1,
      tension: 60,
      friction: 10,
      useNativeDriver: true,
    }).start();
  }, [currentStep, progressAnim]);

  const scaleX = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const [segmentWidth, setSegmentWidth] = React.useState(0);

  if (!fontsLoaded) return null;

  return (
      <View
          style={[
            styles.container,
            { paddingTop: insets.top + 12, paddingBottom: 20 },
          ]}
      >
        {/* Decorative background circle */}
        <View style={styles.decorativeCircle} />

        {/* Step label row */}
        <View style={styles.stepRow}>
          <View style={styles.pill}>
            <Text style={styles.pillText}>
              Step {currentStep} of {totalSteps}
            </Text>
          </View>
          <View style={styles.separator} />
          <Text style={styles.stepName}>{stepLabel}</Text>
        </View>

        {/* Title block */}
        <View style={styles.titleBlock}>
          <Text style={styles.titleText}>
            {title}
            {titleAccent && <Text style={styles.accentText}>{'\n'}{titleAccent}</Text>}
          </Text>
        </View>

        {/* Progress bar track */}
        <View style={styles.progressBarTrack}>
          {Array.from({ length: totalSteps }).map((_, index) => {
            const isActive = index === currentStep - 1;
            const isCompleted = index < currentStep - 1;

            let backgroundColor = 'rgba(255,255,255,0.15)';
            if (isCompleted) {
              backgroundColor = C.gold;
            } else if (isActive) {
              backgroundColor = 'rgba(255,255,255,0.55)';
            }

            return (
                <View
                    key={index}
                    style={[styles.progressSegment, { backgroundColor }]}
                    onLayout={(e) => {
                      if (isActive) {
                        setSegmentWidth(e.nativeEvent.layout.width);
                      }
                    }}
                >
                  {isActive && segmentWidth > 0 && (
                      <Animated.View
                          style={[
                            styles.activeSegmentFill,
                            {
                              transform: [
                                { translateX: -segmentWidth / 2 },
                                { scaleX },
                                { translateX: segmentWidth / 2 },
                              ],
                            },
                          ]}
                      />
                  )}
                </View>
            );
          })}
        </View>
      </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: C.bg,
    paddingHorizontal: 24,
    marginBottom: 24,
    overflow: 'hidden',
  },
  decorativeCircle: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 60,
    bottom: -40,
    right: -20,
    backgroundColor: C.accent,
    opacity: 0.2,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  pill: {
    backgroundColor: C.accent,
    borderRadius: 20,
    paddingVertical: 3,
    paddingHorizontal: 10,
  },
  pillText: {
    fontSize: 10,
    fontFamily: 'DMSans_500Medium',
    color: C.mint,
    letterSpacing: 0.8,
  },
  separator: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#2d9e73',
    opacity: 0.6,
  },
  stepName: {
    fontSize: 12,
    fontFamily: 'DMSans_400Regular',
    color: C.mint,
    opacity: 0.8,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  titleBlock: {
    marginBottom: 16,
    marginTop: 42,
  },
  titleText: {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 30,
    color: C.white,
    lineHeight: 36,
  },
  accentText: {
    color: C.mint,
  },
  progressBarTrack: {
    flexDirection: 'row',
    gap: 4,
  },
  progressSegment: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    overflow: 'hidden',
  },
  activeSegmentFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
});

export default OnboardingHeader;
