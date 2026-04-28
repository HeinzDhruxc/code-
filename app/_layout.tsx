import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="leaf" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="soil" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="climate" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="result" options={{ headerShown: false, animation: 'slide_from_right' }} />
      </Stack>
    </>
  );
}
