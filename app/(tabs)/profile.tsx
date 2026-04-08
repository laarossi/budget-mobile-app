import React, { useCallback, useState } from 'react';
import { StyleSheet, View, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  LogOut, 
  User as UserIcon, 
  ChevronRight, 
  Settings, 
  Bell, 
  Shield, 
  CircleHelp,
  Mail,
  Calendar,
  Users,
  Globe,
  Coins,
  Landmark,
  PieChart,
  Edit,
  Repeat
} from 'lucide-react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { GradientBackground } from '@/components/gradient-background';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useAuth } from '@/context/AuthContext';
import { Fonts } from '@/constants/theme';
import {ProfileResponse, userService} from '@/services/user.service';
import { User } from '@/services/auth.service';
import { Income } from '@/services/income.service';
import { PeriodLabels, IncomeSourceTypeLabels, IncomeSourceType, Period } from '@/constants';
import { useError } from '@/context/ErrorContext';

export default function ProfileScreen() {
  const router = useRouter();
  const { logout } = useAuth();
  const { showError } = useError();
  
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState<ProfileResponse | null>(null);

  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');
  const expenseColor = useThemeColor({}, 'expense');

  useFocusEffect(
    useCallback(() => {
      fetchProfile();
    }, [])
  );

  const fetchProfile = async () => {
    try {
      const response = await userService.getUserProfile();
      setProfileData(response.data);
    } catch (error: any) {
      showError('Error', error.message || 'An error occurred while fetching profile');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const InfoRow = ({ icon: Icon, label, value }: { icon: any, label: string, value: string }) => (
    <View style={[styles.infoRow, { borderBottomColor: borderColor }]}>
      <View style={styles.infoLabelContainer}>
        <Icon size={18} color={textSecondaryColor} style={styles.infoIcon} />
        <ThemedText style={[styles.infoLabel, { color: textSecondaryColor }]}>{label}</ThemedText>
      </View>
      <ThemedText style={styles.infoValue}>{value}</ThemedText>
    </View>
  );

  const Section = ({ title, children, showManage, onManagePress }: { title: string, children: React.ReactNode, showManage?: boolean, onManagePress?: () => void }) => (
    <View style={styles.section}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, paddingHorizontal: 5 }}>
        <ThemedText style={[styles.sectionTitle, { color: tintColor, marginBottom: 0 }]}>{title}</ThemedText>
        {showManage && (
          <TouchableOpacity onPress={onManagePress}>
            <ThemedText style={{ color: tintColor, fontWeight: '700', fontSize: 13 }}>MANAGE</ThemedText>
          </TouchableOpacity>
        )}
      </View>
      <View style={[styles.sectionContent, { backgroundColor: surfaceColor, borderColor }]}>
        {children}
      </View>
    </View>
  );

  if (loading) {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={tintColor} />
      </ThemedView>
    );
  }

  if (!profileData) {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <ThemedText>Failed to load profile data.</ThemedText>
        <TouchableOpacity onPress={fetchProfile} style={styles.retryButton}>
          <ThemedText style={{ color: tintColor }}>Retry</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  const { user, incomes } = profileData;

  const calculateAge = (birthDate?: string) => {
    if (!birthDate) return 'Not set';
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age.toString();
  };

  return (
    <ThemedView style={styles.container}>
      <GradientBackground />
      <SafeAreaView style={{ flex: 1 }} edges={['bottom', 'left', 'right']}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={[styles.profileHeader, { backgroundColor: surfaceColor, borderColor }]}>
            <View style={[styles.avatar, { backgroundColor: tintColor + '20' }]}>
              <UserIcon size={40} color={tintColor} />
            </View>
            <View style={styles.userInfo}>
              <ThemedText style={styles.userName}>{user.firstName} {user.lastName}</ThemedText>
              <View style={styles.emailContainer}>
                <Mail size={14} color={textSecondaryColor} style={{ marginRight: 6 }} />
                <ThemedText style={{ color: textSecondaryColor }}>{user.email}</ThemedText>
              </View>
            </View>
            <TouchableOpacity 
              style={[styles.editButton, { borderColor }]}
              onPress={() => router.push('/edit-profile')}
            >
              <Edit size={20} color={tintColor} />
            </TouchableOpacity>
          </View>

          <Section title="Personal Information">
            <InfoRow icon={UserIcon} label="First Name" value={user.firstName} />
            <InfoRow icon={UserIcon} label="Last Name" value={user.lastName} />
            <InfoRow icon={Calendar} label="Birth Date" value={user.birthDate || 'Not set'} />
            <InfoRow icon={Calendar} label="Age" value={calculateAge(user.birthDate)} />
            <InfoRow icon={Users} label="Gender" value={user.gender || 'Not set'} />
            <InfoRow icon={Globe} label="Country" value={user.country} />
            <InfoRow icon={Coins} label="Currency" value={user.currency} />
          </Section>

          <Section 
            title="Financial Overview" 
            showManage={incomes.length > 0} 
            onManagePress={() => router.push('/incomes')}
          >
            {incomes.map((income) => (
              <InfoRow 
                key={income.id} 
                icon={Landmark} 
                label={`${IncomeSourceTypeLabels[income.source as IncomeSourceType] || income.source} (${PeriodLabels[income.frequency as Period] || income.frequency})`} 
                value={`${income.amount.toLocaleString()} ${user.currency}`} 
              />
            ))}
            {incomes.length === 0 && (
              <View style={{ padding: 20, alignItems: 'center' }}>
                <ThemedText style={{ color: textSecondaryColor, marginBottom: 12 }}>No income sources added.</ThemedText>
                <TouchableOpacity 
                  style={[styles.addButton, { backgroundColor: tintColor }]}
                  onPress={() => router.push('/incomes')}
                >
                  <ThemedText style={styles.addButtonText}>Add your first income</ThemedText>
                </TouchableOpacity>
              </View>
            )}
          </Section>

          <View style={styles.menuContainer}>
            <TouchableOpacity 
              style={[styles.menuItem, { backgroundColor: surfaceColor, borderColor }]}
              onPress={() => router.push('/notifications')}
            >
              <View style={styles.menuItemLeft}>
                <Bell size={20} color={textColor} />
                <ThemedText style={styles.menuItemLabel}>Notifications</ThemedText>
              </View>
              <ChevronRight size={20} color={textSecondaryColor} />
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.menuItem, { backgroundColor: surfaceColor, borderColor }]}
              onPress={() => router.push('/support')}
            >
              <View style={styles.menuItemLeft}>
                <CircleHelp size={20} color={textColor} />
                <ThemedText style={styles.menuItemLabel}>Help & Support</ThemedText>
              </View>
              <ChevronRight size={20} color={textSecondaryColor} />
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.menuItem, { backgroundColor: surfaceColor, borderColor }]}
              onPress={() => router.push('/recurring-expenses')}
            >
              <View style={styles.menuItemLeft}>
                <Repeat size={20} color={textColor} />
                <ThemedText style={styles.menuItemLabel}>Recurring Expenses</ThemedText>
              </View>
              <ChevronRight size={20} color={textSecondaryColor} />
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.logoutButton, { borderColor: expenseColor }]}
              onPress={handleLogout}
            >
              <LogOut size={20} color={expenseColor} />
              <ThemedText style={[styles.logoutText, { color: expenseColor }]}>Log Out</ThemedText>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 20,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  retryButton: {
    marginTop: 20,
    padding: 10,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    minHeight: '100%',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 25,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInfo: {
    marginLeft: 15,
  },
  userName: {
    fontSize: 22,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
    marginBottom: 4,
  },
  emailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  sectionContent: {
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  infoLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoIcon: {
    marginRight: 10,
  },
  infoLabel: {
    fontSize: 15,
    fontFamily: Fonts.rounded,
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
  },
  menuContainer: {
    gap: 12,
    marginTop: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemLabel: {
    fontSize: 16,
    marginLeft: 12,
    fontFamily: Fonts.rounded,
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 10,
    gap: 10,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  editButton: {
    position: 'absolute',
    right: 20,
    top: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
