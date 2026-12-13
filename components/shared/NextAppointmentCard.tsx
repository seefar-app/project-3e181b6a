import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Booking, Center } from '@/types';
import { useTheme } from '@/hooks/useTheme';
import { useT } from '@/store/useLangStore';
import Card from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';
import { formatDZD, longDate } from '@/utils/format';

interface Props {
  booking: Booking | null;
  center?: Center;
  onPress: () => void;
  onBook: () => void;
}

export default function NextAppointmentCard({ booking, center, onPress, onBook }: Props) {
  const { colors } = useTheme();
  const { t, lang, isRTL } = useT();

  if (!booking || !center) {
    return (
      <Card tinted onPress={onBook}>
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="calendar-outline" size={24} color={colors.primaryDark} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>{t('noUpcoming')}</Text>
            <Text style={{ fontSize: 13, color: colors.textMuted, marginTop: 2, textAlign: isRTL ? 'right' : 'left' }}>{t('bookSlot')}</Text>
          </View>
          <Ionicons name={isRTL ? 'chevron-back' : 'chevron-forward'} size={20} color={colors.primaryDark} />
        </View>
      </Card>
    );
  }

  return (
    <Card tinted onPress={onPress}>
      <View style={{ gap: 14 }}>
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontSize: 12, color: colors.primaryDark, fontWeight: '600' }}>{t('nextAppointment')}</Text>
          <StatusBadge status={booking.status} />
        </View>
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 14 }}>
          <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="flower-outline" size={26} color={colors.primaryDark} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 17, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>{center.name}</Text>
            <Text style={{ fontSize: 13, color: colors.textMuted, marginTop: 2, textTransform: 'capitalize', textAlign: isRTL ? 'right' : 'left' }}>
              {longDate(booking.date, lang)} · {booking.startTime}
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontSize: 12, color: colors.textMuted }}>{booking.referenceCode}</Text>
          <Text style={{ fontSize: 15, fontWeight: '600', color: colors.primaryDark }}>{formatDZD(booking.totalPriceDZD)}</Text>
        </View>
      </View>
    </Card>
  );
}