import AsyncStorage from '@react-native-async-storage/async-storage';

// Dersin veri yapısı (Şemasını buraya tanımlıyoruz)
export interface Course {
  id: string;
  title: string;
  description: string;
  date: string;
  notes: string; 
  translations?: { [key: string]: string }; // Örn: { 'İngilizce': 'Hello...', 'Almanca': 'Hallo...' }
}

const STORAGE_KEY = '@courses_data';

export const DatabaseService = {
  
  // Tüm dersleri getir
  getAllCourses: async (): Promise<Course[]> => {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
      return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
      console.error("Veri okuma hatası:", e);
      return [];
    }
  },

  // Yeni ders ekle
  addCourse: async (course: Omit<Course, 'id'>) => {
    try {
      const existingCourses = await DatabaseService.getAllCourses();
      
      // Rastgele bir ID oluştur ve listeye ekle
      const newCourse = { ...course, id: Math.random().toString(36).substr(2, 9) };
      const updatedCourses = [newCourse, ...existingCourses];
      
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedCourses));
      return newCourse;
    } catch (e) {
      console.error("Veri ekleme hatası:", e);
    }
  },

  // Ders sil
  deleteCourse: async (id: string) => {
    try {
      const existingCourses = await DatabaseService.getAllCourses();
      const filteredCourses = existingCourses.filter(c => c.id !== id);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filteredCourses));
    } catch (e) {
      console.error("Veri silme hatası:", e);
    }
  },

  // Ders güncelle (Not eklemek için lazım olacak)
  updateCourse: async (updatedCourse: Course) => {
    try {
      const existingCourses = await DatabaseService.getAllCourses();
      const newCourses = existingCourses.map(c => 
        c.id === updatedCourse.id ? updatedCourse : c
      );
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newCourses));
    } catch (e) {
      console.error("Güncelleme hatası:", e);
    }
  },
  // ID'ye göre tek bir dersi bulup getirir
  getCourseById: async (id: string) => {
    try {
      const courses = await DatabaseService.getAllCourses();
      return courses.find(c => c.id === id) || null;
    } catch (e) {
      console.error("Ders bulma hatası:", e);
      return null;
    }
  },  
};
