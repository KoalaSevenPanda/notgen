// RENK PALETLERİ
export const THEMES: any = {
  light: {
    id: 'light',
    primary: '#00838F', // Turkuaz
    background: '#F5F7FA',
    cardBackground: '#FFFFFF',
    text: '#333333',
    textSecondary: '#666666',
    border: '#E0E0E0',
    error: '#D32F2F',
    success: '#388E3C',
    tabIconDefault: '#B0BEC5',
    tabIconSelected: '#00838F',
  },
  dark: {
    id: 'dark',
    primary: '#4DD0E1', 
    background: '#121212',
    cardBackground: '#1E1E1E',
    text: '#FFFFFF',
    textSecondary: '#B0BEC5',
    border: '#333333',
    error: '#EF5350',
    success: '#66BB6A',
    tabIconDefault: '#555555',
    tabIconSelected: '#4DD0E1',
  },
  ocean: {
    id: 'ocean',
    primary: '#1976D2', // Mavi
    background: '#E3F2FD',
    cardBackground: '#FFFFFF',
    text: '#0D47A1',
    textSecondary: '#546E7A',
    border: '#BBDEFB',
    error: '#D32F2F',
    success: '#388E3C',
    tabIconDefault: '#90CAF9',
    tabIconSelected: '#1976D2',
  },
  forest: {
    id: 'forest',
    primary: '#2E7D32', // Yeşil
    background: '#E8F5E9',
    cardBackground: '#FFFFFF',
    text: '#1B5E20',
    textSecondary: '#43A047',
    border: '#C8E6C9',
    error: '#D32F2F',
    success: '#388E3C',
    tabIconDefault: '#A5D6A7',
    tabIconSelected: '#2E7D32',
  },
  sunset: {
    id: 'sunset',
    primary: '#FF6F00', // Turuncu
    background: '#FFF3E0',
    cardBackground: '#FFFFFF',
    text: '#E65100',
    textSecondary: '#EF6C00',
    border: '#FFE0B2',
    error: '#D32F2F',
    success: '#388E3C',
    tabIconDefault: '#FFCC80',
    tabIconSelected: '#FF6F00',
  },
};

// Eski kodların çalışması için Geri Uyumluluk
export const Colors = {
  light: THEMES.light,
  dark: THEMES.dark,
};