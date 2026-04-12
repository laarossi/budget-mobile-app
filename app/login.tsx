import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link, useRouter } from 'expo-router';
import { Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft } from 'lucide-react-native';
import { FontAwesome } from '@expo/vector-icons';
import { Alert, ActivityIndicator } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useError } from '@/context/ErrorContext';
import { useThemeColor } from '@/hooks/use-theme-color';
import { Fonts } from '@/constants/theme';
import { authService } from '@/services/auth.service';
import { OnboardingStatus } from '@/constants';
import { useAuth } from '@/context/AuthContext';
import { userService } from '@/services/user.service';
import { setAuthToken } from '@/services/api';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { login } = useAuth();
  const { showError, handleError } = useError();

  const backgroundColor = useThemeColor({}, 'background');
  const surfaceColor = useThemeColor({}, 'surface');
  const textColor = useThemeColor({}, 'text');
  const textSecondaryColor = useThemeColor({}, 'textSecondary');
  const tintColor = useThemeColor({}, 'tint');
  const borderColor = useThemeColor({}, 'border');

  const handleLogin = async () => {
    if (!email || !password) {
      showError('Input Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      console.log(`[Login] Attempting login for ${email}`);
      const response = await authService.login({ email, password });
      console.log('Login successful:', response.data.accessToken);
      // Set token to fetch user data
      await setAuthToken(response.data.idToken);
      
      const userResponse = await userService.getCurrentUser();
      const user = userResponse.data;
      await login(user, response.data.idToken);
      
      // Redirect based on onboarding status
      const normalizedStatus = String(user.onboardingStatus || '').trim();
      
      if (normalizedStatus === OnboardingStatus.STARTED || normalizedStatus.toLowerCase() === 'started' || normalizedStatus.toLowerCase() === 'registered') {
        router.replace('/onboarding/personal-info');
      } else if (normalizedStatus === OnboardingStatus.PERSONAL_DATA || normalizedStatus.toLowerCase() === 'personal_data') {
        router.replace('/onboarding/income');
      } else if (normalizedStatus === OnboardingStatus.INCOME || normalizedStatus.toLowerCase() === 'income') {
        router.replace('/onboarding/account');
      } else if (normalizedStatus === OnboardingStatus.ACCOUNT || normalizedStatus.toLowerCase() === 'account') {
        router.replace('/onboarding/budget');
      } else if (normalizedStatus === OnboardingStatus.BUDGET || normalizedStatus.toLowerCase() === 'budget') {
        router.replace('/onboarding/complete');
      } else if (normalizedStatus === OnboardingStatus.COMPLETED || normalizedStatus.toLowerCase() === 'completed') {
        router.replace('/(tabs)');
      } else {
        router.replace('/(tabs)');
      }
    } catch (error: any) {
      handleError(error, 'Login Failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    // Implement Google Sign-In logic here
    console.log('Google Sign-In');
    // login({ name: 'Google User' });
    // router.replace('/(tabs)');
  };

  const handleAppleSignIn = () => {
    // Implement Apple Sign-In logic here
    console.log('Apple Sign-In');
    // login({ name: 'Apple User' });
    // router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: surfaceColor, borderColor }]}
            onPress={() => router.replace('/')}
          >
            <ArrowLeft size={20} color={textColor} />
          </TouchableOpacity>

          <View style={styles.header}>
            <ThemedText type="title" style={styles.title}>Welcome Back</ThemedText>
            <ThemedText style={{ color: textSecondaryColor }}>Sign in to continue</ThemedText>
          </View>

          <View style={styles.form}>
            <Input
              label="Email Address"
              placeholder="name@example.com"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              icon={<Mail size={20} color={textSecondaryColor} />}
            />

            <Input
              label="Password"
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              icon={<Lock size={20} color={textSecondaryColor} />}
              rightIcon={
                <TouchableOpacity 
                  onPress={() => setShowPassword(!showPassword)}
                  style={{ padding: 4 }}
                >
                  {showPassword ? (
                    <EyeOff size={22} color={textSecondaryColor} />
                  ) : (
                    <Eye size={22} color={textSecondaryColor} />
                  )}
                </TouchableOpacity>
              }
            />

            <View style={styles.forgotPasswordRow}>
              <Link href="/forgot-password" asChild>
                <TouchableOpacity>
                  <ThemedText style={[styles.forgotPassword, { color: tintColor }]}>Forgot Password?</ThemedText>
                </TouchableOpacity>
              </Link>
            </View>

            <Button
              title="Login"
              onPress={handleLogin}
              loading={loading}
              icon={<ArrowRight size={20} color="#FFFFFF" />}
              size="lg"
            />
          </View>

          <View style={styles.dividerContainer}>
            <View style={[styles.divider, { backgroundColor: borderColor }]} />
            <ThemedText style={[styles.dividerText, { color: textSecondaryColor }]}>or continue with</ThemedText>
            <View style={[styles.divider, { backgroundColor: borderColor }]} />
          </View>

          <View style={styles.socialButtons}>
            <TouchableOpacity
              style={[styles.socialButton, { backgroundColor: surfaceColor, borderColor }]}
              onPress={handleGoogleSignIn}
            >
              <FontAwesome name="google" size={24} color="#EA4335" />
              <ThemedText style={styles.socialButtonText}>Google</ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.socialButton, { backgroundColor: surfaceColor, borderColor }]}
              onPress={handleAppleSignIn}
            >
              <FontAwesome name="apple" size={24} color={textColor} />
              <ThemedText style={styles.socialButtonText}>Apple</ThemedText>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <ThemedText style={{ color: textSecondaryColor }}>Don't have an account? </ThemedText>
            <Link href="/signup" asChild>
              <TouchableOpacity>
                <ThemedText style={[styles.signUpLink, { color: tintColor }]}>Sign Up</ThemedText>
              </TouchableOpacity>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  header: {
    marginTop: 20,
    marginBottom: 40,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  title: {
    fontFamily: Fonts.rounded,
    marginBottom: 8,
  },
  form: {
    gap: 20,
  },
  inputContainer: {
    gap: 8,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
  },
  forgotPasswordRow: {
    alignItems: 'flex-end',
    marginBottom: 20,
    marginTop: -8,
  },
  forgotPassword: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    fontFamily: Fonts.rounded,
  },
  loginButton: {
    flexDirection: 'row',
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 40,
  },
  divider: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    paddingHorizontal: 16,
    fontSize: 14,
    fontFamily: Fonts.rounded,
  },
  socialButtons: {
    flexDirection: 'row',
    gap: 16,
  },
  socialButton: {
    flex: 1,
    flexDirection: 'row',
    height: 56,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  socialButtonText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: Fonts.rounded,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 'auto',
    paddingTop: 40,
  },
  signUpLink: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: Fonts.rounded,
  },
});
