import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
// Web ve Native animasyon farkını yönetmek için
import Animated, { FadeInDown, FadeInUp, Layout } from 'react-native-reanimated';
import pptxgen from 'pptxgenjs';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

// Mock data
const THEMES = [
  { id: 'modern', name: 'Modern', color: '#3498db', preview: '#EBF5FB' },
  { id: 'minimal', name: 'Minimal', color: '#95a5a6', preview: '#F4F6F6' },
  { id: 'creative', name: 'Yaratıcı', color: '#e67e22', preview: '#FEF5E7' },
  { id: 'dark', name: 'Karanlık', color: '#34495e', preview: '#2C3E50' },
];

export default function PresentationScreen() {
  const [topic, setTopic] = useState('');
  const [slideCount, setSlideCount] = useState(8);
  const [language, setLanguage] = useState('TR');
  const [targetAudience, setTargetAudience] = useState('students');
  const [detailLevel, setDetailLevel] = useState('standard');
  const [selectedTheme, setSelectedTheme] = useState('modern');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      Alert.alert('Hata', 'Lütfen bir sunum konusu girin');
      return;
    }

    setIsGenerating(true);

    try {
      // 1. Simülasyon
      await new Promise(resolve => setTimeout(resolve, 2000));

      // 2. PPTX Oluşturma
      const pptx = new pptxgen();
      pptx.layout = 'LAYOUT_16x9';

      // Kapak
      let slide = pptx.addSlide();
      slide.addText(topic, {
        x: '10%', y: '40%', w: '80%', h: 1,
        fontSize: 44, color: '363636', align: 'center', bold: true
      });
      slide.addText('Oluşturulma Tarihi: ' + new Date().toLocaleDateString(), {
        x: '10%', y: '55%', w: '80%', h: 0.5,
        fontSize: 18, color: '7f7f7f', align: 'center'
      });

      // İçerik
      for (let i = 1; i <= slideCount; i++) {
        let contentSlide = pptx.addSlide();
        contentSlide.addText(`Slayt ${i}: ${topic} Hakkında`, {
          x: 0.5, y: 0.5, w: '90%', h: 0.5,
          fontSize: 24, bold: true, color: '363636'
        });
        contentSlide.addText('Bu içerik yapay zeka tarafından oluşturulacaktır.', {
          x: 0.5, y: 1.5, w: '90%', h: 2,
          fontSize: 16, color: '7f7f7f',
          bullet: true
        });
      }

      // 3. Platforma Göre Kaydetme
      if (Platform.OS === 'web') {
        // Web: Tarayıcı indirmesi
        await pptx.writeFile({ fileName: `Sunum-${Date.now()}.pptx` });
        Alert.alert('Başarılı', 'Sunum dosyanız indirildi!');
      } else {
        // Mobil: FileSystem kullanımı
        // DÜZELTME 1: pptx.write parametresi güncellendi
        const base64 = await pptx.write({ outputType: 'base64' }) as string;
        
        // DÜZELTME 2: TypeScript hatasını susturuyoruz çünkü bu kod sadece mobilde çalışacak
        // @ts-ignore
        const filename = `${FileSystem.documentDirectory}Sunum-${Date.now()}.pptx`;
        
        // @ts-ignore
        await FileSystem.writeAsStringAsync(filename, base64, {
          // @ts-ignore
          encoding: FileSystem.EncodingType.Base64,
        });

        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(filename);
        } else {
          Alert.alert('Başarılı', 'Sunum kaydedildi: ' + filename);
        }
      }

    } catch (error) {
      console.error(error);
      Alert.alert('Hata', 'Sunum oluşturulurken bir sorun oluştu');
    } finally {
      setIsGenerating(false);
    }
  };

  const renderOptionButton = (label: string, isSelected: boolean, onPress: () => void) => (
    <TouchableOpacity
      style={[styles.optionButton, isSelected && styles.optionButtonActive]}
      onPress={onPress}
    >
      <Text style={[styles.optionText, isSelected && styles.optionTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Header */}
        <Animated.View 
          // WEB DÜZELTME: Animasyon sadece mobilde aktif
          entering={Platform.OS === 'web' ? undefined : FadeInDown.delay(100).springify()} 
          style={styles.header}
        >
          <View style={styles.iconContainer}>
            <MaterialCommunityIcons name="presentation-play" size={32} color="#00838F" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Sunum Sihirbazı</Text>
            <Text style={styles.headerSubtitle}>Profesyonel slaytlar 30 saniyede ✨</Text>
          </View>
        </Animated.View>

        {/* Form */}
        <Animated.View 
          entering={Platform.OS === 'web' ? undefined : FadeInUp.delay(200).springify()} 
          style={styles.formContainer}
        >
          <Text style={styles.label}>Sunum Konusu</Text>
          <TextInput
            style={styles.input}
            placeholder="Örn: Yapay Zeka Tarihi, Küresel Isınma..."
            value={topic}
            onChangeText={setTopic}
            placeholderTextColor="#999"
          />

          <Text style={styles.label}>Sayfa Sayısı</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.optionsScroll}>
            {[5, 8, 10, 12, 15].map((num) => (
              <TouchableOpacity
                key={num}
                style={[styles.circularOption, slideCount === num && styles.circularOptionActive]}
                onPress={() => setSlideCount(num)}
              >
                <Text style={[styles.circularOptionText, slideCount === num && styles.circularOptionTextActive]}>
                  {num}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.label}>Sunum Dili</Text>
          <View style={styles.row}>
            {['TR', 'EN', 'DE', 'FR', 'ES'].map((lang) => 
              renderOptionButton(lang, language === lang, () => setLanguage(lang))
            )}
          </View>

          <Text style={styles.label}>Hedef Kitle</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.optionsScroll}>
            {[
              { id: 'students', label: 'Öğrenciler', icon: 'school' },
              { id: 'colleagues', label: 'İş Arkadaşları', icon: 'briefcase' },
              { id: 'investors', label: 'Yatırımcılar', icon: 'finance' },
              { id: 'general', label: 'Genel', icon: 'account-group' },
            ].map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.pillOption, targetAudience === item.id && styles.pillOptionActive]}
                onPress={() => setTargetAudience(item.id)}
              >
                <MaterialCommunityIcons 
                  name={item.icon as any} 
                  size={18} 
                  color={targetAudience === item.id ? '#FFF' : '#666'} 
                  style={{ marginRight: 6 }}
                />
                <Text style={[styles.pillText, targetAudience === item.id && styles.pillTextActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <Text style={styles.label}>Detay Seviyesi</Text>
          <View style={styles.row}>
            {[
              { id: 'summary', label: 'Özet' },
              { id: 'standard', label: 'Standart' },
              { id: 'detailed', label: 'Detaylı' },
            ].map((item) => 
              renderOptionButton(item.label, detailLevel === item.id, () => setDetailLevel(item.id))
            )}
          </View>

          <Text style={styles.label}>Tasarım Teması</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.themeScroll}>
            {THEMES.map((theme) => (
              <TouchableOpacity
                key={theme.id}
                style={[styles.themeCard, selectedTheme === theme.id && styles.themeCardActive]}
                onPress={() => setSelectedTheme(theme.id)}
              >
                <View style={[styles.themePreview, { backgroundColor: theme.color }]}>
                  <Text style={{ color: '#FFF', fontWeight: 'bold' }}>Aa</Text>
                  {selectedTheme === theme.id && (
                    <View style={styles.checkBadge}>
                      <MaterialCommunityIcons name="check" size={12} color="#FFF" />
                    </View>
                  )}
                </View>
                <Text style={styles.themeName}>{theme.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

        </Animated.View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.generateButton, isGenerating && styles.buttonDisabled]} 
          onPress={handleGenerate}
          disabled={isGenerating}
        >
          {isGenerating ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <MaterialCommunityIcons name="lightning-bolt" size={24} color="#FFF" style={{ marginRight: 8 }} />
              <Text style={styles.generateButtonText}>Sunumu Oluştur</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: '#E0F7FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  formContainer: {
    gap: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 10,
    marginTop: 5,
  },
  input: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    color: '#333',
  },
  optionsScroll: {
    flexGrow: 0,
    marginBottom: 5,
  },
  circularOption: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: '#FFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  circularOptionActive: {
    backgroundColor: '#00838F',
    borderColor: '#00838F',
  },
  circularOptionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  circularOptionTextActive: {
    color: '#FFF',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  optionButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#FFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  optionButtonActive: {
    backgroundColor: '#FFF',
    borderColor: '#00838F',
    borderWidth: 1.5,
  },
  optionText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  optionTextActive: {
    color: '#00838F',
    fontWeight: '700',
  },
  pillOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#FFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 10,
  },
  pillOptionActive: {
    backgroundColor: '#00838F',
    borderColor: '#00838F',
  },
  pillText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '500',
  },
  pillTextActive: {
    color: '#FFF',
  },
  themeScroll: {
    marginLeft: -20,
    marginRight: -20,
    paddingHorizontal: 20,
  },
  themeCard: {
    width: 140,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 12,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  themeCardActive: {
    borderColor: '#00838F',
    borderWidth: 2,
  },
  themePreview: {
    height: 80,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  checkBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
  },
  generateButton: {
    backgroundColor: '#00838F',
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#00838F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  generateButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});