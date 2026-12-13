import { useEffect } from 'react';
import { Platform, UIManager, View, ActivityIndicator } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '@/store/useAuthStore';
import { useLangStore } from '@/store/useLangStore';
import { useStore } from '@/store/useStore';
import { useTheme } from '@/hooks/useTheme';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const queryClient = new QueryClient();

function Guard() {
  const router = useRouter();
  const segments = useSegments();
  const { colors, isDark } = useTheme();
  const isInitializing = useAuthStore((s) => s.isInitializing);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const initializeAuth = useAuthStore((s) => s.initializeAuth);
  const hydrateLang = useLangStore((s) => s.hydrateLang);
  const loadAll = useStore((s) => s.loadAll);

  useEffect(() => {
    void initializeAuth();
    void hydrateLang();
    void loadAll();
  }, [initializeAuth, hydrateLang, loadAll]);

  useEffect(() => {
    if (isInitializing) return;
    const first = segments[0] as string | undefined;
    const inAuth = first === '(auth)';
    const atRoot = first === undefined;
    if (!isAuthenticated && !inAuth && !atRoot) {
      router.replace('/(auth)/login');
    } else if (isAuthenticated && (inAuth || atRoot)) {
      router.replace('/(tabs)');
    }
  }, [isInitializing, isAuthenticated, segments, router]);

  if (isInitializing) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <Guard />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}