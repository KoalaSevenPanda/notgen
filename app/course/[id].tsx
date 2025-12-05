import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors'; 
import { useTheme } from '../../contexts/ThemeContext'; // ✅ Context import edildi

import { DatabaseService, Course } from '../../services/DatabaseService';
import { AIService } from '../../services/AIService';
import { format } from 'date-fns';
import { tr, enUS, de, fr } from 'date-fns/locale'; 
import Markdown from 'react-native-markdown-display';
import { useLanguage } from '../../localization/i18n'; 

const LANGUAGE_CODES = ['Orijinal', 'tr', 'en', 'de', 'fr', 'es', 'it', 'ru', 'ar', 'ja'];

const localeMap: { [key: string]: any } = {
  tr: tr,
  en: enUS,
  de: de,
  fr: fr,
};

export default function CourseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  
  // ✅ Tema ve Dil hook'ları
  const { colors } = useTheme(); 
  const { t, locale } = useLanguage(); 
  
  const [activeTab, setActiveTab] = useState('Orijinal'); 
  const [translating, setTranslating] = useState(false); 
  const router = useRouter();

  useEffect(() => { if (id) loadCourse(); }, [id]);

  const loadCourse = async () => {
    try {
      const data = await DatabaseService.getCourseById(id as string);
      
      if (data) {
        setCourse(data);
      } else {
        Alert.alert(
          t('error_general'), 
          t('course_not_found'),
          [
            { 
              text: 'OK', 
              onPress: () => router.back() 
            }
          ]
        );
      }
    } catch (error) { 
      console.error('Error loading course:', error);
    } finally { 
      setLoading(false); 
    }
  };

  const getTranslatedTabName = (code: string) => {
    if (code === 'Orijinal') return t('lang_original'); 
    if (code === 'tr') return t('lang_turkish');
    if (code === 'en') return t('lang_english');
    if (code === 'de') return t('lang_german');
    if (code === 'fr') return t('lang_french'); 
    
    return code.toUpperCase(); 
  };

  const handleTabChange = async (code: string) => {
    setActiveTab(code);
    if (code === 'Orijinal') return;
    if (course?.translations && course.translations[code]) return;
    
    if (!course?.notes) {
      Alert.alert(t('error_general'), t('no_notes_to_translate'));
      setActiveTab('Orijinal');
      return;
    }
    setTranslating(true);
    try {
      const targetLangName = getTranslatedTabName(code);
      const translatedText = await AIService.translateText(course.notes, targetLangName); 
      if (translatedText) {
        const updatedTranslations = { ...(course.translations || {}), [code]: translatedText };
        const updatedCourse = { ...course, translations: updatedTranslations };
        await DatabaseService.updateCourse(updatedCourse);
        setCourse(updatedCourse);
      } else {
        Alert.alert(t('error_general'), t('translation_failed'));
        setActiveTab('Orijinal');
      }
    } catch (e) {
      Alert.alert(t('error_general'), t('error_occurred'));
      setActiveTab('Orijinal');
    } finally {
      setTranslating(false);
    }
  };

  const getDisplayContent = () => activeTab === 'Orijinal' ? course?.notes : course?.translations?.[activeTab];

  const handleDelete = () => {
    Alert.alert(
      t('delete_confirm_title'),
      t('delete_confirm_message'),
      [
        { text: t('cancel_button'), style: 'cancel' },
        { text: t('delete_confirm_title'), style: 'destructive', onPress: async () => {
            await DatabaseService.deleteCourse(id);
            router.back();
        }},
      ]
    );
  };

  const startQuiz = () => {
    router.push({
      pathname: "/course/quiz/[id]",
      params: { id: id, language: activeTab }
    });
  };

  const dateLocale = localeMap[locale] || tr;

  if (loading) return <View style={styles.centerContainer}><ActivityIndicator size="large" color={colors.primary} /></View>;
  if (!course) return <View style={styles.centerContainer}><Text style={{color: colors.text}}>{t('error_general')}</Text></View>;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ title: t('course_detail_header') }} /> 

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.header, { backgroundColor: colors.cardBackground, borderBottomColor: colors.border }]}>
          <View style={[styles.iconContainer, {backgroundColor: colors.primary + '20'}]}>
            <Ionicons name="book" size={32} color={colors.primary} />
          </View>
          <Text style={[styles.courseName, {color: colors.text}]}>{course.title}</Text>
          <Text style={[styles.courseDate, {color: colors.textSecondary}]}>
            {format(new Date(course.date), 'dd MMMM yyyy', { locale: dateLocale })}
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
            <Text style={[styles.sectionTitle, {color: colors.text}]}>{t('description_label')}</Text> 
          </View>
          <Text style={[styles.description, {color: colors.text}]}>{course.description}</Text>
        </View>

        <View style={styles.tabsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {LANGUAGE_CODES.map((code) => (
              <TouchableOpacity
                key={code}
                style={[
                  styles.tabButton,
                  { backgroundColor: colors.background, borderColor: colors.border },
                  activeTab === code && { backgroundColor: colors.primary, borderColor: colors.primary }
                ]}
                onPress={() => handleTabChange(code)}
                disabled={translating}
              >
                <Text style={[
                  styles.tabText,
                  { color: colors.text },
                  activeTab === code && { color: colors.cardBackground }
                ]}>
                  {getTranslatedTabName(code)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          {translating ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={[styles.loadingText, {color: colors.primary}]}>
                 {t('translating_status')} {getTranslatedTabName(activeTab)}
              </Text>
            </View>
          ) : (
            getDisplayContent() ? (
              <View style={[styles.notesContainer, {backgroundColor: colors.cardBackground, borderColor: colors.border}]}>
                <Markdown style={getMarkdownStyles(colors)}>{getDisplayContent()}</Markdown>
              </View>
            ) : (
              <View style={styles.emptyNotes}>
                <Text style={[styles.emptyNotesText, { color: colors.textSecondary }]}>
                  {t('no_notes_yet')}
                </Text>
              </View>
            )
          )}
        </View>

        <View style={{ padding: 16, marginBottom: 20 }}>
          {/* Quiz Butonu Temaya Uygun Hale Getirildi */}
          <TouchableOpacity style={[styles.quizButton, {backgroundColor: colors.primary}]} onPress={startQuiz}>
            <Ionicons name="school" size={24} color="#FFF" />
            <Text style={styles.quizButtonText}>{t('btn_quiz')}</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>

      <View style={[styles.footer, {backgroundColor: colors.cardBackground, borderTopColor: colors.border}]}>
        <TouchableOpacity
          style={[styles.editButton, {backgroundColor: colors.primary}]}
          onPress={() => router.push(`/course/edit/${id}`)}
        >
          <Ionicons name="create-outline" size={20} color="#FFFFFF" />
          <Text style={styles.editButtonText}>{t('edit_button')}</Text>
        </TouchableOpacity>
        
        {/* Silme Butonu Temaya Uygun Hale Getirildi (Varsayılan Kırmızı) */}
        <TouchableOpacity 
            style={[styles.deleteButton, {backgroundColor: colors.error || '#ff4444'}]} 
            onPress={handleDelete}
        >
          <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ✅ DÜZELTME: Return type 'any' yapıldı ve 'as const' kullanıldı
const getMarkdownStyles = (colors: any): any => ({
  body: { color: colors.text, fontSize: 16, lineHeight: 24 },
  heading1: { color: colors.primary, fontWeight: 'bold' as const, marginTop: 15, fontSize: 22 },
  heading2: { color: colors.text, fontWeight: 'bold' as const, marginTop: 10, fontSize: 18 },
  strong: { fontWeight: 'bold' as const, color: colors.text },
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { paddingBottom: 100 },
  header: { padding: 24, alignItems: 'center', borderBottomWidth: 1 },
  iconContainer: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  courseName: { fontSize: 24, fontWeight: 'bold' },
  courseDate: { fontSize: 14 },
  section: { padding: 16 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginLeft: 8 },
  description: { fontSize: 16, lineHeight: 24 },
  tabsContainer: { paddingLeft: 16, marginBottom: 5, marginTop: 10 },
  tabButton: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, borderWidth: 1, marginRight: 10 },
  tabText: { fontWeight: '600' },
  loadingBox: { padding: 40, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 10 },
  notesContainer: { borderRadius: 12, padding: 16 },
  emptyNotes: { alignItems: 'center', padding: 30 },
  emptyNotesText: { fontSize: 14 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', padding: 16, gap: 12 },
  editButton: { flex: 1, flexDirection: 'row', height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center', gap: 8 },
  editButtonText: { color: '#FFF', fontWeight: '600' },
  deleteButton: { width: 50, height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  quizButton: { flexDirection: 'row', padding: 18, borderRadius: 16, justifyContent: 'center', alignItems: 'center', gap: 10, marginBottom: 20 },
  quizButtonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold' },
});