import { useMemo, useState } from 'react';
import { Alert, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useT } from '@/store/useLangStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useStore } from '@/store/useStore';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import EmptyState from '@/components/ui/EmptyState';
import DateStrip from '@/components/shared/DateStrip';
import BookingRow from '@/components/shared/BookingRow';
import CenterRow from '@/components/shared/CenterRow';
import FadeIn from '@/components/motion/FadeIn';
import PressableScale from '@/components/motion/PressableScale';
import { nextDays, todayISO } from '@/utils/format';

export default function Schedule() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { t, isRTL } = useT();
  const user = useAuthStore((s) => s.user);
  const { centers, bookings, services, specialists, availability, favourites, getSlots, closeDate, reopenDate, blockRange, createBooking, toggleFavourite } = useStore();

  const isOwner = user?.role === 'owner';
  const myCenter = centers.find((c) => c.ownerId === user?.id);
  const dates = useMemo(() => nextDays(14), []);
  const [date, setDate] = useState(todayISO());
  const [blockStart, setBlockStart] = useState('12:00');
  const [blockEnd, setBlockEnd] = useState('13:00');
  const [walkName, setWalkName] = useState('');
  const [busy, setBusy] = useState(false);

  const centerSpecs = useMemo(() => specialists.filter((s) => s.centerId === myCenter?.id && s.isActive), [specialists, myCenter]);
  const centerServices = useMemo(() => services.filter((s) => s.centerId === myCenter?.id && s.isActive), [services, myCenter]);

  const closedDates = useMemo(
    () => availability.filter((a) => a.centerId === myCenter?.id && a.status === 'closed').map((a) => a.date),
    [availability, myCenter]
  );
  const isClosed = closedDates.includes(date);

  const freeCount = useMemo(() => {
    const map: Record<string, number> = {};
    if (!myCenter || !centerSpecs[0] || !centerServices[0]) return map;
    for (const d of dates) {
      map[d] = getSlots(myCenter.id, centerSpecs[0].id, d, centerServices[0].durationMinutes).filter((s) => !s.isBooked).length;
    }
    return map;
  }, [dates, myCenter, centerSpecs, centerServices, getSlots, bookings, availability]);

  const dayBookings = useMemo(
    () => bookings.filter((b) => b.centerId === myCenter?.id && b.date === date && b.status !== 'cancelled').sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [bookings, myCenter, date]
  );

  const freeSlots = useMemo(() => {
    if (!myCenter || !centerSpecs[0] || !centerServices[0]) return [];
    return getSlots(myCenter.id, centerSpecs[0].id, date, centerServices[0].durationMinutes).filter((s) => !s.isBooked);
  }, [myCenter, centerSpecs, centerServices, date, getSlots, bookings, availability]);

  const addWalkIn = async (time: string) => {
    if (!myCenter || !centerSpecs[0] || !centerServices[0]) return;
    setBusy(true);
    const res = await createBooking({
      customerId: 'walk-in',
      customerName: walkName.trim() || t('walkIn'),
      centerId: myCenter.id,
      specialistId: centerSpecs[0].id,
      serviceIds: [centerServices[0].id],
      date,
      startTime: time,
      isWalkIn: true,
    });
    setBusy(false);
    if (!res.ok) Alert.alert(t('error'), res.error === 'slot_taken' ? t('slotTaken') : t('error'));
    else setWalkName('');
  };

  /* ---------- Customer view ---------- */
  if (!isOwner) {
    const favs = centers.filter((c) => favourites.some((f) => f.userId === user?.id && f.centerId === c.id));
    const mine = bookings.filter((b) => b.customerId === user?.id && b.date === date && b.status !== 'cancelled');
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: 32, gap: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={{ fontSize: 24, fontWeight: '600', color: colors.text, paddingHorizontal: 20, textAlign: isRTL ? 'right' : 'left' }}>{t('schedule')}</Text>
        <DateStrip dates={dates} selected={date} onSelect={setDate} />
        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          {mine.length === 0 ? (
            <EmptyState icon="calendar-outline" title={t('noUpcoming')} actionLabel={t('bookSlot')} onAction={() => router.push('/center/center-1')} />
          ) : (
            mine.map((b) => (
              <BookingRow key={b.id} booking={b} services={services} center={centers.find((c) => c.id === b.centerId)} onPress={() => router.push(`/booking/${b.id}`)} />
            ))
          )}
        </View>
        <View style={{ paddingHorizontal: 20, gap: 12 }}>
          <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>{t('favourites')}</Text>
          {favs.length === 0 ? (
            <Text style={{ fontSize: 13, color: colors.textFaint }}>{t('empty')}</Text>
          ) : (
            favs.map((c) => (
              <CenterRow key={c.id} center={c} favourite onPress={() => router.push(`/center/${c.id}`)} onToggleFavourite={() => user && void toggleFavourite(user.id, c.id)} />
            ))
          )}
        </View>
      </ScrollView>
    );
  }

  /* ---------- Owner view ---------- */
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: 40, gap: 20 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Text style={{ fontSize: 24, fontWeight: '600', color: colors.text, paddingHorizontal: 20, textAlign: isRTL ? 'right' : 'left' }}>{t('schedule')}</Text>
      <DateStrip dates={dates} selected={date} onSelect={setDate} availability={freeCount} closed={closedDates} />

      <FadeIn style={{ paddingHorizontal: 20, gap: 12 }}>
        <Card tinted>
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>
                {isClosed ? t('reopenDate') : t('closeDate')}
              </Text>
              <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 2, textAlign: isRTL ? 'right' : 'left' }}>
                {isClosed ? 'Fermé aux réservations' : `${freeSlots.length} ${t('pickSlot').toLowerCase()}`}
              </Text>
            </View>
            <Button
              size="sm"
              variant={isClosed ? 'secondary' : 'destructive'}
              title={isClosed ? t('reopenDate') : t('closeDate')}
              onPress={() => {
                if (!myCenter) return;
                if (isClosed) void reopenDate(myCenter.id, date);
                else void closeDate(myCenter.id, date, 'Fermeture exceptionnelle');
              }}
            />
          </View>
        </Card>

        <Card>
          <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text, marginBottom: 12, textAlign: isRTL ? 'right' : 'left' }}>{t('blockRange')}</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Input value={blockStart} onChangeText={setBlockStart} placeholder="12:00" keyboardType="numbers-and-punctuation" />
            </View>
            <View style={{ flex: 1 }}>
              <Input value={blockEnd} onChangeText={setBlockEnd} placeholder="13:00" keyboardType="numbers-and-punctuation" />
            </View>
          </View>
          <Button
            title={t('blockRange')}
            variant="secondary"
            style={{ marginTop: 12 }}
            onPress={() => {
              if (!myCenter) return;
              if (!/^\d{2}:\d{2}$/.test(blockStart) || !/^\d{2}:\d{2}$/.test(blockEnd) || blockStart >= blockEnd) {
                Alert.alert(t('error'), 'HH:MM, début avant fin');
                return;
              }
              void blockRange(myCenter.id, date, blockStart, blockEnd, 'Bloqué par le centre');
            }}
          />
        </Card>
      </FadeIn>

      <View style={{ paddingHorizontal: 20, gap: 12 }}>
        <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>{t('todayAppointments')}</Text>
        {dayBookings.length === 0 ? (
          <EmptyState icon="calendar-clear-outline" title={t('noUpcoming')} />
        ) : (
          dayBookings.map((b) => (
            <BookingRow key={b.id} booking={b} showCustomer services={services} center={myCenter} onPress={() => router.push(`/booking/${b.id}`)} />
          ))
        )}
      </View>

      <View style={{ paddingHorizontal: 20, gap: 12 }}>
        <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>{t('walkIn')}</Text>
        <Input placeholder={t('fullName')} icon="person-outline" value={walkName} onChangeText={setWalkName} rtl={isRTL} />
        {isClosed || freeSlots.length === 0 ? (
          <Text style={{ fontSize: 13, color: colors.textFaint }}>{t('noSlots')}</Text>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {freeSlots.slice(0, 12).map((s) => (
              <PressableScale
                key={s.id}
                disabled={busy}
                onPress={() => void addWalkIn(s.startTime)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20, backgroundColor: colors.accentSoft }}
              >
                <Ionicons name="add" size={14} color="#ea580c" />
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#c2410c' }}>{s.startTime}</Text>
              </PressableScale>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}