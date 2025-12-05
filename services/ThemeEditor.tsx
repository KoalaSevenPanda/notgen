import React, { useState, useMemo } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  StyleSheet, 
  Alert, 
  Platform,
  Dimensions 
} from 'react-native';

// --- TİP TANIMLARI ---
export type ThemeShape = {
  id?: string;
  name: string;
  bg: string;
  gradient?: { from: string; to: string } | null;
  bgImage?: string | null;
  title: string;
  text: string;
  accent: string;
  fontFamily?: string;
};

// --- PRESET VERİLERİ ---
const PRESETS: { id: string; name: string; theme: ThemeShape }[] = [
  {
    id: 'corporate_blue',
    name: 'Corporate Blue',
    theme: { name: 'Corporate Blue', bg: '#FFFFFF', gradient: null, bgImage: null, title: '#0A3D62', text: '#2C3A47', accent: '#3C6382', fontFamily: 'Montserrat' }
  },
  {
    id: 'emerald_modern',
    name: 'Emerald Modern',
    theme: { name: 'Emerald Modern', bg: '#F0F7F4', gradient: null, bgImage: null, title: '#007F6A', text: '#1C3A3A', accent: '#00A389', fontFamily: 'Poppins' }
  },
  {
    id: 'sunset_gradient',
    name: 'Sunset Gradient',
    theme: { name: 'Sunset Gradient', bg: '#FFF3E0', gradient: { from: '#FB8C00', to: '#D81B60' }, bgImage: null, title: '#37474F', text: '#5D4037', accent: '#FFB74D', fontFamily: 'Montserrat' }
  },
  {
    id: 'cyber_dark',
    name: 'Cyber Dark',
    theme: { name: 'Cyber Dark', bg: '#0A0F24', gradient: { from: '#0A0F24', to: '#1B233A' }, bgImage: null, title: '#00E5FF', text: '#E0E0E0', accent: '#2979FF', fontFamily: 'Roboto Mono' }
  },
  {
    id: 'paper_minimal',
    name: 'Paper Minimal',
    theme: { name: 'Paper Minimal', bg: '#F9F9F4', gradient: null, bgImage: null, title: '#2F4858', text: '#3A3A3A', accent: '#8DA7BE', fontFamily: 'Georgia' }
  },
  {
    id: 'royal_purple',
    name: 'Royal Purple',
    theme: { name: 'Royal Purple', bg: '#F7F2FF', gradient: { from: '#F7F2FF', to: '#EDE7F6' }, bgImage: null, title: '#6A1B9A', text: '#311B92', accent: '#9575CD', fontFamily: 'Playfair Display' }
  },
];

const FONT_OPTIONS = ['System', 'Inter', 'Roboto', 'Montserrat', 'Poppins', 'Playfair Display', 'Roboto Mono', 'Georgia', 'Courier New'];

// Hex formatını düzeltme fonksiyonu
function normalizeHex(val: string) {
  if (!val) return '';
  let v = val.trim();
  if (!v) return '';
  if (v[0] !== '#') v = '#' + v;
  return v;
}

// Ekran genişliğine göre responsive düzen
const isWeb = Platform.OS === 'web';
const screenWidth = Dimensions.get('window').width;

