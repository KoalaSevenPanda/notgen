import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

// CONTEXT IMPORTS
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../localization/i18n';

import { DatabaseService, Course } from '../../services/DatabaseService';
import { format } from 'date-fns';
// 👇 DÜZELTME: Tüm dilleri import ediyoruz
import { tr, enUS, de, fr } from 'date-fns/locale';

// 👇 DÜZELTME: Dil koduna göre date-fns objesini eşleştiriyoruz
const localeMap: { [key: string]: any } = {
  tr: tr,
  en: enUS,
  de: de,
  fr: fr,
};

export default function CoursesScreen() {
  const { colors } = useTheme();
  // 👇 DÜZELTME: 'locale' bilgisini de çektik (Tarih formatı için lazım)
  const { t, locale } = useLanguage(); 
  
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  const loadCourses = async () => {
    try {
      const data = await DatabaseService.getAllCourses();
      setCourses(data);
    } catch (error: any) {
      console.error('Error loading courses:', error);
      // 👇 DÜZELTME: Alert mesajı çeviriye bağlandı
      Alert.alert(t('error_general'), t('error_loading_courses'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadCourses();
    }, [])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadCourses();
  }, []);

  // 👇 DÜZELTME: Aktif dili date-fns formatına çeviren yardımcı değişken
  const dateLocale = localeMap[locale] || tr;

  const renderCourseCard = ({ item }: { item: Course }) => (
    <TouchableOpacity
      style={[styles.courseCard, { backgroundColor: colors.cardBackground }]}
      onPress={() => router.push(`/course/${item.id}`)}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
          <Ionicons name="book-outline" size={24} color={colors.primary} />
        </View>
        <View style={styles.cardContent}>
          <Text style={[styles.courseName, { color: colors.text }]} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={[styles.courseDate, { color: colors.textSecondary }]}>
            {/* 👇 DÜZELTME: Tarih artık seçilen dile (dateLocale) göre formatlanıyor */}
            {item.date 
              ? format(new Date(item.date), 'dd MMMM yyyy', { locale: dateLocale }) 
              : t('no_date')} 
          </Text>
        </View>
        <Ionicons
          name="chevron-forward"
          size={20}
          color={colors.textSecondary}
        />
      </View>
      
      {item.description ? (
        <Text style={[styles.courseDescription, { color: colors.textSecondary }]} numberOfLines={2}>
          {item.description}
        </Text>
      ) : null}

      {item.notes ? (
        <View style={styles.notesIndicator}>
          <Ionicons name="document-text-outline" size={14} color={colors.primary} />
          <Text style={[styles.notesText, { color: colors.primary }]}>
            {t('note_added')}
          </Text>
        </View>
      ) : null}
      
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="book-outline" size={80} color={colors.textSecondary} />
      <Text style={[styles.emptyTitle, { color: colors.text }]}>
        {t('no_courses_title')}
      </Text>
      <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
        {t('no_courses_subtitle')}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={courses}
        renderItem={renderCourseCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          courses.length === 0 && styles.emptyListContent,
        ]}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      />
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => router.push('/studio')} 
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color={colors.text} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: 16 },
  emptyListContent: { flexGrow: 1 },
  courseCard: { borderRadius: 16, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  cardContent: { flex: 1 },
  courseName: { fontSize: 18, fontWeight: '600', marginBottom: 4 },
  courseDate: { fontSize: 14 },
  courseDescription: { fontSize: 14, marginTop: 12, lineHeight: 20 },
  notesIndicator: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  notesText: { fontSize: 12, marginLeft: 4, fontWeight: '500' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  emptyTitle: { fontSize: 24, fontWeight: 'bold', marginTop: 16, marginBottom: 8 },
  emptySubtitle: { fontSize: 16, textAlign: 'center', lineHeight: 24 },
  fab: { position: 'absolute', right: 24, bottom: 24, width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 8 },
});