import { useState } from 'react';
import { Alert, Linking, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useT } from '@/store/useLangStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useStore } from '@/store/useStore';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import EmptyState from '@/components/ui/EmptyState';
import { StatusBadge } from '@/components/ui/Badge';
import StatusTimeline from '@/components/shared/StatusTimeline';
import DateStrip from '@/components/shared/DateStrip';
import TimeSlotPills from '@/components/shared/TimeSlotPills';
import FadeIn from '@/components/motion/FadeIn';
import PressableScale from '@/components/motion/PressableScale';
import { formatDZD, hoursUntil, longDate, nextDays, timeToMinutes, todayISO } from '@/utils/format';

export default function BookingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { t, lang, isRTL } = useT();
  const user = useAuthStore((s) => s.user);
  const { bookings, centers, services, specialists, reviews, availability, getSlots, updateBookingStatus, rescheduleBooking, cancelBooking, addReview } = useStore();

  const [resched, setResched] = useState(false);
  const [newDate, setNewDate] = useState(todayISO());
  const [newTime, setNewTime] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  const booking = bookings.find((b) => b.id === id);
  const center = centers.find((c) => c.id === booking?.centerId);

  if (!booking || !center) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
        <EmptyState icon="alert-circle-outline" title={t('error')} actionLabel={t('bookings')} onAction={() => router.replace('/(tabs)/bookings')} />
      </View>
    );
  }

  const isOwner = user?.role === 'owner' && center.ownerId === user.id;
  const names = services.filter((s) => booking.serviceIds.includes(s.id));
  const spec = specialists.find((s) => s.id === booking.specialistId);
  const duration = timeToMinutes(booking.endTime) - timeToMinutes(booking.startTime);
  const active = ['pending', 'confirmed'].includes(booking.status);
  const alreadyReviewed = reviews.some((r) => r.bookingId === booking.id);
  const withinFree = hoursUntil(booking.date, booking.startTime) >= 24;

  const slots = resched ? getSlots(booking.centerId, booking.specialistId, newDate, duration) : [];
  const closed = availability.filter((a) => a.centerId === booking.centerId && a.status === 'closed').map((a) => a.date);

  const doCancel = () => {
    Alert.alert(t('cancel'), withinFree ? t('free24') : 'Annulation impossible moins de 24 h avant le rendez-vous.', [
      { text: 'Non', style: 'cancel' },
      {
        text: 'Oui',
        style: 'destructive',
        onPress: async () => {
          if (isOwner) {
            await updateBookingStatus(booking.id, 'cancelled', 'Annulé par le centre');
            return;
          }
          const res = await cancelBooking(booking.id, 'Annulé par la cliente');
          if (!res.ok) Alert.alert(t('error'), res.error === 'late' ? t('free24') : t('error'));
        },
      },
    ]);
  };

  const doResched = async () => {
    if (!newTime) return;
    setBusy(true);
    const res = await rescheduleBooking(booking.id, newDate, newTime);
    setBusy(false);
    if (res.ok) {
      setResched(false);
      setNewTime(null);
    } else Alert.alert(t('error'), res.error === 'slot_taken' ? t('slotTaken') : t('error'));
  };

  const doReview = async () => {
    if (!user) return;
    setBusy(true);
    await addReview({ bookingId: booking.id, customerId: user.id, customerName: user.fullName, centerId: center.id, rating, comment });
    setBusy(false);
    setComment('');
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: insets.bottom + 40, paddingHorizontal: 20, gap: 18 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 12 }}>
        <PressableScale onPress={() => router.back()} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={20} color={colors.primaryDark} />
        </PressableScale>
        <Text style={{ fontSize: 20, fontWeight: '600', color: colors.text, flex: 1, textAlign: isRTL ? 'right' : 'left' }}>{t('bookings')}</Text>
        <StatusBadge status={booking.status} />
      </View>

      <FadeIn>
        <Card tinted>
          <Text style={{ fontSize: 12, color: colors.primaryDark, fontWeight: '600' }}>{t('reference')} · {booking.referenceCode}</Text>
          <Text style={{ fontSize: 20, fontWeight: '600', color: colors.text, marginTop: 8, textAlign: isRTL ? 'right' : 'left' }}>
            {isOwner ? booking.customerName : center.name}
          </Text>
          <Text style={{ fontSize: 14, color: colors.textMuted, marginTop: 4, textTransform: 'capitalize', textAlign: isRTL ? 'right' : 'left' }}>
            {longDate(booking.date, lang)} · {booking.startTime} - {booking.endTime}
          </Text>
          {spec ? <Text style={{ fontSize: 13, color: colors.textFaint, marginTop: 2 }}>{t('specialists')}: {spec.name}</Text> : null}
        </Card>
      </FadeIn>

      <Card>
        {names.map((s) => (
          <View key={s.id} style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', paddingVertical: 8 }}>
            <Text style={{ fontSize: 14, color: colors.text }}>{s.name}</Text>
            <Text style={{ fontSize: 14, color: colors.textMuted }}>{formatDZD(s.priceDZD)}</Text>
          </View>
        ))}
        <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 8 }} />
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text }}>{t('total')}</Text>
          <Text style={{ fontSize: 16, fontWeight: '600', color: colors.primaryDark }}>{formatDZD(booking.totalPriceDZD)}</Text>
        </View>
        <Text style={{ fontSize: 12, color: colors.textFaint, marginTop: 6 }}>{t('payOnSite')}</Text>
      </Card>

      <Card>
        <StatusTimeline status={booking.status} />
        {booking.cancelReason ? <Text style={{ fontSize: 12, color: colors.textMuted, marginTop: 10 }}>{booking.cancelReason}</Text> : null}
      </Card>

      {!isOwner ? (
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 10 }}>
          <Button size="sm" variant="secondary" icon="call-outline" title={t('callCenter')} style={{ flex: 1 }} onPress={() => void Linking.openURL(`tel:${center.phone}`).catch(() => {})} />
          <Button size="sm" variant="secondary" icon="logo-whatsapp" title={t('whatsapp')} style={{ flex: 1 }} onPress={() => void Linking.openURL(`https://wa.me/${center.whatsapp.replace('+', '')}`).catch(() => {})} />
          <Button size="sm" variant="secondary" icon="navigate-outline" title={t('directions')} style={{ flex: 1 }} onPress={() => void Linking.openURL(`https://maps.google.com/?q=${encodeURIComponent(center.address)}`).catch(() => {})} />
        </View>
      ) : null}

      {/* Owner actions */}
      {isOwner && active ? (
        <View style={{ gap: 10 }}>
          {booking.status === 'pending' ? <Button title={t('confirm')} icon="checkmark" onPress={() => void updateBookingStatus(booking.id, 'confirmed')} /> : null}
          {booking.status === 'confirmed' ? (
            <>
              <Button title={t('complete')} icon="checkmark-done" onPress={() => void updateBookingStatus(booking.id, 'completed')} />
              <Button title={t('markNoShow')} variant="secondary" icon="eye-off-outline" onPress={() => void updateBookingStatus(booking.id, 'no_show')} />
            </>
          ) : null}
          <Button title={t('reschedule')} variant="outline" icon="swap-horizontal-outline" onPress={() => setResched((r) => !r)} />
          <Button title={t('cancel')} variant="destructive" onPress={doCancel} />
        </View>
      ) : null}

      {/* Customer actions */}
      {!isOwner && active ? (
        <View style={{ gap: 10 }}>
          <Button title={t('reschedule')} variant="outline" icon="swap-horizontal-outline" onPress={() => setResched((r) => !r)} />
          <Button title={t('cancel')} variant="destructive" onPress={doCancel} />
          <Text style={{ fontSize: 12, color: colors.textFaint, textAlign: 'center' }}>{t('free24')}</Text>
        </View>
      ) : null}

      {resched ? (
        <FadeIn style={{ gap: 14 }}>
          <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text }}>{t('pickDate')}</Text>
          <View style={{ marginHorizontal: -20 }}>
            <DateStrip dates={nextDays(14)} selected={newDate} onSelect={(d) => { setNewDate(d); setNewTime(null); }} closed={closed} />
          </View>
          {closed.includes(newDate) || slots.filter((s) => !s.isBooked).length === 0 ? (
            <Text style={{ fontSize: 13, color: colors.textFaint }}>{t('noSlots')}</Text>
          ) : (
            <TimeSlotPills slots={slots} selected={newTime} onSelect={setNewTime} />
          )}
          <Button title={t('save')} onPress={doResched} loading={busy} disabled={!newTime} />
        </FadeIn>
      ) : null}

      {/* Review */}
      {!isOwner && booking.status === 'completed' && !alreadyReviewed ? (
        <Card>
          <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text, marginBottom: 10 }}>{t('leaveReview')}</Text>
          <View style={{ flexDirection: 'row', gap: 6, marginBottom: 12 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <PressableScale key={n} onPress={() => setRating(n)}>
                <Ionicons name={n <= rating ? 'star' : 'star-outline'} size={30} color={colors.accent} />
              </PressableScale>
            ))}
          </View>
          <Input placeholder={t('comment')} value={comment} onChangeText={setComment} multiline rtl={isRTL} />
          <Button title={t('submit')} onPress={doReview} loading={busy} style={{ marginTop: 12 }} />
        </Card>
      ) : null}
      {!isOwner && alreadyReviewed ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
          <Ionicons name="checkmark-circle" size={18} color={colors.success} />
          <Text style={{ fontSize: 13, color: colors.textMuted }}>{t('leaveReview')} ✓</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}