import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { THEMES } from '../constants/Colors';

interface ThemeContextType {
  themeName: string;
  colors: any;
  setTheme: (name: string) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  themeName: 'light',
  colors: THEMES.light,
  setTheme: () => {},
});

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [themeName, setThemeName] = useState('light');

  // Aktif renk seti
  const colors = THEMES[themeName] ?? THEMES.light;

  // Açılışta temayı yükle
  useEffect(() => {
    const loadTheme = async () => {
      const stored = await AsyncStorage.getItem('app_theme');
      if (stored && THEMES[stored]) {
        setThemeName(stored);
      }
    };
    loadTheme();
  }, []);

  // Tema değiştir
  const setTheme = async (name: string) => {
    if (!THEMES[name]) return;
    setThemeName(name);
    await AsyncStorage.setItem('app_theme', name);
  };

  return (
    <ThemeContext.Provider value={{ themeName, colors, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
