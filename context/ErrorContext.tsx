import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { Alert } from 'react-native';
import { ApiError } from '@/services/api-types';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'expo-router';
import { registerShowError } from '@/services/error-handler';

type ErrorInfo = {
  id: string;
  title: string;
  message: string;
  code?: string;
  scope?: string;
};

type ErrorContextType = {
  errors: ErrorInfo[];
  showError: (title: string, message: string, code?: string, scope?: string) => void;
  handleError: (error: any, defaultTitle?: string, scope?: string) => Promise<void>;
  hideError: (id: string) => void;
  clearErrors: (scope?: string) => void;
  logoutAndRedirect: () => Promise<void>;
};

const ErrorContext = createContext<ErrorContextType | undefined>(undefined);

export function ErrorProvider({ children }: { children: ReactNode }) {
  const [errors, setErrors] = useState<ErrorInfo[]>([]);
  const { logout } = useAuth();
  const router = useRouter();

  const logoutAndRedirect = useCallback(async () => {
    console.log('[ErrorContext] logoutAndRedirect called');
    setErrors([]);
    if (logout) {
      await logout();
    } else {
      console.warn('[ErrorContext] logout function is missing');
    }
    router.replace('/login');
  }, [logout, router]);

  const showError = useCallback((title: string, message: string, code?: string, scope?: string) => {
    console.warn(`[${scope || 'Global'} Error] ${title}: ${message} ${code ? `(${code})` : ''}`);
    
    // Deduplicate: Don't show the exact same error (common due to multiple rapid API calls failing for same reason)
    setErrors(prev => {
      // Check if this EXACT error is already in the list
      // Relaxed deduplication slightly: only same title AND message AND code AND scope
      const existsIdx = prev.findIndex(err => err.title === title && err.message === message && err.code === code && err.scope === scope);
      if (existsIdx !== -1) {
        console.log(`[ErrorContext] Error already exists, refreshing it: ${title}${scope ? ` (scope: ${scope})` : ''}`);
        // Remove the existing one and add it back at the end to "refresh" it
        // This might help with it "not working" (not popping up or being noticed)
        const updated = [...prev];
        updated.splice(existsIdx, 1);
        const id = Math.random().toString(36).substring(2, 9);
        return [...updated, { id, title, message, code, scope }];
      }

      // Specific check for AUTHENTICATION_REQUIRED - never show more than one (globally)
      if (code === 'AUTHENTICATION_REQUIRED' && prev.some(err => err.code === 'AUTHENTICATION_REQUIRED')) {
        console.log('[ErrorContext] AUTHENTICATION_REQUIRED already exists, skipping');
        return prev;
      }
      
      const id = Math.random().toString(36).substring(2, 9);
      const newError = { id, title, message, code, scope };
      
      console.log(`[ErrorContext] Adding new error to state: ${title}${scope ? ` (scope: ${scope})` : ''} (total: ${prev.length + 1})`);
      return [...prev, newError];
    });
  }, []); // Removed logoutAndRedirect dependency as it's not used directly here anymore (used in hideError/logoutAndRedirect function)

  useEffect(() => {
    registerShowError((title, message, code) => showError(title, message, code));
  }, [showError]);

  const hideError = useCallback((id: string) => {
    console.log(`[ErrorContext] Hiding error: ${id}`);
    setErrors(prev => prev.filter(err => err.id !== id));
  }, []);

  const clearErrors = useCallback((scope?: string) => {
    console.log(`[ErrorContext] Clearing errors${scope ? ` for scope: ${scope}` : ' all'}`);
    if (scope) {
      setErrors(prev => prev.filter(err => err.scope !== scope));
    } else {
      setErrors([]);
    }
  }, []);

  const handleError = useCallback(async (error: any, defaultTitle = 'Error', scope?: string) => {
    if (error instanceof ApiError) {
      console.warn(`[Error Handler] [ApiError: ${error.message}]`, { code: error.code, errors: error.errors, scope });
      
      // Check for 500 status (internal_server_error)
      if (error.status === 500 || error.isInternalError) {
        // Log the internal error but don't redirect to a separate page anymore
        console.error('[Error Handler] Internal Server Error (500)', error);
      }
      
      // If the error is an internal server error AND the title is still the default one,
      // use "Server Error". Otherwise, prioritize the provided title.
      const title = (error.isInternalError && defaultTitle === 'Error') ? 'Server Error' : defaultTitle;
      
      showError(title, error.message, error.code, scope);
      return;
    }

    console.error(`[Error Handler]`, error);

    // For non-ApiError instances
    const message = error instanceof Error ? error.message : 'An unexpected error occurred';
    showError(defaultTitle, message, undefined, scope);
  }, [showError]);

  return (
    <ErrorContext.Provider value={{ errors, showError, handleError, hideError, clearErrors, logoutAndRedirect }}>
      {children}
    </ErrorContext.Provider>
  );
}

export function useError() {
  const context = useContext(ErrorContext);
  if (context === undefined) {
    throw new Error('useError must be used within an ErrorProvider');
  }
  return context;
}