export default function ThemeEditor({ initialTheme, onSave }: { initialTheme?: ThemeShape; onSave?: (theme: any) => void }) {
  const [name, setName] = useState(initialTheme?.name ?? 'Yeni Tema');
  const [bg, setBg] = useState(initialTheme?.bg ?? '#FFFFFF');
  const [gradFrom, setGradFrom] = useState(initialTheme?.gradient?.from ?? '');
  const [gradTo, setGradTo] = useState(initialTheme?.gradient?.to ?? '');
  const [bgImage, setBgImage] = useState(initialTheme?.bgImage ?? '');
  const [title, setTitle] = useState(initialTheme?.title ?? '#003366');
  const [text, setText] = useState(initialTheme?.text ?? '#333333');
  const [accent, setAccent] = useState(initialTheme?.accent ?? '#3498db');
  const [fontFamily, setFontFamily] = useState(initialTheme?.fontFamily ?? 'System');

  const preview = useMemo<ThemeShape>(() => ({
    name,
    bg: normalizeHex(bg) || '#FFFFFF',
    gradient: gradFrom && gradTo ? { from: normalizeHex(gradFrom), to: normalizeHex(gradTo) } : null,
    bgImage: bgImage || null,
    title: normalizeHex(title) || '#003366',
    text: normalizeHex(text) || '#333333',
    accent: normalizeHex(accent) || '#3498DB',
    fontFamily
  }), [name, bg, gradFrom, gradTo, bgImage, title, text, accent, fontFamily]);

  const applyPreset = (t: ThemeShape) => {
    setName(t.name);
    setBg(t.bg);
    setGradFrom(t.gradient?.from ?? '');
    setGradTo(t.gradient?.to ?? '');
    setBgImage(t.bgImage ?? '');
    setTitle(t.title);
    setText(t.text);
    setAccent(t.accent);
    setFontFamily(t.fontFamily ?? 'System');
  };

  const handleSave = () => {
    if (!name.trim()) {
      isWeb ? window.alert('Hata: Tema adı gerekli') : Alert.alert('Hata', 'Tema adı gerekli');
      return;
    }
    const id = name.toLowerCase().replace(/\s+/g, '_');
    const out: ThemeShape = { ...preview, id };
    
    if (onSave) {
      const engineTheme = convertThemeEditorThemeToEngine(out);
      onSave(engineTheme);
    }
    
    const msg = `Kaydedildi: ${out.name} teması başarıyla kaydedildi.`;
    isWeb ? window.alert(msg) : Alert.alert('Başarılı', msg);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.headerTitle}>Tema Galerisi</Text>
      
      {/* Yatay Tema Listesi */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.presetList}>
        {PRESETS.map(p => (
          <TouchableOpacity 
            key={p.id} 
            onPress={() => applyPreset(p.theme)} 
            style={styles.presetButton}
          >
            <View style={[styles.presetPreview, { backgroundColor: p.theme.bg }]}>
              {/* Basit Gradient Simülasyonu (Native uyumlu) */}
              {p.theme.gradient && (
                <View style={[styles.gradientOverlay, { backgroundColor: p.theme.gradient.from, opacity: 0.3 }]} />
              )}
              <View style={styles.presetContent}>
                <View style={[styles.colorBar, { backgroundColor: p.theme.title, width: '75%' }]} />
                <View style={[styles.colorBar, { backgroundColor: p.theme.accent, width: '50%' }]} />
              </View>
            </View>
            <Text style={styles.presetName} numberOfLines={1}>{p.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.headerTitle}>Tema Ayarları</Text>

      <View style={isWeb && screenWidth > 800 ? styles.rowLayout : styles.columnLayout}>
        {/* SOL KOLON: Form */}
        <View style={styles.formColumn}>
          
          <InputGroup label="Tema Adı" value={name} onChange={setName} />
          
          <View style={styles.rowInputs}>
             <InputGroup label="Arka Plan (Hex)" value={bg} onChange={setBg} flex={1} />
             {/* Web'de renk seçici native input çalışır, mobilde text input yeterli */}
             {isWeb && <input type="color" value={normalizeHex(bg)} onChange={e => setBg(e.target.value)} style={{height: 40, marginTop: 24, marginLeft: 8}} />}
          </View>

          <InputGroup label="Arka Plan Görseli (URL)" value={bgImage ?? ''} onChange={setBgImage} placeholder="https://..." />

          <View style={styles.rowInputs}>
            <InputGroup label="Gradient Başlangıç" value={gradFrom} onChange={setGradFrom} placeholder="#From" flex={1} />
            <InputGroup label="Gradient Bitiş" value={gradTo} onChange={setGradTo} placeholder="#To" flex={1} />
          </View>

          <InputGroup label="Başlık Rengi (Primary)" value={title} onChange={setTitle} />
          <InputGroup label="Metin Rengi (Body)" value={text} onChange={setText} />
          <InputGroup label="Vurgu Rengi (Accent)" value={accent} onChange={setAccent} />

          <Text style={styles.label}>Yazı Tipi</Text>
          <View style={styles.fontOptions}>
            {FONT_OPTIONS.map(f => (
              <TouchableOpacity 
                key={f} 
                onPress={() => setFontFamily(f)}
                style={[styles.fontChip, fontFamily === f && styles.fontChipActive]}
              >
                <Text style={[styles.fontChipText, fontFamily === f && styles.fontChipTextActive]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* SAĞ KOLON: Canlı Önizleme */}
        <View style={styles.previewColumn}>
          <Text style={styles.label}>Canlı Önizleme</Text>
          <View style={[styles.livePreviewCard, { backgroundColor: preview.bg }]}>
             {/* Gradient Simülasyonu */}
             {preview.gradient && (
                <View style={[StyleSheet.absoluteFill, { backgroundColor: preview.gradient.from, opacity: 0.15 }]} />
             )}

             <Text style={[styles.previewTitle, { color: preview.title, fontFamily: isWeb ? preview.fontFamily : undefined }]}>
               {preview.name}
             </Text>

             <Text style={[styles.previewText, { color: preview.text, fontFamily: isWeb ? preview.fontFamily : undefined }]}>
               Modern arayüz tasarımı için seçilen renk paleti ve tipografi burada görüntülenir.
             </Text>

             <View style={styles.previewFooter}>
               <View style={[styles.previewButton, { backgroundColor: preview.accent }]}>
                 <Text style={styles.previewButtonText}>Button</Text>
               </View>
               <Text style={[styles.previewLink, { color: preview.accent }]}>Link Örneği</Text>
             </View>
          </View>

          <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
            <Text style={styles.saveButtonText}>Temayı Kaydet</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

// Yardımcı Input Bileşeni
const InputGroup = ({ label, value, onChange, placeholder, flex }: any) => (
  <View style={[styles.inputGroup, flex && { flex }]}>
    <Text style={styles.label}>{label}</Text>
    <TextInput 
      value={value} 
      onChangeText={onChange} 
      style={styles.input} 
      placeholder={placeholder}
      placeholderTextColor="#999"
    />
  </View>
);

export function convertThemeEditorThemeToEngine(theme: ThemeShape) {
  return {
    colors: {
      background: theme.bg,
      primary: theme.title,
      secondary: theme.accent,
      text: theme.text,
      accent: theme.accent
    },
    fonts: {
      heading: theme.fontFamily || "Poppins",
      body: theme.fontFamily || "Inter"
    },
    isDark: false 
  };
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  contentContainer: {
    padding: 20,
    maxWidth: 1024,
    alignSelf: 'center',
    width: '100%',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
    marginTop: 10,
  },
  presetList: {
    marginBottom: 25,
    paddingBottom: 10,
  },
  presetButton: {
    marginRight: 15,
    width: 110,
    alignItems: 'center',
  },
  presetPreview: {
    width: '100%',
    height: 70,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
    marginBottom: 8,
    overflow: 'hidden',
    justifyContent: 'center',
    padding: 8,
    position: 'relative',
  },
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  presetContent: {
    gap: 4,
  },
  colorBar: {
    height: 6,
    borderRadius: 3,
  },
  presetName: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
    textAlign: 'center',
  },
  // Layouts
  rowLayout: {
    flexDirection: 'row',
    gap: 40,
  },
  columnLayout: {
    flexDirection: 'column',
    gap: 20,
  },
  formColumn: {
    flex: 1,
  },
  previewColumn: {
    flex: 1,
  },
  // Inputs
  inputGroup: {
    marginBottom: 15,
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 10,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: '#fff',
    color: '#333',
  },
  // Font Chips
  fontOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  fontChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
  },
  fontChipActive: {
    backgroundColor: '#333',
    borderColor: '#333',
  },
  fontChipText: {
    fontSize: 12,
    color: '#666',
  },
  fontChipTextActive: {
    color: '#fff',
  },
  // Live Preview
  livePreviewCard: {
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#eee',
    minHeight: 320,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    marginBottom: 20,
    position: 'relative',
    overflow: 'hidden',
  },
  previewTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  previewText: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 24,
    opacity: 0.9,
  },
  previewFooter: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  previewButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  previewButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  previewLink: {
    fontWeight: '600',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  saveButton: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#2563EB',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});