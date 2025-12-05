import { I18n } from 'i18n-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState, useEffect, useContext, createContext } from 'react';
import * as Localization from 'expo-localization';

const translations = {
  tr: {
    // Genel
    notes_title: 'Notlarım',
    tools_title: 'Çeviriler',
    profile_title: 'Profil',
    save_button: 'Kaydet',
    cancel_button: 'İptal',
    error_general: 'Hata',

    //quiz
    btn_quiz: 'Kendini Sına (Quiz)',
    quiz_title: 'Hızlı Quiz',
    quiz_loading: 'Sorular hazırlanıyor...',
    quiz_score: 'Skorun',
    quiz_completed: 'Tebrikler! Quiz bitti.',
    quiz_weak_topics: 'Çalışman Gereken Konular:',
    quiz_perfect: 'Mükemmel! Konuya tamamen hakimsin.',
    btn_retry: 'Tekrar Dene',
    btn_finish: 'Bitir',

    //theme
    theme_title: 'Tema',
    theme_select: 'Tema Seçiniz',
    theme_light: 'Klasik (Açık)',
    theme_dark: 'Karanlık Mod',
    theme_ocean: 'Okyanus',
    theme_forest: 'Orman',
    theme_sunset: 'Gün Batımı',
    theme_changed: 'Tema değiştirildi.',
    translating_status: 'Çevriliyor:',
    
    // Düzenleme Ekranı (YENİ EKLENENLER)
    edit_header: 'Ders Düzenle',
    label_course_name: 'Ders Adı',
    label_description: 'Açıklama',
    label_date: 'Tarih',
    label_notes: 'Notlar',
     note_added: 'Not ekli',
    placeholder_course: 'Örn: Matematik 101',
    placeholder_desc: 'Kısa açıklama...',
    no_courses_title: 'Henüz ders yok',
    no_courses_subtitle: 'Yeni bir ders eklemek için aşağıdaki butona basın',
    no_notes_to_translate: 'Çevrilecek not bulunamadı.',
    no_notes_yet: 'Henüz not eklenmedi',
    no_date: 'Tarih Yok',
    error_loading_courses: 'Dersler yüklenirken bir hata oluştu',
    translation_failed: 'Çeviri yapılamadı.',
    error_occurred: 'Bir sorun oluştu.',
    course_not_found: 'Ders bulunamadı',
    placeholder_notes: 'Notlarınızı buraya yazın...',

    presentation_title: 'Sunum Sihirbazı',
    label_topic: 'Sunum Konusu',
    placeholder_topic: 'Örn: Yapay Zeka Tarihi, Küresel Isınma...',
    label_slide_count: 'Sayfa Sayısı',
    label_language: 'Sunum Dili',
    label_audience: 'Hedef Kitle',
    label_tone: 'Detay Seviyesi',
    label_theme: 'Tasarım Teması',
    btn_create_presentation: 'Sunumu Oluştur',

    // Seçenekler
    aud_students: 'Öğrenciler',
    aud_colleagues: 'İş Arkadaşları',
    aud_investors: 'Yatırımcılar',
    aud_general: 'Genel İzleyici',
    
    tone_brief: 'Özet (Madde imleri)',
    tone_standard: 'Standart',
    tone_detailed: 'Detaylı Anlatım',

    theme_modern: 'Modern',
    theme_minimal: 'Minimal',
    theme_creative: 'Yaratıcı',
    theme_darkp: 'Karanlık',

    // Kayıt Stüdyosu
    studio_title: 'Kayıt Stüdyosu',
    st_ready: 'Ne kaydetmek istersin?',
    st_processing: 'Analiz ediliyor...',
    st_recording: 'Kayıt yapılıyor...',
    start_hint: 'Ses kaydı için bas',
    stop_hint: 'Bitirmek için bas',

    // Çeviri Ekranı
    trans_title: 'Çeviri Stüdyosu',
    trans_subtitle: 'Hedef dili seç, gerisini AI halletsin',
    target_lang_label: 'Hedef Dil',
    trans_methods: 'Çeviri Yöntemi',
    btn_doc: 'Belge / Ses',
    btn_doc_desc: 'PDF, MP3, M4A yükle',
    btn_photo: 'Fotoğraf',
    btn_photo_desc: 'Kamera / Galeri (Çoklu)',
    trans_result: 'Çeviri Sonucu',
    save_course: 'Ders Olarak Kaydet',
    
    // Profil
    settings_title: 'Ayarlar',
    account_section: 'HESAP',
    app_section: 'UYGULAMA',
    app_language: 'Uygulama Dili',
    profile_info: 'Profil Bilgileri',
    notifications: 'Bildirimler',
    help: 'Yardım',
    about: 'Hakkında',
    logout_button: 'Çıkış Yap',
    lang_changed_message: 'Dil değiştirildi.',
    
    // Ders Detay
    course_detail_header: 'Ders Detayı',
    description_label: 'Açıklama',
    lang_original: 'Orijinal',
    edit_button: 'Düzenle',
    delete_confirm_title: 'Dersi Sil',
    delete_confirm_message: 'Bu dersi silmek istediğinizden emin misiniz?',
    
    // Diller
    lang_turkish: 'Türkçe',
    lang_english: 'İngilizce',
    lang_german: 'Almanca',
    lang_french: 'Fransızca',
    lang_spanish: 'İspanyolca',
  },

  en: {
    notes_title: 'My Notes',
    tools_title: 'Translations',
    profile_title: 'Profile',
    save_button: 'Save',
    cancel_button: 'Cancel',
    error_general: 'Error',

    // Edit Screen (NEW)
    edit_header: 'Edit Course',
    label_course_name: 'Course Name',
    label_description: 'Description',
    label_date: 'Date',
    label_notes: 'Notes',
    note_added: 'Note added',
    placeholder_course: 'Ex: Math 101',
    placeholder_desc: 'Short description...',
    no_courses_title: 'No courses yet',
    no_courses_subtitle: 'Press the button below to add a new course',
    no_date: 'No Date',
    error_loading_courses: 'An error occurred while loading courses',
    no_notes_to_translate: 'No notes found to translate.',
    course_not_found: 'Course not found',
    translation_failed: 'Translation failed.',
    error_occurred: 'An error occurred.',
    placeholder_notes: 'Write your notes here...',
    translating_status: 'Translating to:',

    presentation_title: 'Presentation Wizard',
    label_topic: 'Presentation Topic',
    placeholder_topic: 'Ex: History of AI, Global Warming...',
    label_slide_count: 'Slide Count',
    label_language: 'Language',
    label_audience: 'Target Audience',
    label_tone: 'Detail Level',
    label_theme: 'Design Theme',
    btn_create_presentation: 'Generate Presentation',

    aud_students: 'Students',
    aud_colleagues: 'Colleagues',
    aud_investors: 'Investors',
    aud_general: 'General Audience',

    tone_brief: 'Brief (Bullet points)',
    tone_standard: 'Standard',
    tone_detailed: 'Detailed',

    theme_modern: 'Modern',
    theme_minimal: 'Minimal',
    theme_creative: 'Creative',
    theme_darkp: 'Dark',
   

    //quiz
    btn_quiz: 'Quick Quiz',
    quiz_title: 'Quick Quiz',
    quiz_loading: 'Preparing questions...',
    quiz_score: 'Your Score',
    quiz_completed: 'Quiz Completed!',
    quiz_weak_topics: 'Topics to Review:',
    quiz_perfect: 'Perfect! You mastered this topic.',
    no_notes_yet: 'No notes added yet',
    btn_retry: 'Retry',
    btn_finish: 'Finish',

    //theme
    theme_title: 'Theme',
    theme_select: 'Select Theme',
    theme_light: 'Classic (Light)',
    theme_dark: 'Dark Mode',
    theme_ocean: 'Ocean',
    theme_forest: 'Forest',
    theme_sunset: 'Sunset',
    theme_changed: 'Theme changed.',

    studio_title: 'Recording Studio',
    st_ready: 'What do you want to record?',
    st_processing: 'Analyzing...',
    st_recording: 'Recording...',
    start_hint: 'Press to record',
    stop_hint: 'Press to stop',

    trans_title: 'Translation Studio',
    trans_subtitle: 'Select target language',
    target_lang_label: 'Target Language',
    trans_methods: 'Translation Method',
    btn_doc: 'Document / Audio',
    btn_doc_desc: 'Upload PDF, MP3',
    btn_photo: 'Camera / Photo',
    btn_photo_desc: 'Camera / Gallery',
    trans_result: 'Result',
    save_course: 'Save as Course',

    settings_title: 'Settings',
    account_section: 'ACCOUNT',
    app_section: 'APPLICATION',
    app_language: 'App Language',
    profile_info: 'Profile Info',
    notifications: 'Notifications',
    help: 'Help',
    about: 'About',
    logout_button: 'Logout',
    lang_changed_message: 'Language changed.',

    course_detail_header: 'Course Detail',
    description_label: 'Description',
    lang_original: 'Original',
    edit_button: 'Edit',
    delete_confirm_title: 'Delete Course',
    delete_confirm_message: 'Are you sure?',

    lang_turkish: 'Turkish',
    lang_english: 'English',
    lang_german: 'German',
    lang_french: 'French',
    lang_spanish: 'Spanish',
  },

  de: {
    notes_title: 'Meine Notizen',
    note_added: 'Notiz hinzugefügt',
    tools_title: 'Übersetzungen',
    profile_title: 'Profil',
    save_button: 'Speichern',
    cancel_button: 'Abbrechen',
    no_courses_title: 'Noch keine Kurse',
    no_courses_subtitle: 'Drücken Sie den Knopf unten, um einen neuen Kurs hinzuzufügen',
    no_notes_yet: 'Noch keine Notizen hinzugefügt',
    error_general: 'Fehler',

    //quiz
    btn_quiz: 'Schnellquiz',
    quiz_title: 'Schnellquiz',
    quiz_loading: 'Fragen werden vorbereitet...',
    quiz_score: 'Dein Punktestand',
    quiz_completed: 'Quiz beendet!',
    quiz_weak_topics: 'Themen zum Wiederholen:',
    quiz_perfect: 'Perfekt! Du beherrschst das Thema.',
    no_date: 'Kein Datum',
    error_loading_courses: 'Fehler beim Laden der Kurse',
    translation_failed: 'Übersetzung fehlgeschlagen.',
    error_occurred: 'Ein Fehler ist aufgetreten.',
    course_not_found: 'Kurs nicht gefunden',
    btn_retry: 'Wiederholen',
    translating_status: 'Übersetzen in:',
    btn_finish: 'Beenden',

    //theme
    theme_title: 'Thema',
    theme_select: 'Thema wählen',
    theme_light: 'Klassisch (Hell)',
    theme_dark: 'Dunkelmodus',
    theme_ocean: 'Ozean',
    theme_forest: 'Wald',
    theme_sunset: 'Sonnenuntergang',
    theme_changed: 'Thema geändert.',

    // Bearbeiten Screen (NEW)
    edit_header: 'Kurs bearbeiten',
    label_course_name: 'Kursname',
    label_description: 'Beschreibung',
    label_date: 'Datum',
    label_notes: 'Notizen',
    placeholder_course: 'z.B. Mathe 101',
    no_notes_to_translate: 'Keine Notizen zum Übersetzen gefunden.',
    placeholder_desc: 'Kurze Beschreibung...',
    placeholder_notes: 'Schreiben Sie hier Ihre Notizen...',

    studio_title: 'Aufnahmestudio',
    st_ready: 'Was möchten Sie aufnehmen?',
    st_processing: 'Wird analysiert...',
    st_recording: 'Aufnahme läuft...',
    start_hint: 'Drücken zum Aufnehmen',
    stop_hint: 'Drücken zum Beenden',

    trans_title: 'Übersetzungsstudio',
    trans_subtitle: 'Wähle Zielsprache',
    target_lang_label: 'Zielsprache',
    trans_methods: 'Methode',
    btn_doc: 'Dokument / Audio',
    btn_doc_desc: 'PDF, MP3 hochladen',
    btn_photo: 'Kamera / Foto',
    btn_photo_desc: 'Kamera / Galerie',
    trans_result: 'Ergebnis',
    save_course: 'Als Kurs speichern',

    settings_title: 'Einstellungen',
    account_section: 'KONTO',
    app_section: 'ANWENDUNG',
    app_language: 'App-Sprache',
    profile_info: 'Profilinfo',
    notifications: 'Benachrichtigungen',
    help: 'Hilfe',
    about: 'Über',
    logout_button: 'Abmelden',
    lang_changed_message: 'Sprache geändert.',

    course_detail_header: 'Kurs-Details',
    description_label: 'Beschreibung',
    lang_original: 'Original',
    edit_button: 'Bearbeiten',
    delete_confirm_title: 'Löschen',
    delete_confirm_message: 'Sicher?',

    lang_turkish: 'Türkisch',
    lang_english: 'Englisch',
    lang_german: 'Deutsch',
    lang_french: 'Französisch',
    lang_spanish: 'Spanisch',
  },
  
  fr: {
    notes_title: 'Mes Notes',
    tools_title: 'Traductions',
    profile_title: 'Profil',
    save_button: 'Enregistrer',
    cancel_button: 'Annuler',
    error_general: 'Erreur',

    edit_header: 'Modifier le cours',
    label_course_name: 'Nom du cours',
    label_description: 'Description',
    label_date: 'Date',
    label_notes: 'Notes',
    note_added: 'Note ajoutée',
    placeholder_course: 'Ex: Math 101',
    placeholder_desc: 'Brève description...',
    no_courses_title: 'Pas encore de cours',
    no_courses_subtitle: 'Appuyez sur le bouton ci-dessous pour ajouter un nouveau cours',
    course_not_found: 'Cours non trouvé',
    no_date: 'Pas de date',
    translation_failed: 'La traduction a échoué.',
    error_occurred: 'Une erreur est survenue.',
    error_loading_courses: 'Une erreur est survenue lors du chargement des cours',
    placeholder_notes: 'Écrivez vos notes ici...',

    studio_title: 'Studio d\'Enregistrement',
    st_ready: 'Que voulez-vous enregistrer ?',
    st_processing: 'Analyse en cours...',
    st_recording: 'Enregistrement...',
    start_hint: 'Appuyez pour enregistrer',
    no_notes_to_translate: 'Aucune note à traduire trouvée.',
    no_notes_yet: 'Aucune note ajoutée',
    stop_hint: 'Appuyez pour arrêter',
    
    trans_title: 'Studio de Traduction',
    trans_subtitle: 'Choisissez la langue cible',
    target_lang_label: 'Langue Cible',
    trans_methods: 'Méthode',
    btn_doc: 'Document / Audio',
    btn_doc_desc: 'Télécharger PDF, MP3',
    btn_photo: 'Caméra / Photo',
    btn_photo_desc: 'Caméra / Galerie',
    trans_result: 'Résultat',
    save_course: 'Enregistrer comme cours',

    settings_title: 'Paramètres',
    account_section: 'COMPTE',
    app_section: 'APPLICATION',
    app_language: "Langue de l'application",
    profile_info: 'Infos Profil',
    notifications: 'Notifications',
    help: 'Aide',
    translating_status: 'Traduction vers:',
    about: 'À propos',
    logout_button: 'Se déconnecter',
    lang_changed_message: 'Langue changée.',

    course_detail_header: 'Détails du cours',
    description_label: 'Description',
    lang_original: 'Original',
    edit_button: 'Modifier',
    delete_confirm_title: 'Supprimer',
    delete_confirm_message: 'Êtes-vous sûr ?',

    lang_turkish: 'Turc',
    lang_english: 'Anglais',
    lang_german: 'Allemand',
    lang_french: 'Français',
    lang_spanish: 'Espagnol',
  },
};

