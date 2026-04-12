/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: '#0D1B2A', // Body text
    textSecondary: '#6B7A8D', // Muted text
    background: '#F5F0E8', // Page bg
    surface: '#FFFFFF', // Card surface
    elevated: '#E5E0D5', // Card elevated
    tint: '#1a6b4a', // Primary accent (Green)
    accentTint: '#c2e0d0', // Accent tint
    drawerBackground: '#1a6b4a', // Match headerBackground
    drawerItemActive: '#2d9e73', // Header icon background for active item
    balanceBackground: '#0d2b1e', // Darker green for balance block
    icon: '#0D1B2A',
    tabIconDefault: '#6B7A8D',
    tabIconSelected: '#1a6b4a',
    headerBackground: '#1a6b4a',
    headerIconBackground: '#2d9e73',
    headerIcon: '#7dd8b5',
    headerText: '#FFFFFF',
    income: '#27AE60', // Primary Green
    expense: '#E74C3C', // Primary Red
    incomeSecondary: '#82E0AA', // Light Green
    expenseSecondary: '#F1948A', // Light Red
    incomeDark: '#145A32', // Dark Green
    expenseDark: '#C0392B', // Dark Red
    border: 'rgba(13,27,42,0.10)',
  },
  dark: {
    text: '#FFFFFF', // Body text
    textSecondary: '#8A9BB0', // Muted text
    background: '#0A1628', // Page bg
    surface: '#0D1B2A', // Card surface
    elevated: '#152C46', // Card elevated
    tint: '#2ECC8A', // Primary accent (Green)
    accentTint: '#4e81ba', // Accent tint
    drawerBackground: '#0d2b1e', // Dark green drawer background
    drawerItemActive: '#1a6b4a', // Header icon background for active item
    balanceBackground: '#05140e', // Even darker green for balance block
    icon: '#FFFFFF',
    tabIconDefault: '#8A9BB0',
    tabIconSelected: '#2ECC8A',
    headerBackground: '#0d2b1e',
    headerIconBackground: '#1a6b4a',
    headerIcon: '#2ECC8A',
    headerText: '#FFFFFF',
    income: '#2ECC8A', // Success (Already accessible for dark mode)
    expense: '#E05252', // Danger (Already accessible for dark mode)
    incomeSecondary: '#82E0AA', // Light Green
    expenseSecondary: '#F1948A', // Light Red
    incomeDark: '#145A32', // Dark Green
    expenseDark: '#C0392B', // Dark Red
    border: 'rgba(255,255,255,0.10)',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
