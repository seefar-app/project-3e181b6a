import { useMemo, useState } from 'react';
import { Alert, Linking, ScrollView, Switch, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useLangStore, useT } from '@/store/useLangStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useStore } from '@/store/useStore';
import Avatar from '@/components/ui/Avatar';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import FadeIn from '@/components/motion/FadeIn';
import PressableScale from '@/components/motion/PressableScale';
import type { Lang } from '@/types';

const LANGS: { code: Lang; label: string }[] = [
  { code: 'fr', label: 'Français' },
  { code: 'ar', label: 'العربية' },
  { code: 'en', label: 'English' },
];

function Row({ icon, label, onPress, right }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress?: () => void; right?: React.ReactNode }) {
  const { colors } = useTheme();
  const { isRTL } = useT();
  return (
    <PressableScale onPress={onPress} disabled={!onPress} style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 14, paddingVertical: 12 }}>
      <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={18} color={colors.primaryDark} />
      </View>
      <Text style={{ flex: 1, fontSize: 14, color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>{label}</Text>
      {right ?? (onPress ? <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={18} color={colors.textFaint} /> : null)}
    </PressableScale>
  );
}

export default function Profile() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { t, lang, isRTL } = useT();
  const setLang = useLangStore((s) => s.setLang);
  const { user, logout } = useAuthStore();
  const { notifications, markNotificationsRead, isOnline, lastSync, centers } = useStore();
  const [push, setPush] = useState(true);
  const [sms, setSms] = useState(true);
  const [showNotes, setShowNotes] = useState(false);

  const isOwner = user?.role === 'owner';
  const myCenter = centers.find((c) => c.ownerId === user?.id);
  const mine = useMemo(() => notifications.filter((n) => n.userId === user?.id), [notifications, user]);
  const unread = mine.filter((n) => !n.isRead).length;

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  const confirmDelete = () => {
    Alert.alert(t('settings'), 'Supprimer définitivement votre compte ?', [
      { text: t('cancel'), style: 'cancel' },
      { text: 'OK', style: 'destructive', onPress: () => void handleLogout() },
    ]);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: 40, paddingHorizontal: 20, gap: 18 }}
      showsVerticalScrollIndicator={false}
    >
      <FadeIn style={{ alignItems: 'center', gap: 10, paddingVertical: 8 }}>
        <Avatar uri={user?.avatarUrl} name={user?.fullName ?? 'U'} size={84} />
        <Text style={{ fontSize: 20, fontWeight: '600', color: colors.text }}>{user?.fullName}</Text>
        <Text style={{ fontSize: 13, color: colors.textMuted }}>
          {user?.phone} · {isOwner ? t('owner') : t('customer')}
        </Text>
        {isOwner && myCenter ? <Text style={{ fontSize: 12, color: colors.primaryDark }}>{myCenter.name}</Text> : null}
      </FadeIn>

      <Card>
        <Row icon="notifications-outline" label={t('notifications')} onPress={() => { setShowNotes((v) => !v); if (!showNotes && user) void markNotificationsRead(user.id); }}
          right={unread > 0 ? <View style={{ minWidth: 22, height: 22, borderRadius: 11, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}><Text style={{ fontSize: 11, fontWeight: '700', color: '#7c2d12' }}>{unread}</Text></View> : undefined}
        />
        {showNotes ? (
          <View style={{ gap: 10, paddingBottom: 8 }}>
            {mine.length === 0 ? <Text style={{ fontSize: 13, color: colors.textFaint }}>{t('empty')}</Text> : mine.map((n) => (
              <View key={n.id} style={{ backgroundColor: colors.secondary, borderRadius: 16, padding: 12, gap: 2 }}>
                <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>{n.title}</Text>
                <Text style={{ fontSize: 12, color: colors.textMuted }}>{n.body}</Text>
              </View>
            ))}
          </View>
        ) : null}
        <Row icon="heart-outline" label={t('favourites')} onPress={() => router.push('/(tabs)/schedule')} />
        {isOwner ? <Row icon="pricetags-outline" label={t('services')} onPress={() => router.push('/services')} /> : null}
      </Card>

      <Card>
        <Text style={{ fontSize: 12, color: colors.textFaint, marginBottom: 8, textAlign: isRTL ? 'right' : 'left' }}>{t('language')}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {LANGS.map((l) => (
            <PressableScale
              key={l.code}
              onPress={() => void setLang(l.code)}
              style={{ flex: 1, paddingVertical: 10, borderRadius: 18, alignItems: 'center', backgroundColor: lang === l.code ? colors.primary : colors.secondary }}
            >
              <Text style={{ fontSize: 13, fontWeight: '600', color: lang === l.code ? '#ffffff' : colors.primaryDark }}>{l.label}</Text>
            </PressableScale>
          ))}
        </View>
      </Card>

      <Card>
        <Row icon="phone-portrait-outline" label="Push" right={<Switch value={push} onValueChange={setPush} trackColor={{ true: colors.primary, false: colors.border }} />} />
        <Row icon="chatbubble-outline" label="SMS" right={<Switch value={sms} onValueChange={setSms} trackColor={{ true: colors.primary, false: colors.border }} />} />
        <Row icon="cloud-done-outline" label={isOnline ? t('synced') : t('offline')} right={<Text style={{ fontSize: 11, color: colors.textFaint }}>{new Date(lastSync).toLocaleTimeString().slice(0, 5)}</Text>} />
      </Card>

      <Card>
        <Row icon="help-circle-outline" label={t('help')} onPress={() => void Linking.openURL('https://wa.me/213661234567').catch(() => {})} />
        <Row icon="shield-checkmark-outline" label={t('settings')} onPress={() => Alert.alert(t('settings'), 'Confidentialité et données personnelles.')} />
        <Row icon="trash-outline" label="Supprimer le compte" onPress={confirmDelete} />
      </Card>

      <Button title={t('logout')} variant="destructive" icon="log-out-outline" onPress={handleLogout} />
    </ScrollView>
  );
}