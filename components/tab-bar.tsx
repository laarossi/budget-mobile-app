import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Platform, Dimensions, Text, TouchableOpacity } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Home, Search, User, Settings, LayoutDashboard, Landmark, Plus, History, BarChart2, Bot, X } from 'lucide-react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const { width } = Dimensions.get('window');

export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
    const theme = (useColorScheme() ?? 'light') as keyof typeof Colors;
    const activeColor = Colors[theme].tint;
    const inactiveColor = Colors[theme].icon;
    const backgroundColor = theme === 'light' ? '#FFFFFF' : '#000000';
    const [showBubble, setShowBubble] = useState(true);

    const focusedRoute = state.routes[state.index];
    const focusedOptions = descriptors[focusedRoute.key].options;

    // Fix TS2339 by safely checking tabBarStyle
    const tabBarStyle = focusedOptions?.tabBarStyle;
    const isTabBarHidden = tabBarStyle && typeof tabBarStyle === 'object' && 'display' in tabBarStyle && tabBarStyle.display === 'none';

    if (isTabBarHidden) {
        return null;
    }

    const icons = {
        index: (props: any) => <Home {...props} />,
        add: (props: any) => <Plus {...props} />,
        'ai-advisor': (props: any) => <Bot {...props} />,
        history: (props: any) => <History {...props} />,
        analysis: (props: any) => <BarChart2 {...props} />,
        settings: (props: any) => <Settings {...props} />,
        profile: (props: any) => <User {...props} />,
    };

    const labels: Record<string, string> = {
        index: 'Home',
        history: 'History',
        analysis: 'Analysis',
        add: 'Add',
        settings: 'Settings',
        profile: 'Profile',
    };

    return (
        <View style={[styles.outerContainer, { backgroundColor }]}>
            <View style={styles.innerContainer}>
                {state.routes.map((route, index) => {
                        const { options } = descriptors[route.key];
                        const isFocused = state.index === index;
                        const isAiAdvisor = route.name === 'ai-advisor';

                        const onPress = () => {
                            const event = navigation.emit({
                                type: 'tabPress',
                                target: route.key,
                                canPreventDefault: true,
                            });

                            if (!isFocused && !event.defaultPrevented) {
                                navigation.navigate(route.name);
                            }
                        };

                        return (
                            <View key={route.name} style={{ alignItems: 'center' }}>
                                {isAiAdvisor && showBubble && (
                                    <View style={styles.bubbleContainer}>
                                        <View style={[styles.bubble, { backgroundColor: activeColor }]}>
                                            <Text style={styles.bubbleText}>Hey, I&#39;m here to help</Text>
                                            <TouchableOpacity 
                                                onPress={() => setShowBubble(false)}
                                                style={styles.closeButton}
                                            >
                                                <X size={12} color="#FFFFFF" />
                                            </TouchableOpacity>
                                        </View>
                                        <View style={[styles.bubbleArrow, { borderTopColor: activeColor }]} />
                                    </View>
                                )}
                                <Pressable
                                    onPress={onPress}
                                    style={[
                                        styles.tabButton,
                                        isAiAdvisor && [
                                            styles.aiAdvisorButton,
                                            { backgroundColor: isFocused ? activeColor : Colors[theme].headerIconBackground }
                                        ]
                                    ]}
                                >
                                    <View>
                                        {icons[route.name as keyof typeof icons]?.({
                                            size: 24,
                                            top: isAiAdvisor ? -2 : undefined,
                                            color: isAiAdvisor ? '#FFFFFF' : (isFocused ? activeColor : inactiveColor),
                                            strokeWidth: (isFocused || isAiAdvisor) ? 2.5 : 2,
                                        })}
                                    </View>
                                    {!isAiAdvisor && labels[route.name] && (
                                        <Text style={[
                                            styles.labelText, 
                                            { color: isFocused ? activeColor : inactiveColor }
                                        ]}>
                                            {labels[route.name]}
                                        </Text>
                                    )}
                                </Pressable>
                            </View>
                        );
                    })}
                </View>
        </View>
    );
}

const styles = StyleSheet.create({
    outerContainer: {
        position: 'absolute',
        bottom: 10, // Space from the bottom of the screen
        alignSelf: 'center',
        paddingHorizontal: 20,
        borderRadius: 35,
        // shadowColor is now handled inline for better theme integration if needed
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 3,
    },
    innerContainer: {
        flexDirection: 'row',
        height: 70,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 15,
        borderRadius: 35,
    },
    tabButton: {
        paddingVertical: 10,
        paddingHorizontal: 5,
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 50,
    },
    labelText: {
        fontSize: 10,
        marginTop: 2,
        fontWeight: '500',
    },
    aiAdvisorButton: {
        width: 44,
        height: 48,
        borderRadius: 20,
    },
    bubbleContainer: {
        position: 'absolute',
        top: -45,
        alignItems: 'center',
        width: 150,
    },
    bubble: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingLeft: 10,
        paddingRight: 6,
        paddingVertical: 10,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 4,
    },
    bubbleText: {
        color: '#FFFFFF',
        fontSize: 10,
        fontWeight: 'bold',
        textAlign: 'center',
        marginRight: 4,
    },
    closeButton: {
        padding: 2,
    },
    bubbleArrow: {
        width: 0,
        height: 0,
        backgroundColor: 'transparent',
        borderStyle: 'solid',
        borderLeftWidth: 6,
        borderRightWidth: 6,
        borderTopWidth: 6,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
    },
});