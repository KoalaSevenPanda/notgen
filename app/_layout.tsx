import { Stack } from 'expo-router';
import { AuthProvider } from '../contexts/AuthContext';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import * as NavigationBar from 'expo-navigation-bar';
import { Platform } from 'react-native';
import { LanguageProvider } from '../localization/i18n';
import { ThemeProvider, useTheme } from '../contexts/ThemeContext';
import 'react-native-gesture-handler';
const ThemedStatusBar = () => {
  const { themeName } = useTheme();
  return <StatusBar style={themeName === 'dark' ? 'light' : 'dark'} />;
};

export default function RootLayout() {

  // ANDROID IMMERSIVE MODE
  useEffect(() => {
    if (Platform.OS === 'android') {
      const enableImmersive = async () => {
        await NavigationBar.setPositionAsync("absolute");
        await NavigationBar.setBackgroundColorAsync("#00000000");
        await NavigationBar.setBehaviorAsync("overlay-swipe");
        await NavigationBar.setVisibilityAsync("hidden");
      };

      enableImmersive();

      const listener = NavigationBar.addVisibilityListener(({ visibility }) => {
        if (visibility === 'visible') {
          NavigationBar.setVisibilityAsync("hidden");
        }
      });

      return () => listener.remove();
    }
  }, []);

  return (
    <LanguageProvider>
      <ThemeProvider>
        <AuthProvider>

          {/* Status bar theme aware */}
          <ThemedStatusBar />

          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="course" />
            <Stack.Screen
              name="studio"
              options={{
                presentation: 'modal',
                headerShown: false
              }}
            />
          </Stack>

        </AuthProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}
