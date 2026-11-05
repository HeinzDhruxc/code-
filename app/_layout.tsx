import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider } from '../context/themecontext';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <StatusBar style="light" />

      <Stack
        initialRouteName="index"
        screenOptions={{ headerShown: false }}
      >
        {/* Onboarding */}
        <Stack.Screen
          name="(onboarding)"
          options={{ headerShown: false }}
        />

        {/* Main application */}
        <Stack.Screen
          name="(tabs)"
          options={{ headerShown: false }}
        />

        {/* Existing analysis screens */}
        <Stack.Screen
          name="leaf"
          options={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        />

        <Stack.Screen
          name="soil"
          options={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        />

        <Stack.Screen
          name="climate"
          options={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        />

        <Stack.Screen
          name="result"
          options={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}