import { useMemo, useState } from 'react';
import { Alert, Linking, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useT } from '@/store/useLangStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useStore } from '@/store/useStore';
import Avatar from '@/components/ui/Avatar';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import DateStrip from '@/components/shared/DateStrip';
import TimeSlotPills from '@/components/shared/TimeSlotPills';
import FadeIn from '@/components/motion/FadeIn';
import PressableScale from '@/components/motion/PressableScale';
import ParallaxHeader, { useScrollY } from '@/components/motion/ParallaxHeader';
import { Animated } from 'react-native';
import { categoryLabels } from '@/constants/i18n';
import { formatDZD, longDate, nextDays, todayISO } from '@/utils/format';

export default function CenterDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { t, lang, isRTL } = useT();
  const user = useAuthStore((s) => s.user);
  const { centers, services, specialists, reviews, availability, favourites, getSlots, createBooking, toggleFavourite, bookings } = useStore();
  const { scrollY, onScroll } = useScrollY();

  const center = centers.find((c) => c.id === id);
  const dates = useMemo(() => nextDays(14), []);
  const [date, setDate] = useState(todayISO());
  const [chosen, setChosen] = useState<string[]>([]);
  const [specId, setSpecId] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const centerServices = useMemo(() => services.filter((s) => s.centerId === id && s.isActive).sort((a, b) => a.sortOrder - b.sortOrder), [services, id]);
  const centerSpecs = useMemo(() => specialists.filter((s) => s.centerId === id && s.isActive), [specialists, id]);
  const centerReviews = useMemo(() => reviews.filter((r) => r.centerId === id), [reviews, id]);

  const selectedServices = centerServices.filter((s) => chosen.includes(s.id));
  const duration = selectedServices.reduce((a, s) => a + s.durationMinutes, 0);
  const total = selectedServices.reduce((a, s) => a + s.priceDZD, 0);

  const eligibleSpecs = useMemo(
    () => centerSpecs.filter((sp) => chosen.every((sid) => sp.serviceIds.includes(sid))),
    [centerSpecs, chosen]
  );
  const activeSpec = eligibleSpecs.find((s) => s.id === specId) ?? eligibleSpecs[0];

  const slots = useMemo(() => {
    if (!center || !activeSpec || duration === 0) return [];
    return getSlots(center.id, activeSpec.id, date, duration);
    // bookings and availability are dependencies so realtime changes refresh slots
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [center, activeSpec, duration, date, getSlots, bookings, availability]);

  const closedDates = availability.filter((a) => a.centerId === id && a.status === 'closed').map((a) => a.date);
  const isFav = favourites.some((f) => f.userId === user?.id && f.centerId === id);

  if (!center) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
        <EmptyState icon="alert-circle-outline" title={t('error')} actionLabel={t('home')} onAction={() => router.replace('/(tabs)')} />
      </View>
    );
  }

  const toggleService = (sid: string) => {
    setTime(null);
    setChosen((c) => (c.includes(sid) ? c.filter((x) => x !== sid) : [...c, sid]));
  };

  const confirm = async () => {
    if (!user || !activeSpec || !time) return;
    setBusy(true);
    const res = await createBooking({
      customerId: user.id,
      customerName: user.fullName,
      centerId: center.id,
      specialistId: activeSpec.id,
      serviceIds: chosen,
      date,
      startTime: time,
    });
    setBusy(false);
    if (res.ok && res.booking) setDone(res.booking.id);
    else {
      Alert.alert(t('error'), res.error === 'slot_taken' ? t('slotTaken') : t('error'));
      setTime(null);
    }
  };

  if (done) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 14 }}>
        <FadeIn style={{ alignItems: 'center', gap: 12 }}>
          <View style={{ width: 110, height: 110, borderRadius: 55, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="checkmark-circle" size={64} color={colors.primary} />
          </View>
          <Text style={{ fontSize: 22, fontWeight: '600', color: colors.text }}>{t('bookedOk')}</Text>
          <Text style={{ fontSize: 14, color: colors.textMuted, textAlign: 'center', textTransform: 'capitalize' }}>
            {center.name} · {longDate(date, lang)} · {time}
          </Text>
          <Text style={{ fontSize: 13, color: colors.textFaint }}>{formatDZD(total)} · {t('payOnSite')}</Text>
        </FadeIn>
        <Button title={t('bookings')} onPress={() => router.replace(`/booking/${done}`)} style={{ alignSelf: 'stretch' }} />
        <Button title={t('home')} variant="ghost" onPress={() => router.replace('/(tabs)')} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        <ParallaxHeader scrollY={scrollY} height={200 + insets.top}>
          <View style={{ flex: 1, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center', paddingTop: insets.top }}>
            <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="flower-outline" size={44} color={colors.primary} />
            </View>
          </View>
        </ParallaxHeader>

        <View style={{ position: 'absolute', top: insets.top + 8, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' }}>
          <PressableScale onPress={() => router.back()} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="chevron-back" size={20} color={colors.text} />
          </PressableScale>
          <PressableScale onPress={() => user && void toggleFavourite(user.id, center.id)} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={isFav ? 'heart' : 'heart-outline'} size={20} color={isFav ? colors.accent : colors.text} />
          </PressableScale>
        </View>

        <View style={{ paddingHorizontal: 20, paddingTop: 20, gap: 22 }}>
          <FadeIn style={{ gap: 6 }}>
            <Text style={{ fontSize: 24, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>{center.name}</Text>
            <Text style={{ fontSize: 13, color: colors.textMuted, textAlign: isRTL ? 'right' : 'left' }}>
              {categoryLabels[lang][center.category]} · {center.wilaya} · {center.openingHours}
            </Text>
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="star" size={14} color={colors.accent} />
              <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>{center.rating.toFixed(1)}</Text>
              <Text style={{ fontSize: 13, color: colors.textFaint }}>({center.reviewCount})</Text>
            </View>
            <Text style={{ fontSize: 14, color: colors.textMuted, marginTop: 6, textAlign: isRTL ? 'right' : 'left' }}>{center.description}</Text>
          </FadeIn>

          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', gap: 10 }}>
            <Button size="sm" variant="secondary" icon="call-outline" title={t('callCenter')} style={{ flex: 1 }} onPress={() => void Linking.openURL(`tel:${center.phone}`).catch(() => {})} />
            <Button size="sm" variant="secondary" icon="logo-whatsapp" title={t('whatsapp')} style={{ flex: 1 }} onPress={() => void Linking.openURL(`https://wa.me/${center.whatsapp.replace('+', '')}`).catch(() => {})} />
            <Button size="sm" variant="secondary" icon="navigate-outline" title={t('directions')} style={{ flex: 1 }} onPress={() => void Linking.openURL(`https://maps.google.com/?q=${encodeURIComponent(center.address)}`).catch(() => {})} />
          </View>

          <View style={{ gap: 12 }}>
            <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>{t('services')}</Text>
            {centerServices.map((s) => {
              const on = chosen.includes(s.id);
              return (
                <Card key={s.id} onPress={() => toggleService(s.id)} tinted={on}>
                  <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 12 }}>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>{s.name}</Text>
                      <Text style={{ fontSize: 12, color: colors.textMuted, textAlign: isRTL ? 'right' : 'left' }} numberOfLines={1}>{s.description}</Text>
                      <Text style={{ fontSize: 12, color: colors.textFaint, textAlign: isRTL ? 'right' : 'left' }}>{s.durationMinutes} min</Text>
                    </View>
                    <Text style={{ fontSize: 14, fontWeight: '600', color: colors.primaryDark }}>{formatDZD(s.priceDZD)}</Text>
                    <Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={on ? colors.primary : colors.textFaint} />
                  </View>
                </Card>
              );
            })}
          </View>

          {chosen.length > 0 ? (
            <FadeIn style={{ gap: 14 }}>
              <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>{t('specialists')}</Text>
              {eligibleSpecs.length === 0 ? (
                <Text style={{ fontSize: 13, color: colors.error }}>{t('noSlots')}</Text>
              ) : (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12 }}>
                  {eligibleSpecs.map((sp) => {
                    const on = activeSpec?.id === sp.id;
                    return (
                      <PressableScale
                        key={sp.id}
                        onPress={() => { setSpecId(sp.id); setTime(null); }}
                        style={{ alignItems: 'center', gap: 6, padding: 10, borderRadius: 20, backgroundColor: on ? colors.secondary : 'transparent', borderWidth: 1.5, borderColor: on ? colors.primary : 'transparent' }}
                      >
                        <Avatar uri={sp.avatarUrl} name={sp.name} size={52} />
                        <Text style={{ fontSize: 12, color: colors.text }}>{sp.name}</Text>
                      </PressableScale>
                    );
                  })}
                </ScrollView>
              )}

              <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>{t('pickDate')}</Text>
              <View style={{ marginHorizontal: -20 }}>
                <DateStrip dates={dates} selected={date} onSelect={(d) => { setDate(d); setTime(null); }} closed={closedDates} />
              </View>

              <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>{t('pickSlot')}</Text>
              {closedDates.includes(date) || slots.filter((s) => !s.isBooked).length === 0 ? (
                <Text style={{ fontSize: 13, color: colors.textFaint }}>{t('noSlots')}</Text>
              ) : (
                <TimeSlotPills slots={slots} selected={time} onSelect={setTime} />
              )}
              <Text style={{ fontSize: 12, color: colors.textFaint }}>{t('free24')}</Text>
            </FadeIn>
          ) : null}

          <View style={{ gap: 12 }}>
            <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>★ {center.rating.toFixed(1)}</Text>
            {centerReviews.length === 0 ? (
              <Text style={{ fontSize: 13, color: colors.textFaint }}>{t('empty')}</Text>
            ) : (
              centerReviews.map((r) => (
                <Card key={r.id}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>{r.customerName} · {'★'.repeat(r.rating)}</Text>
                  <Text style={{ fontSize: 13, color: colors.textMuted, marginTop: 4 }}>{r.comment}</Text>
                </Card>
              ))
            )}
          </View>
        </View>
      </Animated.ScrollView>

      {chosen.length > 0 ? (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border, padding: 16, paddingBottom: insets.bottom + 16, gap: 10 }}>
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between' }}>
            <Text style={{ fontSize: 13, color: colors.textMuted }}>{duration} min · {t('payOnSite')}</Text>
            <Text style={{ fontSize: 16, fontWeight: '600', color: colors.primaryDark }}>{t('total')} {formatDZD(total)}</Text>
          </View>
          <Button title={t('confirmBooking')} onPress={confirm} loading={busy} disabled={!time || !activeSpec} />
        </View>
      ) : null}
    </View>
  );
}