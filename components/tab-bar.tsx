import React from 'react';
import { View, StyleSheet, Pressable, Platform, Dimensions } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Home, Search, User, Settings, LayoutDashboard, Landmark, Plus, History, BarChart2, Bot } from 'lucide-react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const { width } = Dimensions.get('window');

export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
    const focusedRoute = state.routes[state.index];
    const focusedOptions = descriptors[focusedRoute.key].options;

    if (focusedOptions?.tabBarStyle?.display === 'none') {
        return null;
    }

    const theme = (useColorScheme() ?? 'light') as keyof typeof Colors;
    const activeColor = Colors[theme].tint;
    const inactiveColor = Colors[theme].icon;
    const backgroundColor = theme === 'light' ? '#FFFFFF' : '#000000';

    const icons = {
        index: (props: any) => <Home {...props} />,
        add: (props: any) => <Plus {...props} />,
        'ai-advisor': (props: any) => <Bot {...props} />,
        history: (props: any) => <History {...props} />,
        analysis: (props: any) => <BarChart2 {...props} />,
        settings: (props: any) => <Settings {...props} />,
        profile: (props: any) => <User {...props} />,
    };

    return (
        <View style={[styles.outerContainer, { backgroundColor }]}>
            <View style={styles.innerContainer}>
                {state.routes.map((route, index) => {
                        const { options } = descriptors[route.key];
                        const isFocused = state.index === index;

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
                            <Pressable
                                key={route.name}
                                onPress={onPress}
                                style={styles.tabButton}
                            >
                                {icons[route.name as keyof typeof icons]?.({
                                    size: 24,
                                    color: isFocused ? activeColor : inactiveColor,
                                    strokeWidth: isFocused ? 2.5 : 2,
                                })}
                            </Pressable>
                        );
                    })}
                </View>
        </View>
    );
}

const styles = StyleSheet.create({
    outerContainer: {
        position: 'absolute',
        bottom: 30, // Space from the bottom of the screen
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
        overflow: 'hidden',
    },
    tabButton: {
        padding: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
});