const i18n = new I18n(translations);
i18n.enableFallback = true;
i18n.defaultLocale = 'tr';

// Context
const LanguageContext = createContext({
  locale: 'tr',
  setLanguage: async (lang: string) => {},
  t: (key: string) => key,
});

// Provider
export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [locale, setLocaleState] = useState('tr');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const loadLanguage = async () => {
      try {
        const stored = await AsyncStorage.getItem('user-language');
        let target = 'tr';
        if (stored) {
          target = stored;
        } else {
          const sysLang = Localization.getLocales()[0].languageCode;
          target = sysLang ? sysLang.substring(0, 2) : 'tr';
        }
        if (!['tr', 'en', 'de', 'fr'].includes(target)) target = 'tr';
        
        i18n.locale = target;
        setLocaleState(target);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoaded(true);
      }
    };
    loadLanguage();
  }, []);

  const setLanguage = async (lang: string) => {
    i18n.locale = lang;
    setLocaleState(lang);
    await AsyncStorage.setItem('user-language', lang);
  };

  const t = (key: string) => i18n.t(key, { defaultValue: key });

  if (!isLoaded) return null;

  return (
    <LanguageContext.Provider value={{ locale, setLanguage, t }}>
      <React.Fragment key={locale}>
        {children}
      </React.Fragment>
    </LanguageContext.Provider>
  );
};

// Hook
export const useLanguage = () => useContext(LanguageContext);