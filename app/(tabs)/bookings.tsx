import { useCallback, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useT } from '@/store/useLangStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useStore } from '@/store/useStore';
import BookingRow from '@/components/shared/BookingRow';
import EmptyState from '@/components/ui/EmptyState';
import { CardSkeleton } from '@/components/ui/Skeleton';
import FadeIn from '@/components/motion/FadeIn';
import PressableScale from '@/components/motion/PressableScale';
import { todayISO } from '@/utils/format';

export default function Bookings() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { t, isRTL } = useT();
  const user = useAuthStore((s) => s.user);
  const { bookings, centers, services, isLoading, isOnline, refresh } = useStore();
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [refreshing, setRefreshing] = useState(false);

  const isOwner = user?.role === 'owner';
  const myCenter = centers.find((c) => c.ownerId === user?.id);

  const mine = useMemo(
    () => bookings.filter((b) => (isOwner ? b.centerId === myCenter?.id : b.customerId === user?.id)),
    [bookings, isOwner, myCenter, user]
  );

  const list = useMemo(() => {
    const today = todayISO();
    const isUpcoming = (b: (typeof mine)[number]) => ['pending', 'confirmed', 'in_progress'].includes(b.status) && b.date >= today;
    const rows = mine.filter((b) => (tab === 'upcoming' ? isUpcoming(b) : !isUpcoming(b)));
    return rows.sort((a, b) => (tab === 'upcoming' ? (a.date + a.startTime).localeCompare(b.date + b.startTime) : (b.date + b.startTime).localeCompare(a.date + a.startTime)));
  }, [mine, tab]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top + 10 }}>
      <View style={{ paddingHorizontal: 20, gap: 14, paddingBottom: 12 }}>
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 24, fontWeight: '600', color: colors.text }}>{t('bookings')}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: isOnline ? colors.success : colors.warning }} />
            <Text style={{ fontSize: 11, color: colors.textFaint }}>{isOnline ? t('synced') : t('offline')}</Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', backgroundColor: colors.secondary, borderRadius: 20, padding: 4 }}>
          {(['upcoming', 'past'] as const).map((k) => (
            <PressableScale
              key={k}
              onPress={() => setTab(k)}
              style={{ flex: 1, paddingVertical: 10, borderRadius: 16, alignItems: 'center', backgroundColor: tab === k ? '#ffffff' : 'transparent' }}
            >
              <Text style={{ fontSize: 13, fontWeight: '600', color: tab === k ? colors.primaryDark : colors.textMuted }}>{t(k)}</Text>
            </PressableScale>
          ))}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, gap: 12 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <>
            <CardSkeleton />
            <CardSkeleton />
          </>
        ) : list.length === 0 ? (
          <EmptyState
            icon="calendar-clear-outline"
            title={t('noUpcoming')}
            actionLabel={isOwner ? undefined : t('bookSlot')}
            onAction={isOwner ? undefined : () => router.push('/center/center-1')}
          />
        ) : (
          list.map((b, i) => (
            <FadeIn key={b.id} delay={Math.min(i * 50, 250)}>
              <BookingRow
                booking={b}
                center={centers.find((c) => c.id === b.centerId)}
                services={services}
                showCustomer={isOwner}
                onPress={() => router.push(`/booking/${b.id}`)}
              />
            </FadeIn>
          ))
        )}
      </ScrollView>
    </View>
  );
}