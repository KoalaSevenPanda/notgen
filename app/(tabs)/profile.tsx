import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, Modal, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../localization/i18n';
import { useTheme } from '../../contexts/ThemeContext';

const LANGUAGES = [
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
];

const THEMES_LIST = [
  { id: 'light', icon: 'sunny', label: 'Klasik', color: '#FFD700' },
  { id: 'dark', icon: 'moon', label: 'Karanlık', color: '#555' },
  { id: 'ocean', icon: 'water', label: 'Okyanus', color: '#1976D2' },
  { id: 'forest', icon: 'leaf', label: 'Orman', color: '#2E7D32' },
  { id: 'sunset', icon: 'flame', label: 'Gün Batımı', color: '#FF6F00' },
];

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { t, locale, setLanguage } = useLanguage();
  const { colors, themeName, setTheme } = useTheme();

  const [langModalVisible, setLangModalVisible] = useState(false);
  const [themeModalVisible, setThemeModalVisible] = useState(false);

  const changeLanguage = async (code: string) => {
    await setLanguage(code);
    setLangModalVisible(false);
  };

  const changeTheme = async (id: string) => {
    await setTheme(id);
    setThemeModalVisible(false);
  };

  const handleLogout = () => {
    Alert.alert(t('logout_button'), t('delete_confirm_message'), [
      { text: t('cancel_button'), style: 'cancel' },
      { text: t('logout_button'), style: 'destructive', onPress: async () => { await logout(); router.replace('/(auth)/login'); } },
    ]);
  };

  const currentLangName = LANGUAGES.find(l => l.code === locale)?.name || locale.toUpperCase();
  const currentThemeLabel = THEMES_LIST.find(th => th.id === themeName)?.label || 'Klasik';

  const dynamicStyles = {
    container: { backgroundColor: colors.background },
    card: { backgroundColor: colors.cardBackground, borderBottomColor: colors.border },
    text: { color: colors.text },
    textSec: { color: colors.textSecondary },
    icon: colors.primary,
  };

  return (
    <View style={[styles.container, dynamicStyles.container]}>
      {/* --- Dil Seçim Modal --- */}
      <Modal animationType="fade" transparent={true} visible={langModalVisible} onRequestClose={() => setLangModalVisible(false)}>
        <View style={styles.modalCenteredView}>
          <View style={[styles.modalView, { backgroundColor: colors.cardBackground }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>{t('app_language')}</Text>
            {LANGUAGES.map(lang => (
              <TouchableOpacity key={lang.code} style={[styles.itemRow, { borderBottomColor: colors.border }]} onPress={() => changeLanguage(lang.code)}>
                <Text style={{ fontSize: 16, color: colors.text }}>{lang.flag} {lang.name}</Text>
                {locale === lang.code && <Ionicons name="checkmark-circle" size={24} color={colors.primary} />}
              </TouchableOpacity>
            ))}
            <Pressable style={styles.closeBtn} onPress={() => setLangModalVisible(false)}>
              <Text style={{ color: colors.textSecondary, fontWeight: 'bold' }}>{t('cancel_button')}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* --- Tema Modal --- */}
      <Modal animationType="fade" transparent={true} visible={themeModalVisible} onRequestClose={() => setThemeModalVisible(false)}>
        <View style={styles.modalCenteredView}>
          <View style={[styles.modalView, { backgroundColor: colors.cardBackground }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Tema Seç</Text>
            {THEMES_LIST.map(th => (
              <TouchableOpacity key={th.id} style={[styles.itemRow, { borderBottomColor: colors.border }]} onPress={() => changeTheme(th.id)}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name={th.icon as any} size={20} color={th.color} style={{ marginRight: 10 }} />
                  <Text style={{ fontSize: 16, color: colors.text }}>{th.label}</Text>
                </View>
                {themeName === th.id && <Ionicons name="checkmark-circle" size={24} color={colors.primary} />}
              </TouchableOpacity>
            ))}
            <Pressable style={styles.closeBtn} onPress={() => setThemeModalVisible(false)}>
              <Text style={{ color: colors.textSecondary, fontWeight: 'bold' }}>{t('cancel_button')}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <ScrollView contentContainerStyle={{ paddingBottom: 50 }}>
        {/* Header */}
        <View style={[styles.header, dynamicStyles.card]}>
          <View style={[styles.avatarContainer, { backgroundColor: colors.primary }]}>
            <Ionicons name="person" size={48} color="#FFFFFF" />
          </View>
          <Text style={[styles.name, dynamicStyles.text]}>{user?.email?.split('@')[0] || 'Kullanıcı'}</Text>
          <Text style={[styles.email, dynamicStyles.textSec]}>{user?.email}</Text>
        </View>

        {/* Hesap Bölümü */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, dynamicStyles.textSec]}>{t('account_section')}</Text>

          {/* Dil Seçim */}
          <TouchableOpacity style={[styles.menuItem, dynamicStyles.card]} onPress={() => setLangModalVisible(true)}>
            <View style={styles.row}>
              <Ionicons name="language" size={24} color={colors.primary} />
              <Text style={[styles.menuText, dynamicStyles.text]}>{t('app_language')}</Text>
            </View>
            <View style={styles.row}>
              <Text style={{ color: colors.textSecondary, marginRight: 5 }}>{currentLangName}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
            </View>
          </TouchableOpacity>

          {/* Tema Seçim */}
          <TouchableOpacity style={[styles.menuItem, dynamicStyles.card]} onPress={() => setThemeModalVisible(true)}>
            <View style={styles.row}>
              <Ionicons name="color-palette" size={24} color={colors.primary} />
              <Text style={[styles.menuText, dynamicStyles.text]}>Tema</Text>
            </View>
            <View style={styles.row}>
              <Text style={{ color: colors.textSecondary, marginRight: 5 }}>{currentThemeLabel}</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.menuItem, dynamicStyles.card]}>
            <View style={styles.row}>
              <Ionicons name="person-outline" size={24} color={colors.primary} />
              <Text style={[styles.menuText, dynamicStyles.text]}>{t('profile_info')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Uygulama Bölümü */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, dynamicStyles.textSec]}>{t('app_section')}</Text>
          <TouchableOpacity style={[styles.menuItem, dynamicStyles.card]}>
            <View style={styles.row}>
              <Ionicons name="help-circle-outline" size={24} color={colors.primary} />
              <Text style={[styles.menuText, dynamicStyles.text]}>{t('help')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Çıkış */}
        <TouchableOpacity style={[styles.logoutButton, { backgroundColor: colors.cardBackground, borderColor: colors.error }]} onPress={handleLogout}>
          <Text style={{ color: colors.error, fontWeight: 'bold' }}>{t('logout_button')}</Text>
        </TouchableOpacity>

        <Text style={{ textAlign: 'center', color: colors.textSecondary, marginTop: 20 }}>v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: 'center', padding: 30, borderBottomWidth: 1 },
  avatarContainer: { width: 90, height: 90, borderRadius: 45, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  name: { fontSize: 22, fontWeight: 'bold', marginBottom: 5 },
  email: { fontSize: 14 },
  section: { marginTop: 20, paddingHorizontal: 15 },
  sectionTitle: { fontSize: 13, fontWeight: 'bold', marginBottom: 10, marginLeft: 5 },
  menuItem: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, borderRadius: 12, marginBottom: 8, alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  menuText: { fontSize: 16, marginLeft: 12, fontWeight: '500' },
  logoutButton: { alignItems: 'center', padding: 15, borderRadius: 12, margin: 20, borderWidth: 1 },

  modalCenteredView: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalView: { width: '80%', borderRadius: 20, padding: 20, elevation: 5 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 15, borderBottomWidth: 1, alignItems: 'center' },
  closeBtn: { marginTop: 15, alignItems: 'center', padding: 10 },
});
