import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import 'react-native-gesture-handler';
// ❗ Tema import edildi
import { useTheme } from '../../contexts/ThemeContext';

// ❗ Dil desteği
import { useLanguage } from '../../localization/i18n';
import { Colors } from '@/constants/Colors';

export default function TabsLayout() {
  const { t } = useLanguage();
  const { colors } = useTheme(); // ⭐ aktif tema

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.tabIconSelected,
        tabBarInactiveTintColor: colors.tabIconDefault,
        tabBarStyle: {
          backgroundColor: colors.cardBackground,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },

        // ÜST HEADER (HER SAYFADA GÖRÜNÜR)
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.text, 
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('notes_title'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="journal" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="translations"
        options={{
          title: t('tools_title'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="language" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
  name="presentation" // Dosya adı app/(tabs)/presentation.tsx olmalı
  options={{
    title: 'Sunum',
    tabBarIcon: ({ color }) => <Ionicons name="easel-outline" size={24} color={color} />,
  }}
/>

      <Tabs.Screen
        name="profile"
        options={{
          title: t('profile_title'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
