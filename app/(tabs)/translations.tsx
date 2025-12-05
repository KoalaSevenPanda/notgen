import React, { useState } from 'react';
import {
  View, // <-- EKLENDİ: Web'de Animated.View yerine bu kullanılacak
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInUp, Layout } from 'react-native-reanimated';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { AIService } from '../../services/AIService'; 

export default function TranslationsScreen() {
  const router = useRouter();
  const [targetLang, setTargetLang] = useState('TR');
  const [isLoading, setIsLoading] = useState(false);

  // 🔥 WEB CRASH FIX: Web'de Animated.View yerine düz View kullanıyoruz
  const AnimView = Platform.OS === 'web' ? View : Animated.View;

  const processFile = async (file: any, type: 'document' | 'image') => {
    setIsLoading(true);

    try {
      if (Platform.OS === 'web') {
        // WEB SİMÜLASYONU
        console.log(`Web Processing: ${file.name} to ${targetLang}`);
        await new Promise(resolve => setTimeout(resolve, 2000));

        const mockTranslation = `[WEB SİMÜLASYON - ${targetLang}]\n\nDosya Adı: ${file.name}\n\nBu metin, web ortamında veritabanı ve dosya sistemi olmadığı için simüle edilmiştir. \n\nGerçek mobil uygulamada, yüklediğiniz "${type === 'document' ? 'Belge' : 'Resim'}" yapay zeka tarafından analiz edilip seçtiğiniz dile (${targetLang}) çevrilecektir.`;

        // Web'de Alert.alert yerine window.confirm daha sağlıklı olabilir ama şimdilik böyle bırakalım
        if (window.confirm("Çeviri Tamamlandı!\n\nİçerik başarıyla işlendi. Not olarak kaydetmek ister misiniz?")) {
             router.push({ 
                pathname: '/course/add', 
                params: { initialNotes: mockTranslation } 
             });
        }
      } else {
        // MOBİL GERÇEK İŞLEM
        const result = await AIService.analyzeMultipleFiles(
           [{ uri: file.uri, mimeType: file.mimeType || 'application/pdf', name: file.name }],
           'note'
        );

        if (result) {
           router.push({ 
             pathname: '/course/add', 
             params: { initialNotes: result } 
           });
        } else {
           throw new Error("Çeviri sonucu boş döndü");
        }
      }

    } catch (error) {
      console.error(error);
      if(Platform.OS !== 'web') Alert.alert("Hata", "İşlem sırasında bir sorun oluştu.");
      else alert("İşlem sırasında hata oluştu.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDocumentPick = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'audio/*'],
      });
      if (!result.canceled && result.assets) {
        processFile(result.assets[0], 'document');
      }
    } catch (err) {
      console.log('Error picking document', err);
    }
  };

  const handleImagePick = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: false,
        quality: 0.5,
      });
      if (!result.canceled && result.assets) {
        const file = {
            uri: result.assets[0].uri,
            name: result.assets[0].fileName || 'image.jpg',
            mimeType: 'image/jpeg'
        };
        processFile(file, 'image');
      }
    } catch (err) {
      console.log('Error picking image', err);
    }
  };

  const renderMethodCard = (
    icon: string, 
    title: string, 
    desc: string, 
    color: string, 
    onPress: () => void,
    delay: number
  ) => {
    // Animasyon prop'larını sadece mobilde ekle
    const animProps = Platform.OS === 'web' ? {} : {
        entering: FadeInUp.delay(delay).springify(),
        layout: Layout.springify()
    };

    return (
        <AnimView {...animProps}>
        <TouchableOpacity 
            style={[styles.methodCard, isLoading && { opacity: 0.5 }]}
            onPress={isLoading ? undefined : onPress}
            activeOpacity={0.8}
        >
            <View style={[styles.iconCircle, { backgroundColor: color + '20' }]}>
            <MaterialCommunityIcons name={icon as any} size={32} color={color} />
            </View>
            <Text style={styles.methodTitle}>{title}</Text>
            <Text style={styles.methodDesc}>{desc}</Text>
        </TouchableOpacity>
        </AnimView>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#00838F" />
            <Text style={styles.loadingText}>Yapay Zeka Çeviriyor...</Text>
            <Text style={styles.loadingSubText}>Lütfen bekleyin</Text>
          </View>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Header - Animasyonlu/Animasyonsuz */}
        <AnimView {...(Platform.OS !== 'web' ? { entering: FadeInDown.delay(100).springify() } : {})}>
            <View style={styles.header}>
            <Text style={styles.title}>Çeviri Stüdyosu</Text>
            <Text style={styles.subtitle}>Hedef dili seç, gerisini AI halletsin</Text>
            </View>
        </AnimView>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hedef Dil: <Text style={{color: '#00838F'}}>{targetLang === 'TR' ? 'Türkçe' : targetLang === 'EN' ? 'English' : 'Deutsch'}</Text></Text>
          <View style={styles.langRow}>
            {[
              { code: 'TR', name: 'Türkçe', flag: '🇹🇷' },
              { code: 'EN', name: 'English', flag: '🇬🇧' },
              { code: 'DE', name: 'Deutsch', flag: '🇩🇪' },
            ].map((lang) => (
              <TouchableOpacity
                key={lang.code}
                style={[styles.langChip, targetLang === lang.code && styles.langChipActive]}
                onPress={() => setTargetLang(lang.code)}
                disabled={isLoading}
              >
                <Text style={styles.flag}>{lang.flag}</Text>
                <Text style={[styles.langText, targetLang === lang.code && styles.langTextActive]}>
                  {lang.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Çeviri Yöntemi</Text>
          <View style={styles.grid}>
            {renderMethodCard('file-document-outline', 'Belge / Ses', 'PDF, MP3 yükle', '#2196F3', handleDocumentPick, 200)}
            {renderMethodCard('camera-outline', 'Fotoğraf', 'Kamera / Galeri', '#4CAF50', handleImagePick, 300)}
            {renderMethodCard('microphone-outline', 'Canlı Ses', 'Yakında', '#FF9800', () => (Platform.OS === 'web' ? alert('Yakında') : Alert.alert('Yakında', 'Geliştiriliyor')), 400)}
            {renderMethodCard('youtube', 'Video Linki', 'Yakında', '#F44336', () => (Platform.OS === 'web' ? alert('Yakında') : Alert.alert('Yakında', 'Geliştiriliyor')), 500)}
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  scrollContent: { padding: 20 },
  header: { marginBottom: 30, paddingTop: 10 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#333', marginBottom: 5 },
  subtitle: { fontSize: 16, color: '#666' },
  section: { marginBottom: 30 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#2C3E50', marginBottom: 15 },
  langRow: { flexDirection: 'row', gap: 10 },
  langChip: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 16, backgroundColor: '#FFF', borderRadius: 25, borderWidth: 1, borderColor: '#E0E0E0' },
  langChipActive: { backgroundColor: '#00838F', borderColor: '#00838F' },
  flag: { fontSize: 18, marginRight: 8 },
  langText: { fontSize: 15, fontWeight: '600', color: '#555' },
  langTextActive: { color: '#FFF' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 15 },
  methodCard: { width: 160, height: 160, backgroundColor: '#FFF', borderRadius: 20, padding: 15, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#F0F0F0', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  iconCircle: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', marginBottom: 15 },
  methodTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 5, textAlign: 'center' },
  methodDesc: { fontSize: 12, color: '#888', textAlign: 'center', lineHeight: 16 },
  loadingOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(255,255,255,0.8)', zIndex: 999, justifyContent: 'center', alignItems: 'center' },
  loadingBox: { backgroundColor: '#FFF', padding: 30, borderRadius: 20, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 10 },
  loadingText: { marginTop: 15, fontSize: 18, fontWeight: 'bold', color: '#333' },
  loadingSubText: { marginTop: 5, fontSize: 14, color: '#666' }
});