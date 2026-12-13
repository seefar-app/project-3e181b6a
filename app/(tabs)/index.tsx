import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useT } from '@/store/useLangStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useStore } from '@/store/useStore';
import Avatar from '@/components/ui/Avatar';
import Card from '@/components/ui/Card';
import EmptyState from '@/components/ui/EmptyState';
import { CardSkeleton } from '@/components/ui/Skeleton';
import FadeIn from '@/components/motion/FadeIn';
import PressableScale from '@/components/motion/PressableScale';
import NextAppointmentCard from '@/components/shared/NextAppointmentCard';
import QuickActionsRow from '@/components/shared/QuickActionsRow';
import ScoreRing from '@/components/shared/ScoreRing';
import CenterRow from '@/components/shared/CenterRow';
import BookingRow from '@/components/shared/BookingRow';
import { WILAYAS } from '@/constants/i18n';
import { formatDZD, todayISO } from '@/utils/format';

export default function Home() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { t, isRTL } = useT();
  const user = useAuthStore((s) => s.user);
  const { centers, bookings, services, favourites, notifications, isLoading, refresh, toggleFavourite, simulateIncoming } = useStore();
  const [query, setQuery] = useState('');
  const [wilaya, setWilaya] = useState<string>('all');
  const [refreshing, setRefreshing] = useState(false);

  const isOwner = user?.role === 'owner';
  const myCenter = centers.find((c) => c.ownerId === user?.id);

  useEffect(() => {
    if (!isOwner || !myCenter) return;
    const timer = setTimeout(() => simulateIncoming(myCenter.id), 12000);
    return () => clearTimeout(timer);
  }, [isOwner, myCenter, simulateIncoming]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  const next = useMemo(() => {
    if (!user || isOwner) return null;
    const today = todayISO();
    return (
      bookings
        .filter((b) => b.customerId === user.id && ['pending', 'confirmed'].includes(b.status) && b.date >= today)
        .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime))[0] ?? null
    );
  }, [bookings, user, isOwner]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return centers.filter((c) => {
      if (!c.isActive) return false;
      if (wilaya !== 'all' && c.wilaya !== wilaya) return false;
      if (!q) return true;
      const hasService = services.some((s) => s.centerId === c.id && s.name.toLowerCase().includes(q));
      return c.name.toLowerCase().includes(q) || hasService;
    });
  }, [centers, services, query, wilaya]);

  const todayBookings = useMemo(
    () => (myCenter ? bookings.filter((b) => b.centerId === myCenter.id && b.date === todayISO() && b.status !== 'cancelled') : []),
    [bookings, myCenter]
  );
  const revenue = todayBookings.filter((b) => b.status !== 'no_show').reduce((a, b) => a + b.totalPriceDZD, 0);
  const noShows = bookings.filter((b) => myCenter && b.centerId === myCenter.id && b.status === 'no_show').length;
  const unread = notifications.filter((n) => n.userId === user?.id && !n.isRead).length;

  const monthVisits = bookings.filter((b) => b.customerId === user?.id && b.status === 'completed').length;

  const cheapest = (centerId: string) => {
    const prices = services.filter((s) => s.centerId === centerId && s.isActive).map((s) => s.priceDZD);
    return prices.length ? Math.min(...prices) : undefined;
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: 32, gap: 22 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <FadeIn style={{ paddingHorizontal: 20 }}>
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 12 }}>
            <Avatar uri={user?.avatarUrl} name={user?.fullName ?? 'U'} size={44} />
            <View>
              <Text style={{ fontSize: 12, color: colors.textFaint, textAlign: isRTL ? 'right' : 'left' }}>{t('goodMorning')}</Text>
              <Text style={{ fontSize: 17, fontWeight: '600', color: colors.text }}>{user?.fullName.split(' ')[0]}</Text>
            </View>
          </View>
          <PressableScale
            onPress={() => router.push('/(tabs)/profile')}
            style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' }}
          >
            <Ionicons name="notifications-outline" size={20} color={colors.primaryDark} />
            {unread > 0 ? <View style={{ position: 'absolute', top: 10, right: 11, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent }} /> : null}
          </PressableScale>
        </View>
      </FadeIn>

      {/* Search pill */}
      <FadeIn delay={60} style={{ paddingHorizontal: 20 }}>
        <View
          style={{
            flexDirection: isRTL ? 'row-reverse' : 'row',
            alignItems: 'center',
            backgroundColor: colors.secondary,
            borderRadius: 28,
            paddingHorizontal: 18,
            minHeight: 52,
            gap: 10,
          }}
        >
          <Ionicons name="search" size={18} color={colors.primaryDark} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t('searchPlaceholder')}
            placeholderTextColor={colors.textFaint}
            style={{ flex: 1, fontSize: 14, color: colors.text, textAlign: isRTL ? 'right' : 'left' }}
          />
          {query ? (
            <PressableScale onPress={() => setQuery('')} hitSlop={10}>
              <Ionicons name="close-circle" size={18} color={colors.textFaint} />
            </PressableScale>
          ) : null}
        </View>
      </FadeIn>

      {/* Primary band: customer next appointment or owner day summary */}
      <FadeIn delay={120} style={{ paddingHorizontal: 20 }}>
        {isOwner ? (
          <Card tinted>
            <Text style={{ fontSize: 12, fontWeight: '600', color: colors.primaryDark }}>{myCenter?.name}</Text>
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', marginTop: 14, justifyContent: 'space-between' }}>
              <View style={{ gap: 2 }}>
                <Text style={{ fontSize: 26, fontWeight: '600', color: colors.text }}>{todayBookings.length}</Text>
                <Text style={{ fontSize: 12, color: colors.textMuted }}>{t('todayAppointments')}</Text>
              </View>
              <View style={{ gap: 2 }}>
                <Text style={{ fontSize: 20, fontWeight: '600', color: colors.primaryDark }}>{formatDZD(revenue)}</Text>
                <Text style={{ fontSize: 12, color: colors.textMuted }}>{t('revenue')}</Text>
              </View>
              <View style={{ gap: 2 }}>
                <Text style={{ fontSize: 26, fontWeight: '600', color: colors.text }}>{noShows}</Text>
                <Text style={{ fontSize: 12, color: colors.textMuted }}>{t('noShows')}</Text>
              </View>
            </View>
          </Card>
        ) : (
          <NextAppointmentCard
            booking={next}
            center={next ? centers.find((c) => c.id === next.centerId) : undefined}
            onPress={() => next && router.push(`/booking/${next.id}`)}
            onBook={() => router.push('/center/center-1')}
          />
        )}
      </FadeIn>

      {/* Quick actions */}
      <FadeIn delay={180} style={{ paddingHorizontal: 20, gap: 12 }}>
        <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>{t('quickActions')}</Text>
        {isOwner ? (
          <QuickActionsRow
            actions={[
              { key: 'sched', icon: 'calendar-outline', label: t('schedule'), onPress: () => router.push('/(tabs)/schedule') },
              { key: 'svc', icon: 'pricetags-outline', label: t('services'), onPress: () => router.push('/services') },
              { key: 'book', icon: 'list-outline', label: t('bookings'), onPress: () => router.push('/(tabs)/bookings') },
              { key: 'walk', icon: 'walk-outline', label: t('walkIn'), onPress: () => router.push('/(tabs)/schedule'), tint: 'peach' },
            ]}
          />
        ) : (
          <QuickActionsRow
            actions={[
              { key: 'hair', icon: 'cut-outline', label: 'Coiffure', onPress: () => setQuery('Brushing') },
              { key: 'nails', icon: 'hand-left-outline', label: 'Ongles', onPress: () => setQuery('Manucure') },
              { key: 'hammam', icon: 'water-outline', label: 'Hammam', onPress: () => setQuery('Hammam'), tint: 'peach' },
              { key: 'bridal', icon: 'heart-outline', label: 'Mariée', onPress: () => setQuery('mariée') },
            ]}
          />
        )}
      </FadeIn>

      {/* Score card with ring */}
      <FadeIn delay={240} style={{ paddingHorizontal: 20 }}>
        <Card>
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 18 }}>
            <ScoreRing value={isOwner ? todayBookings.filter((b) => b.status === 'completed').length : Math.min(monthVisits, 4)} total={isOwner ? Math.max(todayBookings.length, 1) : 4} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>
                {isOwner ? t('todayAppointments') : t('scoreTitle')}
              </Text>
              <Text style={{ fontSize: 13, color: colors.textMuted, textAlign: isRTL ? 'right' : 'left' }}>
                {isOwner
                  ? `${todayBookings.filter((b) => b.status === 'completed').length} / ${todayBookings.length}`
                  : `${Math.min(monthVisits, 4)} / 4 ${t('visits')}`}
              </Text>
            </View>
          </View>
        </Card>
      </FadeIn>

      {/* Wilaya chips */}
      <View style={{ gap: 12 }}>
        <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text, paddingHorizontal: 20, textAlign: isRTL ? 'right' : 'left' }}>{t('nearbyCenters')}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
          {['all', ...WILAYAS].map((w) => {
            const active = wilaya === w;
            return (
              <PressableScale
                key={w}
                onPress={() => setWilaya(w)}
                style={{ paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: active ? colors.primary : colors.secondary }}
              >
                <Text style={{ fontSize: 13, fontWeight: '600', color: active ? '#ffffff' : colors.primaryDark }}>
                  {w === 'all' ? t('allWilayas') : w}
                </Text>
              </PressableScale>
            );
          })}
        </ScrollView>
      </View>

      {/* Centers */}
      <View style={{ paddingHorizontal: 20, gap: 12 }}>
        {isLoading ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : filtered.length === 0 ? (
          <EmptyState icon="search-outline" title={t('empty')} />
        ) : (
          filtered.map((c, i) => (
            <FadeIn key={c.id} delay={Math.min(i * 60, 300)}>
              <CenterRow
                center={c}
                fromPrice={cheapest(c.id)}
                favourite={favourites.some((f) => f.userId === user?.id && f.centerId === c.id)}
                onPress={() => router.push(`/center/${c.id}`)}
                onToggleFavourite={() => user && void toggleFavourite(user.id, c.id)}
              />
            </FadeIn>
          ))
        )}
      </View>

      {isOwner && todayBookings.length > 0 ? (
        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>{t('todayAppointments')}</Text>
          {todayBookings.map((b) => (
            <BookingRow key={b.id} booking={b} services={services} showCustomer center={centers.find((c) => c.id === b.centerId)} onPress={() => router.push(`/booking/${b.id}`)} />
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}