import { Redirect } from 'expo-router';

export default function Index() {
  // Hiçbir şey sorma, direkt ana menüye (tabs) ışınlan
  return <Redirect href="/(tabs)" />;
}