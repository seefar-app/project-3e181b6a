import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useT } from '@/store/useLangStore';
import { useAuthStore } from '@/store/useAuthStore';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import FadeIn from '@/components/motion/FadeIn';
import PressableScale from '@/components/motion/PressableScale';

export default function Login() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { t, isRTL } = useT();
  const { isSubmitting, authError, otpSent, requestOtp, login, loginWithEmail, clearError } = useAuthStore();
  const [mode, setMode] = useState<'phone' | 'email'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    clearError();
  }, [mode, clearError]);

  const submit = async () => {
    if (mode === 'phone') {
      if (!otpSent) {
        await requestOtp(phone);
        return;
      }
      const ok = await login(phone, otp);
      if (ok) router.replace('/(tabs)');
    } else {
      const ok = await loginWithEmail(email, password);
      if (ok) router.replace('/(tabs)');
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24, paddingHorizontal: 24, gap: 22 }}
      >
        <FadeIn style={{ gap: 8 }}>
          <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="flower-outline" size={28} color={colors.primary} />
          </View>
          <Text style={{ fontSize: 26, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>{t('welcome')}</Text>
          <Text style={{ fontSize: 14, color: colors.textMuted, textAlign: isRTL ? 'right' : 'left' }}>{t('login')}</Text>
        </FadeIn>

        <View style={{ flexDirection: 'row', backgroundColor: colors.secondary, borderRadius: 20, padding: 4 }}>
          {(['phone', 'email'] as const).map((m) => (
            <PressableScale
              key={m}
              onPress={() => setMode(m)}
              style={{ flex: 1, paddingVertical: 10, borderRadius: 16, alignItems: 'center', backgroundColor: mode === m ? '#ffffff' : 'transparent' }}
            >
              <Text style={{ fontSize: 13, fontWeight: '600', color: mode === m ? colors.primaryDark : colors.textMuted }}>
                {m === 'phone' ? t('phone') : t('email')}
              </Text>
            </PressableScale>
          ))}
        </View>

        <FadeIn delay={100} style={{ gap: 14 }}>
          {mode === 'phone' ? (
            <>
              <Input label={t('phone')} icon="call-outline" placeholder="+213 5XX XX XX XX" keyboardType="phone-pad" value={phone} onChangeText={setPhone} rtl={isRTL} />
              {otpSent ? (
                <Input label={t('otp')} icon="key-outline" placeholder="123456" keyboardType="number-pad" maxLength={6} value={otp} onChangeText={setOtp} rtl={isRTL} />
              ) : null}
            </>
          ) : (
            <>
              <Input label={t('email')} icon="mail-outline" autoCapitalize="none" keyboardType="email-address" placeholder="yasmine@salon.dz" value={email} onChangeText={setEmail} rtl={isRTL} />
              <Input label={t('password')} icon="lock-closed-outline" secureTextEntry secureToggle value={password} onChangeText={setPassword} rtl={isRTL} />
            </>
          )}

          {authError ? (
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: '#fef2f2', padding: 12, borderRadius: 16 }}>
              <Ionicons name="alert-circle" size={18} color={colors.error} />
              <Text style={{ flex: 1, fontSize: 13, color: colors.error }}>{authError}</Text>
            </View>
          ) : null}

          <Button
            title={mode === 'phone' && !otpSent ? t('sendCode') : t('login')}
            onPress={submit}
            loading={isSubmitting}
          />
        </FadeIn>

        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }}>
          <Text style={{ fontSize: 13, color: colors.textMuted }}>{t('signup')} ?</Text>
          <Text style={{ fontSize: 13, color: colors.primaryDark, fontWeight: '600' }} onPress={() => router.replace('/(auth)/signup')}>
            {t('signup')}
          </Text>
        </View>
        <Text style={{ fontSize: 11, color: colors.textFaint, textAlign: 'center' }}>Demo: 0550 12 34 56 (client) · 0661 23 45 67 (propriétaire) · code 123456</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}