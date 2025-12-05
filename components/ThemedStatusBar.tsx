import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from '../contexts/ThemeContext';

export const ThemedStatusBar = () => {
  const { themeName } = useTheme();

  return (
    <StatusBar
      style={themeName === 'dark' ? 'light' : 'dark'} 
    />
  );
};
