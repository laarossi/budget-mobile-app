import React from 'react';
import { View, StyleSheet, Text, ViewStyle, TextStyle } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';

interface ProgressCircleProps {
  progress: number; // 0 to 1
  size?: number;
  thickness?: number;
  color?: string;
  unfilledColor?: string;
  showsText?: boolean;
  formatText?: (progress: number) => string;
  textStyle?: TextStyle;
  children?: React.ReactNode;
  style?: ViewStyle;
}

export function ProgressCircle({
  progress = 0,
  size = 100,
  thickness = 10,
  color,
  unfilledColor,
  showsText = false,
  formatText,
  textStyle,
  children,
  style,
}: ProgressCircleProps) {
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const textColor = useThemeColor({}, 'text');

  const strokeColor = color || tintColor;
  const strokeUnfilledColor = unfilledColor || borderColor + '40';

  const radius = (size - thickness) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (Math.min(1, Math.max(0, progress)) * circumference);

  const center = size / 2;

  return (
    <View style={[{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }, style]}>
      <Svg width={size} height={size}>
        <G rotation="-90" origin={`${center}, ${center}`}>
          {/* Background Circle */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={strokeUnfilledColor}
            strokeWidth={thickness}
            fill="transparent"
          />
          {/* Progress Circle */}
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={strokeColor}
            strokeWidth={thickness}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
          />
        </G>
      </Svg>
      {(showsText || children) && (
        <View style={[StyleSheet.absoluteFillObject, { justifyContent: 'center', alignItems: 'center' }]}>
          {showsText && (
            <Text style={[{
              fontSize: size / 4,
              fontWeight: '600',
              fontFamily: Fonts.rounded,
              color: textColor,
            }, textStyle]}>
              {formatText ? formatText(progress) : `${Math.round(progress * 100)}%`}
            </Text>
          )}
          {children}
        </View>
      )}
    </View>
  );
}
