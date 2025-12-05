import { Stack } from 'expo-router';
import { Colors } from '../../constants/Colors';
import 'react-native-gesture-handler';
export default function CourseLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: Colors.light.primary,
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen
        name="add"
        options={{
          title: 'Yeni Ders Ekle',
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="[id]"
        options={{
          title: 'Ders Detayı',
        }}
      />
      <Stack.Screen
        name="edit/[id]"
        options={{
          title: 'Ders Düzenle',
          presentation: 'modal',
        }}
      />
    </Stack>
  );
}
