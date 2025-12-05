import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { DatabaseService, Course } from '../../../services/DatabaseService';
import { useLanguage } from '../../../localization/i18n';

// ----------------------------------------------------------------------
// 🔥 KRİTİK ÇÖZÜM: DateTimePicker'ı Dinamik Import Yapıyoruz
// Web'de import edildiği an çökmeyi engellemek için "require" kullanıyoruz.
// ----------------------------------------------------------------------
let DateTimePicker: any;
if (Platform.OS !== 'web') {
  try {
    DateTimePicker = require('@react-native-community/datetimepicker').default;
  } catch (e) {
    console.log("DateTimePicker yüklenemedi:", e);
  }
} else {
  // Web için boş bir bileşen (asla render edilmeyecek ama kodun çalışması için lazım)
  DateTimePicker = () => null;
}

export default function EditCourseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date());
  const [notes, setNotes] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const router = useRouter();
  const { t } = useLanguage(); 

  // Basit Renkler (Hata riskini sıfırlamak için)
  const colors = {
    primary: '#00838F',
    background: '#F5F7FA',
    card: '#FFFFFF',
    text: '#333333',
    textSecondary: '#666666',
    border: '#E0E0E0'
  };

  useEffect(() => {
    if(id) loadCourse();
  }, [id]);

  const loadCourse = async () => {
    try {
      if (Platform.OS === 'web') {
        // WEB SİMÜLASYONU
        const mockData: Course = {
            id: id ? id.toString() : "1", 
            title: "Web Test Dersi",
            description: "Bu ders web simülasyonu ile oluşturulmuştur.",
            date: new Date().toISOString(),
            notes: "Web ortamında veritabanı olmadığı için bu metin gösteriliyor.",
            translations: {}
        };
        setCourse(mockData);
        setName(mockData.title); 
        setDescription(mockData.description);
        setDate(new Date(mockData.date));
        setNotes(mockData.notes || '');
        setLoading(false);
        return;
      }

      // MOBİL
      const data = await DatabaseService.getCourseById(id);
      if (data) {
        setCourse(data);
        setName(data.title); 
        setDescription(data.description);
        setDate(new Date(data.date));
        setNotes(data.notes || '');
      } else {
        Alert.alert(t('error_general'), t('error_load') || 'Ders bulunamadı');
        router.back();
      }
    } catch (error) {
      Alert.alert(t('error_general'), t('error_load') || 'Yükleme hatası');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim() || !description.trim()) {
      Alert.alert(t('error_general'), t('warning_missing_fields') || 'Lütfen gerekli alanları doldurun');
      return;
    }

    setSaving(true);
    try {
      if (Platform.OS === 'web') {
        // WEB SİMÜLASYONU
        await new Promise(resolve => setTimeout(resolve, 1000));
        Alert.alert('Bilgi', 'Web modunda güncelleme simüle edildi.', [
            { text: 'Tamam', onPress: () => router.back() },
        ]);
        setSaving(false);
        return;
      }

      // MOBİL
      await DatabaseService.updateCourse({
        id: id, 
        title: name.trim(), 
        description: description.trim(),
        date: date.toISOString(),
        notes: notes.trim(),
        translations: course?.translations
      });

      Alert.alert(t('save_button'), t('success_update') || 'Başarılı', [
        { text: 'Tamam', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      Alert.alert(t('error_general'), t('error_update') || 'Hata oluştu');
    } finally {
      setSaving(false);
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (selectedDate) setDate(selectedDate);
  };

  if (loading) return (
    <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Stack.Screen options={{ title: t('edit_header') || 'Düzenle' }} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>{t('label_course_name') || 'Ders Adı'} *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              placeholder={t('placeholder_course') || 'Ders adı girin'}
              placeholderTextColor={colors.textSecondary}
              value={name}
              onChangeText={setName}
              maxLength={100}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>{t('label_description') || 'Açıklama'} *</Text>
            <TextInput
              style={[styles.input, styles.textArea, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              placeholder={t('placeholder_desc') || 'Açıklama girin'}
              placeholderTextColor={colors.textSecondary}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              maxLength={500}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>{t('label_date') || 'Tarih'} *</Text>
            <TouchableOpacity
              style={[styles.dateButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => Platform.OS !== 'web' ? setShowDatePicker(true) : Alert.alert('Bilgi', 'Web sürümünde tarih değiştirilemez.')}
            >
              <Ionicons name="calendar-outline" size={20} color={colors.primary} />
              <Text style={[styles.dateButtonText, { color: colors.text }]}>{date.toLocaleDateString()}</Text>
            </TouchableOpacity>
            
            {/* Sadece Mobilde Render Edilir ve DateTimePicker artık güvenli */}
            {Platform.OS !== 'web' && showDatePicker && DateTimePicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display="default"
                onChange={onDateChange}
              />
            )}
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>{t('label_notes') || 'Notlar'}</Text>
            <TextInput
              style={[styles.input, styles.notesArea, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
              placeholder={t('placeholder_notes') || 'Notlarınızı buraya ekleyin'}
              placeholderTextColor={colors.textSecondary}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={15}
              textAlignVertical="top"
            />
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.cancelButton, { backgroundColor: colors.background, borderColor: colors.border }]}
          onPress={() => router.back()}
          disabled={saving}
        >
          <Text style={[styles.cancelButtonText, { color: colors.text }]}>{t('cancel_button') || 'İptal'}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: colors.primary }, saving && styles.disabledButton]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveButtonText}>{t('save_button') || 'Kaydet'}</Text>}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scrollView: { flex: 1 },
  scrollContent: { padding: 16 },
  form: { marginBottom: 80 },
  inputGroup: { marginBottom: 24 },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  input: { borderRadius: 12, padding: 16, fontSize: 16, borderWidth: 1 },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  notesArea: { minHeight: 400, textAlignVertical: 'top' },
  dateButton: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, padding: 16, borderWidth: 1 },
  dateButtonText: { fontSize: 16, marginLeft: 12 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', padding: 16, borderTopWidth: 1, gap: 12 },
  cancelButton: { flex: 1, height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
  cancelButtonText: { fontSize: 16, fontWeight: '600' },
  saveButton: { flex: 1, height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  disabledButton: { opacity: 0.6 },
  saveButtonText: { fontSize: 16, fontWeight: '600', color: '#FFF' },
});