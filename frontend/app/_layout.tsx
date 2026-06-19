import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useIconFonts } from '@/src/hooks/use-icon-fonts';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useIconFonts();
  const [forceReady, setForceReady] = useState(Platform.OS === 'web');

  useEffect(() => {
    // safety: on web don't gate; on native give 4s max
    if (Platform.OS !== 'web') {
      const t = setTimeout(() => setForceReady(true), 4000);
      return () => clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    if (loaded || error || forceReady) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [loaded, error, forceReady]);

  if (!loaded && !error && !forceReady) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#FAF8F5' } }} />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
