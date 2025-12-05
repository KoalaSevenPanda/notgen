import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert, 
  Platform // Web kontrolü için eklendi
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { AIService } from '../services/AIService';
import { useLanguage } from '../localization/i18n';
import { useTheme } from '../contexts/ThemeContext';

// Web için ses ayarları boş olabilir ama tanımlı olmalı
const SpeechOptions: any = {
  android: {
    extension: '.m4a',
    outputFormat: Audio.AndroidOutputFormat.MPEG_4,
    audioEncoder: Audio.AndroidAudioEncoder.AAC,
    sampleRate: 16000,
    numberOfChannels: 1,
    bitRate: 32000,
  },
  ios: {
    extension: '.m4a',
    audioQuality: Audio.IOSAudioQuality.MEDIUM,
    sampleRate: 16000,
    numberOfChannels: 1,
    bitRate: 32000,
    linearPCMBitDepth: 16,
    linearPCMIsBigEndian: false,
    linearPCMIsFloat: false,
  },
  web: {
    mimeType: 'audio/webm',
    bitsPerSecond: 128000,
  },
};

const StudioScreen = () => {
  const router = useRouter();
  const { t } = useLanguage();
  const { colors } = useTheme();

  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState(t('st_ready') || 'Hazır');

  // SES KAYIT
  const toggleRecord = async () => {
    // Web'de ses kaydı bazen sorunlu olabilir, kullanıcıyı uyarabiliriz veya deneyebiliriz.
    // Şimdilik denemesine izin veriyoruz ama hata yakalıyoruz.
    
    if (recording) {
      setProcessing(true);
      setStatus(t('st_processing') || 'Analiz ediliyor...');
      try {
        await recording.stopAndUnloadAsync();
        const uri = recording.getURI();
        if (uri) {
          const note = await AIService.analyzeMultipleFiles(
            [{ uri, mimeType: 'audio/mp4', name: 'recording.m4a' }],
            'note'
          );

          if (note) goToSave(note);
          else throw new Error("Analiz boş");
        }
      } catch (e: any) {
        console.error(e);
        Alert.alert(t('error_general'), Platform.OS === 'web' ? 'Web tarayıcısında ses işleme hatası.' : e.message);
        setProcessing(false);
        setStatus(t('st_ready') || 'Hazır');
      }
      setRecording(null);
    } else {
      try {
        const permission = await Audio.requestPermissionsAsync();
        if (!permission.granted) return Alert.alert("İzin", "Mikrofon izni gerekli");

        await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
        
        // Web ve Mobil ayrımı
        const { recording: newRecording } = await Audio.Recording.createAsync(
          Platform.OS === 'web' ? SpeechOptions.web : SpeechOptions
        );

        setRecording(newRecording);
        setStatus(t('st_recording') || 'Kayıt yapılıyor...');
      } catch (e: any) {
        console.error(e);
        Alert.alert(t('error_general'), "Kayıt başlatılamadı. Web tarayıcısında mikrofon desteklenmiyor olabilir.");
      }
    }
  };

  // KAMERA
  const openCamera = async () => {
    // Web'de kamera izni farklı çalışır, ImagePicker bunu genelde halleder
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return Alert.alert("İzin", "Kamera izni gerekli");

    let keepTaking = true;
    const newPhotos: any[] = [];

    // Web'de "while loop" ile fotoğraf çekmek kullanıcı deneyimini bozabilir (pop-up engelleyici).
    // Web ise sadece 1 tane çektirip bitirelim.
    const isWeb = Platform.OS === 'web';

    while (keepTaking) {
      try {
        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            quality: 0.2,
        });

        if (!result.canceled && result.assets[0].uri) {
            newPhotos.push({
            uri: result.assets[0].uri,
            mimeType: 'image/jpeg',
            name: `Fotoğraf ${newPhotos.length + 1}`
            });

            if (isWeb) {
                // Web'de döngüye girme
                keepTaking = false;
            } else {
                await new Promise<void>((resolve) => {
                Alert.alert(
                    "Fotoğraf Eklendi",
                    "Başka çekmek ister misin?",
                    [
                    { text: t('cancel_button'), onPress: () => { keepTaking = false; resolve(); } },
                    { text: "Evet", onPress: () => resolve() }
                    ]
                );
                });
            }
        } else {
            keepTaking = false;
        }
      } catch (err) {
        keepTaking = false;
      }
    }

    if (newPhotos.length > 0) processFiles(newPhotos);
  };

  // GALERİ
  const openGallery = async () => {
    try {
        const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        selectionLimit: 5,
        quality: 0.2,
        });

        if (!result.canceled && result.assets.length > 0) {
        const files = result.assets.map((asset, index) => ({
            uri: asset.uri,
            mimeType: 'image/jpeg',
            name: asset.fileName || `Görsel ${index + 1}`
        }));
        processFiles(files);
        }
    } catch (err) {
        console.log("Gallery Error:", err);
    }
  };

  // DOSYA
  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/pdf',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/vnd.openxmlformats-officedocument.presentationml.presentation',
          'audio/*'
        ],
        multiple: false
      });

      if (!result.canceled && result.assets[0].uri) {
        const file = result.assets[0];

        let mimeType = file.mimeType || 'application/pdf';
        if (file.name.endsWith('.docx')) mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        if (file.name.endsWith('.pptx')) mimeType = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
        if (mimeType?.startsWith('audio')) mimeType = 'audio/mp4';

        processFiles([{
          uri: file.uri,
          mimeType: mimeType || 'application/octet-stream',
          name: file.name
        }]);
      }
    } catch (e) {
      Alert.alert(t('error_general'), "Dosya seçilemedi");
    }
  };

  const processFiles = async (files: { uri: string, mimeType: string, name: string }[]) => {
    setProcessing(true);
    setStatus(t('st_processing') || 'Analiz ediliyor...');
    try {
      const note = await AIService.analyzeMultipleFiles(files, 'note');
      if (note) goToSave(note);
      else throw new Error("Analiz boş");
    } catch {
      Alert.alert(t('error_general'), "Analiz yapılamadı");
      setProcessing(false);
      setStatus(t('st_ready') || 'Hazır');
    }
  };

  const goToSave = (note: string) => {
    setProcessing(false);
    // Router push parametreleri web'de URL query params olarak geçer, çok uzun textlerde sorun olabilir.
    // Ancak şimdilik bu yapı çalışır.
    router.push({ pathname: '/course/add', params: { initialNotes: note } });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="close" size={30} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>{t('studio_title') || 'Kayıt Stüdyosu'}</Text>
      </View>

      <View style={styles.content}>
        <Text style={[styles.statusText, { color: colors.textSecondary }]}>
          {status}
        </Text>

        <TouchableOpacity
          style={[
            styles.micButton,
            { backgroundColor: colors.primary, shadowColor: colors.primary },
            recording && styles.micActive
          ]}
          onPress={toggleRecord}
          disabled={processing}
        >
          {processing
            ? <ActivityIndicator size="large" color={colors.cardBackground} />
            : <Ionicons name={recording ? "stop" : "mic"} size={60} color={colors.cardBackground} />}
        </TouchableOpacity>

        <Text style={[styles.hint, { color: colors.textSecondary }]}>
          {recording ? (t('stop_hint') || "Bitirmek için bas") : (t('start_hint') || "Ses kaydı için bas")}
        </Text>

        {!recording && !processing && (
          <View style={styles.optionsGrid}>

            <TouchableOpacity style={styles.optionBtn} onPress={openCamera}>
              <View style={[styles.iconBg, { backgroundColor: colors.cardBackground }]}>
                <Ionicons name="camera" size={28} color={colors.primary} />
              </View>
              <Text style={[styles.optionText, { color: colors.text }]}>{t('btn_photo') || 'Kamera'}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.optionBtn} onPress={openGallery}>
              <View style={[styles.iconBg, { backgroundColor: colors.cardBackground }]}>
                <Ionicons name="images" size={28} color={colors.primary} />
              </View>
              <Text style={[styles.optionText, { color: colors.text }]}>{t('btn_photo_desc') || 'Galeri'}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.optionBtn} onPress={pickDocument}>
              <View style={[styles.iconBg, { backgroundColor: colors.cardBackground }]}>
                <Ionicons name="document-text" size={28} color={colors.primary} />
              </View>
              <Text style={[styles.optionText, { color: colors.text }]}>{t('btn_doc') || 'Dosya'}</Text>
            </TouchableOpacity>

          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 20, paddingTop: 50, flexDirection: 'row', alignItems: 'center' },
  backBtn: { padding: 5 },
  title: { fontSize: 20, fontWeight: 'bold', marginLeft: 20 },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 50 },
  statusText: { fontSize: 18, marginBottom: 40, textAlign: 'center', paddingHorizontal: 20 },
  micButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 10,
    marginBottom: 20
  },
  micActive: { backgroundColor: '#FF4444', transform: [{ scale: 1.1 }] },
  hint: { marginBottom: 60 },
  optionsGrid: { flexDirection: 'row', gap: 30 },
  optionBtn: { alignItems: 'center' },
  iconBg: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8
  },
  optionText: { fontWeight: '600' },
});

export default StudioScreen;