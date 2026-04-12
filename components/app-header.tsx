import React from "react";
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    StyleSheet,
    ImageSourcePropType,
    Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {Sun, Moon, Home} from 'lucide-react-native';
import { DrawerActions } from "@react-navigation/native";
import { useNavigation } from "expo-router";

import { Fonts, Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useTheme } from "@/context/ThemeContext";
import { useThemeColor } from "@/hooks/use-theme-color";

import { useRouter } from "expo-router";
import { OnboardingStatus } from "@/constants";
import { useAuth } from "@/context/AuthContext";

// ─── Props ────────────────────────────────────────────────────────────────────

type AppHeaderProps = {
    /** Name shown in greeting */
    userName?: string;
    /** Current screen title */
    title?: string;
    /** Current screen subtitle */
    subtitle?: string;
    /** Whether the user is signed in */
    isSignedIn?: boolean;
    /** Whether to show a back button instead of the menu icon */
    showBackButton?: boolean;
    /** Called when the back button is pressed */
    onBackPress?: () => void;
    /** Called when the login button is pressed (for signed-out version) */
    onLoginPress?: () => void;
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function AppHeader({
                                      userName = "Youssef",
                                      title,
                                      subtitle,
                                      isSignedIn = true,
                                      showBackButton = false,
                                      onBackPress,
                                      onLoginPress,
                                  }: AppHeaderProps) {
    const insets = useSafeAreaInsets();
    const colorScheme = useColorScheme() ?? 'light';
    const themedColors = Colors[colorScheme as keyof typeof Colors];
    const { theme, toggleTheme } = useTheme();
    const router = useRouter();
    const navigation = useNavigation();
    const { onboardingStatus } = useAuth();

    // Add extra padding for Android
    const androidExtraPadding = Platform.OS === 'android' ? 10 : 0;
    const paddingTop = insets.top + androidExtraPadding;

    const handleHomePress = () => {
        if (!isSignedIn) {
            router.push('/');
            return;
        }

        switch (onboardingStatus) {
            case OnboardingStatus.STARTED:
            case 'REGISTERED' as any:
                router.replace('/onboarding/personal-info');
                break;
            case OnboardingStatus.PERSONAL_DATA:
                router.replace('/onboarding/income');
                break;
            case OnboardingStatus.INCOME:
                router.replace('/onboarding/account');
                break;
            case OnboardingStatus.ACCOUNT:
                router.replace('/onboarding/budget');
                break;
            case OnboardingStatus.BUDGET:
                router.replace('/');
                break;
            case OnboardingStatus.COMPLETED:
                router.replace('/(tabs)');
                break;
            default:
                router.replace('/(tabs)');
        }
    };

    return (
        <View style={[styles.container, { paddingTop: paddingTop, backgroundColor: themedColors.headerBackground }]}>
            {/* Decorative background circle */}
            <View style={styles.decorativeCircle} />
            
            {/* Left side: Hamburger menu or Back Button */}
            <View style={styles.leftGroup}>
                <TouchableOpacity
                    onPress={() => {
                        console.log('Menu button pressed, showBackButton:', showBackButton);
                        if (showBackButton) {
                            onBackPress?.();
                        } else {
                            try {
                                navigation.dispatch(DrawerActions.openDrawer());
                            } catch (e) {
                                console.error('Failed to open drawer:', e);
                            }
                        }
                    }}
                    activeOpacity={0.7}
                    style={styles.menuBtn}
                >
                    <Ionicons 
                        name={showBackButton ? "chevron-back" : "menu"} 
                        size={22} 
                        color={themedColors.headerIcon} 
                    />
                </TouchableOpacity>
            </View>

            {/* Center: Title and Subtitle */}
            <View style={[styles.centerGroup, { paddingTop: paddingTop - 16 }]}>
                {subtitle && (
                    <Text 
                        style={styles.subtitle}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {subtitle}
                    </Text>
                )}
                {title && (
                    <Text 
                        style={styles.title}
                        numberOfLines={1}
                        ellipsizeMode="tail"
                    >
                        {title}
                    </Text>
                )}
            </View>

            {/* Right side: theme toggle & login */}
            <View style={styles.rightGroup}>
                <TouchableOpacity
                    onPress={handleHomePress}
                    style={[styles.iconBtn]}
                    activeOpacity={0.7}
                >
                    <Home size={22} color={themedColors.headerIcon} />
                </TouchableOpacity>

                {/* Login Button */}
                {!isSignedIn && (
                    <TouchableOpacity
                        onPress={onLoginPress}
                        style={[styles.loginBtn, { backgroundColor: themedColors.tint }]}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.loginBtnText}>Login</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingBottom: 16,
        minHeight: 70,
        overflow: 'hidden',
    },
    decorativeCircle: {
        position: 'absolute',
        width: 100,
        height: 100,
        borderRadius: 50,
        top: -20,
        right: -20,
        backgroundColor: 'rgba(255,255,255,0.1)',
        pointerEvents: 'none',
    },
    leftGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        zIndex: 20,
        minWidth: 50,
        height: 40,
    },
    menuBtn: {
        width: 40,
        height: 40,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.1)',
        marginLeft: -4, // Slight negative margin to align icon visually with edge while keeping hit area
    },
    centerGroup: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 5,
        pointerEvents: 'none',
    },
    rightGroup: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: 'flex-end',
        gap: 10,
        minWidth: 80,
        zIndex: 20,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        fontFamily: Fonts.rounded,
        textAlign: 'center',
        color: '#FFFFFF',
    },
    subtitle: {
        fontSize: 12,
        fontFamily: Fonts.rounded,
        marginBottom: 2,
        textAlign: 'center',
        color: 'rgba(255,255,255,0.7)',
    },
    loginBtn: {
        paddingHorizontal: 16,
        height: 40,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
    },
    iconBtn: {
        width: 40,
        height: 40,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.1)',
    },
    loginBtnText: {
        color: "#FFFFFF",
        fontWeight: "600",
        fontSize: 14,
        fontFamily: Fonts.rounded,
    },
});