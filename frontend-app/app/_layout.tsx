import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { SettingsProvider, useSettings } from '@/context/SettingsContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

// NaraLibrary Custom Theme
const NaraLibraryDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#F59E0B',
    background: '#1A1814',
    card: '#2D2A24',
    text: '#FFFBEB',
    border: '#4A4640',
    notification: '#F59E0B',
  },
};

const NaraLibraryLightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#D97706',
    background: '#FFFBEB',
    card: '#FFF',
    text: '#1A1814',
    border: '#E5E0D5',
    notification: '#F59E0B',
  },
};

function LayoutContent() {
  const { theme } = useSettings();
  const isDark = theme === 'dark';
  const bgColor = isDark ? '#1A1814' : '#FFFBEB';
  const headerColor = isDark ? '#F59E0B' : '#D97706';

  return (
    <ThemeProvider value={isDark ? NaraLibraryDarkTheme : NaraLibraryLightTheme}>
      <Stack>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        <Stack.Screen
          name="edit-profile"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="menu-form"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="notifications"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="about"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="dashboard"
          options={{
            headerShown: false,
          }}
        />
      </Stack>
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <CartProvider>
        <SettingsProvider>
          <LayoutContent />
        </SettingsProvider>
      </CartProvider>
    </AuthProvider>
  );
}
