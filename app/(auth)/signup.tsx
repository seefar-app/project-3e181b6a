import { useState } from 'react';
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
import { WILAYAS } from '@/constants/i18n';
import type { Role } from '@/types';

export default function Signup() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { t, isRTL } = useT();
  const { isSubmitting, authError, otpSent, requestOtp, signup } = useAuthStore();
  const [role, setRole] = useState<Role>('customer');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [wilaya, setWilaya] = useState('Alger');

  const submit = async () => {
    if (!otpSent) {
      await requestOtp(phone);
      return;
    }
    const ok = await signup({ fullName, phone, otp, role, wilaya });
    if (ok) router.replace('/(tabs)');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top + 28, paddingBottom: insets.bottom + 24, paddingHorizontal: 24, gap: 20 }}
      >
        <FadeIn style={{ gap: 6 }}>
          <Text style={{ fontSize: 26, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>{t('signup')}</Text>
          <Text style={{ fontSize: 14, color: colors.textMuted, textAlign: isRTL ? 'right' : 'left' }}>{t('onboard1')}</Text>
        </FadeIn>

        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 12 }}>
          {(['customer', 'owner'] as const).map((r) => {
            const active = role === r;
            return (
              <PressableScale
                key={r}
                onPress={() => setRole(r)}
                style={{
                  flex: 1,
                  padding: 16,
                  borderRadius: 24,
                  alignItems: 'center',
                  gap: 8,
                  backgroundColor: active ? colors.secondary : colors.surface,
                  borderWidth: 1.5,
                  borderColor: active ? colors.primary : colors.border,
                }}
              >
                <Ionicons name={r === 'customer' ? 'person-outline' : 'storefront-outline'} size={24} color={active ? colors.primaryDark : colors.textFaint} />
                <Text style={{ fontSize: 13, fontWeight: '600', color: active ? colors.primaryDark : colors.textMuted }}>{t(r)}</Text>
              </PressableScale>
            );
          })}
        </View>

        <View style={{ gap: 14 }}>
          <Input label={t('fullName')} icon="person-outline" value={fullName} onChangeText={setFullName} rtl={isRTL} />
          <Input label={t('phone')} icon="call-outline" placeholder="+213 5XX XX XX XX" keyboardType="phone-pad" value={phone} onChangeText={setPhone} rtl={isRTL} />

          <View style={{ gap: 8 }}>
            <Text style={{ fontSize: 12, color: colors.textFaint }}>Wilaya</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {WILAYAS.map((w) => (
                <PressableScale
                  key={w}
                  onPress={() => setWilaya(w)}
                  style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, backgroundColor: wilaya === w ? colors.primary : colors.secondary }}
                >
                  <Text style={{ fontSize: 13, fontWeight: '600', color: wilaya === w ? '#ffffff' : colors.primaryDark }}>{w}</Text>
                </PressableScale>
              ))}
            </ScrollView>
          </View>

          {otpSent ? (
            <Input label={t('otp')} icon="key-outline" placeholder="123456" keyboardType="number-pad" maxLength={6} value={otp} onChangeText={setOtp} rtl={isRTL} />
          ) : null}

          {authError ? (
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: '#fef2f2', padding: 12, borderRadius: 16 }}>
              <Ionicons name="alert-circle" size={18} color={colors.error} />
              <Text style={{ flex: 1, fontSize: 13, color: colors.error }}>{authError}</Text>
            </View>
          ) : null}

          <Button title={otpSent ? t('signup') : t('sendCode')} onPress={submit} loading={isSubmitting} />
        </View>

        <Text style={{ fontSize: 13, color: colors.primaryDark, fontWeight: '600', textAlign: 'center' }} onPress={() => router.replace('/(auth)/login')}>
          {t('login')}
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}