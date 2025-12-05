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
  Modal,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

// DatabaseService importunu güvenli hale getirmek için try-catch bloğu kullanmak zor,
// ancak web'de kullanmayacağımız için import hatası alırsak o dosyayı "Web Mock" yapmalısın.
// Şimdilik normal import bırakıyorum ama kullanımda guard ekliyorum.
import { DatabaseService } from '../../services/DatabaseService';

// DateTimePicker'ı güvenli yükleme
let DateTimePicker: any;
if (Platform.OS !== 'web') {
  try {
    DateTimePicker = require('@react-native-community/datetimepicker').default;
  } catch (e) {
    console.log("DateTimePicker modülü yüklenemedi:", e);
  }
} else {
  DateTimePicker = () => null;
}

export default function AddCourseScreen() {
  const colors = {
    primary: '#00838F',
    background: '#F5F7FA',
    cardBackground: '#FFFFFF',
    text: '#333333',
    textSecondary: '#666666',
    border: '#E0E0E0',
  };

  const router = useRouter();
  const params = useLocalSearchParams<{ initialNotes?: string }>();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date());
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPickerModal, setShowPickerModal] = useState(false);

  useEffect(() => {
    if (params.initialNotes) {
      setNotes(params.initialNotes);
      if (Platform.OS !== "web") {
        Alert.alert("Bilgi", "Çeviri notları otomatik eklendi.");
      }
    }
  }, [params.initialNotes]);

  const handleSave = async () => {
    if (!name.trim()) {
      Platform.OS === "web" ? alert("Lütfen ders adını giriniz") : Alert.alert("Hata", "Lütfen ders adını giriniz");
      return;
    }

    if (!description.trim()) {
      Platform.OS === "web" ? alert("Lütfen açıklama giriniz") : Alert.alert("Hata", "Lütfen açıklama giriniz");
      return;
    }

    setLoading(true);

    try {
      if (Platform.OS === "web") {
        // --- WEB SİMÜLASYONU ---
        console.log("Web Save Simulation:", { name, description, date, notes });
        
        await new Promise(res => setTimeout(res, 800));
        alert("Web modunda ders başarıyla kaydedildi (Simülasyon).");
        
        // Router replace yerine push veya back kullanmak daha güvenli olabilir
        router.replace('/(tabs)'); 
      } else {
        // --- MOBİL GERÇEK KAYIT ---
        if (DatabaseService && DatabaseService.addCourse) {
            await DatabaseService.addCourse({
                title: name,
                description,
                date: date.toISOString(),
                notes
            });
            Alert.alert("Başarılı", "Ders kaydedildi", [
                { text: "Tamam", onPress: () => router.replace('/(tabs)') }
            ]);
        } else {
            console.error("DatabaseService bulunamadı!");
            Alert.alert("Hata", "Veritabanı servisine erişilemiyor.");
        }
      }
    } catch (e) {
      console.error(e);
      Platform.OS === "web" ? alert("Hata oluştu") : Alert.alert("Hata", "Kayıt sırasında bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') setShowPickerModal(false);
    if (selectedDate) setDate(selectedDate);
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Ders Adı *</Text>
          <TextInput
            style={[styles.input, { color: colors.text, backgroundColor: colors.cardBackground }]}
            value={name}
            onChangeText={setName}
            placeholder="Matematik 101"
            placeholderTextColor={colors.textSecondary}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Açıklama *</Text>
          <TextInput
            style={[styles.input, styles.textArea, { color: colors.text, backgroundColor: colors.cardBackground }]}
            value={description}
            onChangeText={setDescription}
            multiline
          />
        </View>

        {/* Tarih Seçimi */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Tarih *</Text>

          {Platform.OS === "web" ? (
            // Web için özel stilize edilmiş input
            <View style={styles.webDateInputContainer}>
                <input
                  type="date"
                  value={date.toISOString().split("T")[0]}
                  onChange={(e) => e.target.value && setDate(new Date(e.target.value))}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    fontSize: '16px',
                    color: colors.text,
                    width: '100%',
                    outline: 'none',
                    fontFamily: 'system-ui'
                  }}
                />
            </View>
          ) : (
            <TouchableOpacity
              onPress={() => setShowPickerModal(true)}
              style={[styles.dateButton, { backgroundColor: colors.cardBackground }]}
            >
              <Ionicons name="calendar-outline" size={20} color={colors.primary} />
              <Text style={{ marginLeft: 12, color: colors.text }}>
                {date.toLocaleDateString("tr-TR")}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Mobil DatePicker Modal */}
        {Platform.OS !== "web" && showPickerModal && DateTimePicker && (
          Platform.OS === 'ios' ? (
            <Modal visible={showPickerModal} transparent animationType="fade">
              <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                  <DateTimePicker
                    value={date}
                    mode="date"
                    display="spinner"
                    onChange={onDateChange}
                    style={{ height: 120, width: '100%' }}
                  />
                  <TouchableOpacity
                    style={styles.modalClose}
                    onPress={() => setShowPickerModal(false)}
                  >
                    <Text style={{ color: "white", fontWeight: "600" }}>Tamam</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>
          ) : (
            <DateTimePicker
              value={date}
              mode="date"
              display="default"
              onChange={onDateChange}
            />
          )
        )}

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.text }]}>Notlar (İsteğe Bağlı)</Text>
          <TextInput
            style={[styles.input, styles.notesArea, { color: colors.text, backgroundColor: colors.cardBackground }]}
            value={notes}
            onChangeText={setNotes}
            multiline
          />
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.cardBackground }]}>
        <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
          <Text style={{ color: colors.text }}>İptal</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.saveButton, loading && { opacity: 0.5 }]}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Kaydet</Text>}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 120 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 16, fontWeight: "600", marginBottom: 8 },
  input: { padding: 14, borderRadius: 12, borderWidth: 1, borderColor: "#ddd" },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  notesArea: { minHeight: 200, textAlignVertical: 'top' },
  dateButton: { padding: 14, borderRadius: 12, borderWidth: 1, borderColor: "#ddd", flexDirection: "row", alignItems: "center" },
  webDateInputContainer: {
      padding: 14,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: "#ddd",
      backgroundColor: '#fff',
      overflow: 'hidden'
  },
  footer: { flexDirection: "row", padding: 16, gap: 10, position: 'absolute', bottom: 0, left: 0, right: 0, borderTopWidth: 1, borderTopColor: '#eee' },
  cancelButton: { flex: 1, padding: 14, alignItems: "center", borderRadius: 10, borderWidth: 1, borderColor: "#ccc" },
  saveButton: { flex: 1, padding: 14, backgroundColor: "#2196F3", borderRadius: 10, alignItems: "center" },
  saveBtnText: { color: "white", fontWeight: "600" },
  modalContainer: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#00000055" },
  modalContent: { backgroundColor: "white", padding: 20, borderRadius: 20, width: 300, alignItems: "center" },
  modalClose: { marginTop: 15, padding: 12, backgroundColor: "#2196F3", borderRadius: 10, width: "100%", alignItems: "center" },
});