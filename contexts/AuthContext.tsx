import React, { createContext, useContext } from 'react';

// 1. TypeScript'e "Kullanıcı"nın neye benzediğini tarif ediyoruz
type UserType = {
  id: string;
  email: string;
  user_metadata: { full_name: string };
} | null;

// 2. Context'in içinde hangi fonksiyonların olacağını tarif ediyoruz
type AuthContextType = {
  user: UserType;
  session: any; // Detaylarla uğraşmamak için 'any' dedik
  isLoading: boolean;
  signIn: () => void;
  signOut: () => void;
};

// 3. Context'i bu kurallara göre oluşturuyoruz
const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  isLoading: false,
  signIn: () => {},
  signOut: () => {},
});

export const useAuth = () => useContext(AuthContext);

// 4. 'children' hatasını çözen kısım: Props tipini belirtiyoruz
type AuthProviderProps = {
  children: React.ReactNode;
};

export const AuthProvider = ({ children }: AuthProviderProps) => {
  // Sahte kullanıcı verimiz
  const fakeUser = {
    id: '12345',
    email: 'test@ogrenci.com',
    user_metadata: { full_name: 'Öğrenci' }
  };

  const values = {
    user: fakeUser, // Artık TypeScript buna kızmayacak
    session: { access_token: 'sahte-token' },
    isLoading: false,
    signIn: () => console.log("Giriş taklidi yapıldı"),
    signOut: () => console.log("Çıkış taklidi yapıldı"),
  };

  return (
    <AuthContext.Provider value={values}>
      {children}
    </AuthContext.Provider>
  );
};