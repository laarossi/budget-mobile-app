import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { setAuthToken, initializeAuthToken, setOnLogout } from '@/services/api';
import { OnboardingStatus } from '@/constants';
import { authService } from '@/services/auth.service';
import { userService } from '@/services/user.service';

type AuthContextType = {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: any | null;
  onboardingStatus: OnboardingStatus | null;
  login: (userData: any, token: string) => Promise<void>;
  logout: () => Promise<void>;
  updateOnboardingStatus: (status: OnboardingStatus) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any | null>(null);
  const [onboardingStatus, setOnboardingStatus] = useState<OnboardingStatus | null>(null);

  useEffect(() => {
    // Register global logout callback for 401 errors
    setOnLogout(() => {
      // Show auth error modal via globalShowError
      const { globalShowError } = require('@/services/error-handler');
      globalShowError('Session Expired', 'You need to authenticate again.', 'AUTHENTICATION_REQUIRED');
    });

    // Check initial auth state
    const initAuth = async () => {
      try {
        const token = await initializeAuthToken();
        console.log('initAuth token:', token);
        if (token) {
          const response = await userService.getCurrentUser();
          console.log('getCurrentUser response:', response);
          setUser(response.data);
          const status = response.data.onboardingStatus;
          console.log('initAuth setting onboardingStatus:', status);
          setOnboardingStatus(status);
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('Failed to initialize auth', error);
        await logout();
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (userData: any, token: string) => {
    console.log('Login called with:', { userData, token });
    setIsAuthenticated(true);
    setUser(userData);
    const status = userData.onboardingStatus || OnboardingStatus.STARTED;
    console.log('Setting onboarding status to:', status);
    setOnboardingStatus(status);
    await setAuthToken(token);
  };

  const logout = async () => {
    setIsAuthenticated(false);
    setUser(null);
    setOnboardingStatus(null);
    await setAuthToken(null);
  };

  const updateOnboardingStatus = (status: OnboardingStatus) => {
    setOnboardingStatus(status);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, user, onboardingStatus, login, logout, updateOnboardingStatus }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
