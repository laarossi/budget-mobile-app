import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useColorScheme as useRNColorScheme, ColorSchemeName } from 'react-native';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  isSystem: boolean;
  setUseSystem: (useSystem: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = 'light';
  const isSystem = false;

  const toggleTheme = useCallback(() => {}, []);
  const setTheme = useCallback((newTheme: Theme) => {}, []);
  const setUseSystem = useCallback((useSystem: boolean) => {}, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme, isSystem, setUseSystem }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
