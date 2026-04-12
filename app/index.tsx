import React, { useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  Animated,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { DMSerifDisplay_400Regular } from '@expo-google-fonts/dm-serif-display';
import { DMSans_400Regular, DMSans_500Medium } from '@expo-google-fonts/dm-sans';

import WelcomeIllustration from '@/assets/illustrations/welcome.png';

const DOT_ROWS = 10;
const DOT_COLS = 6;
const DOT_SPACING = 28;

const DotGrid = () => {
  const dots = [];
  for (let r = 0; r < DOT_ROWS; r++) {
    for (let c = 0; c < DOT_COLS; c++) {
      dots.push(
        <View
          key={`dot-${r}-${c}`}
          style={[
            styles.dot,
            {
              top: r * DOT_SPACING,
              left: c * DOT_SPACING,
            },
          ]}
        />
      );
    }
  }

  const gridWidth = (DOT_COLS - 1) * DOT_SPACING;
  const gridHeight = (DOT_ROWS - 1) * DOT_SPACING;

  return (
    <View
      style={[
        styles.dotGridContainer,
        {
          width: gridWidth,
          height: gridHeight,
          marginLeft: -gridWidth / 2,
          marginTop: -gridHeight / 2,
        },
      ]}
    >
      {dots}
    </View>
  );
};

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const [fontsLoaded] = useFonts({
    DMSerifDisplay_400Regular,
    DMSans_400Regular,
    DMSans_500Medium,
  });

  const scaleAnim = useRef(new Animated.Value(1)).current;

  if (!fontsLoaded) return null;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const handleGetStarted = () => {
    router.replace('/signup');
  };

  const handleSignIn = () => {
    router.replace('/login');
  };

  const contentBgColor = '#fff4e9';
  const headlineColor = '#1a2e22';
  const subtextColor = '#6f8a6c';
  const pillBgColor = '#2f5940';

  return (
    <View style={[styles.container, isTablet && styles.containerRow]}>
      {/* Illustration Panel */}
      <View style={[styles.illustrationPanel, { paddingTop: insets.top }]}>
        <StatusBar style="light" />
        <View style={styles.bgDot1} />
        <View style={styles.bgDot2} />
        <DotGrid />
        <View style={styles.illustrationWrapper}>
          <Image
            source={WelcomeIllustration}
            style={styles.illustration}
            resizeMode="cover"
          />
        </View>
      </View>

      {/* Content Panel */}
      <View
        style={[
          styles.contentPanel,
          {
            backgroundColor: contentBgColor,
            paddingBottom: Math.max(insets.bottom, 32),
          },
        ]}
      >
        <View style={styles.contentStack}>
          {/* Tag Pill */}
          <View style={styles.tagPill}>
            <Text style={styles.tagText}>Smart Finance</Text>
          </View>

          {/* Headline */}
          <View>
            <Text style={[styles.headline, { color: headlineColor }]}>
              Your money,
            </Text>
            <Text style={[styles.headline, { color: '#1a6b4a' }]}>
              finally clear.
            </Text>
          </View>

          {/* Subtext */}
          <Text style={[styles.subtext, { color: subtextColor }]}>
            Track spending, manage debt, and grow your savings — all in one
            place.
          </Text>

          {/* Feature Pills Row */}
          <View style={styles.featureRow}>
            {['Budgeting', 'Financial Advisor', 'Savings', 'Debt'].map((feature) => (
              <View
                key={feature}
                style={[styles.featurePill, { backgroundColor: pillBgColor }]}
              >
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>

          {/* Primary CTA Button */}
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              onPress={handleGetStarted}
              style={styles.primaryButton}
            >
              <Text style={styles.primaryButtonText}>Get started</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Secondary Link */}
          <Text style={styles.secondaryLink}>
            Already have an account?{' '}
            <Text onPress={handleSignIn} style={styles.signInText}>
              Sign in
            </Text>
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  containerRow: {
    flexDirection: 'row',
  },
  illustrationPanel: {
    flex: 1.1,
    backgroundColor: '#fff4e9',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  bgDot1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: '#27AE60',
    opacity: 0.1,
    top: -100,
    right: -50,
  },
  bgDot2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#1a6b4a',
    opacity: 0.15,
    top: 50,
    left: -90,
  },
  illustrationWrapper: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  illustration: {
    width: '110%',
    height: '100%',
    position: 'absolute',
    right: 0,
    top: 5,
    resizeMode: 'cover',
  },
  dotGridContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
  },
  dot: {
    position: 'absolute',
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#2d9e73',
    opacity: 0.12,
  },
  contentPanel: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  contentStack: {
    gap: 20,
  },
  tagPill: {
    backgroundColor: '#e8f7f0',
    borderWidth: 1,
    borderColor: '#c2e0d0',
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 14,
    alignSelf: 'flex-start',
  },
  tagText: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: '#1a6b4a',
    fontFamily: 'DMSans_500Medium',
  },
  headline: {
    fontFamily: 'DMSerifDisplay_400Regular',
    fontSize: 36,
    lineHeight: 44,
  },
  subtext: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 14,
    lineHeight: 22,
  },
  featureRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  featurePill: {
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  featureText: {
    fontSize: 12,
    color: '#ffffff',
    fontFamily: 'DMSans_500Medium',
  },
  primaryButton: {
    backgroundColor: '#1a6b4a',
    borderRadius: 28,
    paddingVertical: 16,
    width: '100%',
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
    fontFamily: 'DMSans_500Medium',
  },
  secondaryLink: {
    fontSize: 13,
    color: '#9bab9e',
    textAlign: 'center',
    marginTop: 8,
  },
  signInText: {
    color: '#1a6b4a',
    fontFamily: 'DMSans_500Medium',
  },
});
