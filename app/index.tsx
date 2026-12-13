import { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useLangStore } from '@/store/useLangStore';
import { useAuthStore } from '@/store/useAuthStore';
import Button from '@/components/ui/Button';
import FadeIn from '@/components/motion/FadeIn';
import PressableScale from '@/components/motion/PressableScale';
import type { Lang } from '@/types';

const LANGS: { code: Lang; label: string }[] = [
  { code: 'fr', label: 'Français' },
  { code: 'ar', label: 'العربية' },
  { code: 'en', label: 'English' },
];

export default function Splash() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const lang = useLangStore((s) => s.lang);
  const setLang = useLangStore((s) => s.setLang);
  const t = useLangStore((s) => s.t);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const blob = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(blob, { toValue: 1.06, duration: 2200, useNativeDriver: true }),
        Animated.timing(blob, { toValue: 0.94, duration: 2200, useNativeDriver: true }),
      ])
    ).start();
  }, [blob]);

  useEffect(() => {
    if (isAuthenticated) router.replace('/(tabs)');
  }, [isAuthenticated, router]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24, paddingHorizontal: 24 }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View
          style={{
            width: 220,
            height: 220,
            borderRadius: 110,
            backgroundColor: colors.secondary,
            alignItems: 'center',
            justifyContent: 'center',
            transform: [{ scale: blob }],
          }}
        >
          <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="flower-outline" size={56} color={colors.primary} />
          </View>
        </Animated.View>
        <FadeIn delay={200} style={{ alignItems: 'center', marginTop: 36, gap: 8 }}>
          <Text style={{ fontSize: 30, fontWeight: '600', color: colors.text }}>Jamalik</Text>
          <Text style={{ fontSize: 16, color: colors.textMuted, textAlign: 'center' }}>{t('onboard1')}</Text>
          <Text style={{ fontSize: 14, color: colors.textFaint, textAlign: 'center' }}>{t('onboard2')}</Text>
        </FadeIn>
      </View>

      <FadeIn delay={400} style={{ gap: 18 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}>
          {LANGS.map((l) => (
            <PressableScale
              key={l.code}
              onPress={() => void setLang(l.code)}
              style={{
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 20,
                backgroundColor: lang === l.code ? colors.primary : colors.secondary,
              }}
            >
              <Text style={{ fontSize: 13, fontWeight: '600', color: lang === l.code ? '#ffffff' : colors.primaryDark }}>{l.label}</Text>
            </PressableScale>
          ))}
        </View>
        <Button title={t('continue')} onPress={() => router.push('/(auth)/login')} />
        <Button title={t('signup')} variant="secondary" onPress={() => router.push('/(auth)/signup')} />
      </FadeIn>
    </View>
  );
}