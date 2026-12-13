import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Booking, Center, Service } from '@/types';
import { useTheme } from '@/hooks/useTheme';
import { useT } from '@/store/useLangStore';
import Card from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';
import { formatDZD, longDate } from '@/utils/format';

interface Props {
  booking: Booking;
  center?: Center;
  services: Service[];
  showCustomer?: boolean;
  onPress: () => void;
}

export default function BookingRow({ booking, center, services, showCustomer, onPress }: Props) {
  const { colors } = useTheme();
  const { lang, isRTL } = useT();
  const names = services.filter((s) => booking.serviceIds.includes(s.id)).map((s) => s.name).join(', ');
  return (
    <Card onPress={onPress}>
      <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="calendar-outline" size={22} color={colors.primaryDark} />
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }} numberOfLines={1}>
            {showCustomer ? booking.customerName : center?.name}
          </Text>
          <Text style={{ fontSize: 12, color: colors.textMuted, textAlign: isRTL ? 'right' : 'left' }} numberOfLines={1}>
            {names}
          </Text>
          <Text style={{ fontSize: 12, color: colors.textFaint, textTransform: 'capitalize', textAlign: isRTL ? 'right' : 'left' }}>
            {longDate(booking.date, lang)} · {booking.startTime}
          </Text>
        </View>
        <View style={{ alignItems: isRTL ? 'flex-start' : 'flex-end', gap: 6 }}>
          <Text style={{ fontSize: 14, fontWeight: '600', color: colors.primaryDark }}>{formatDZD(booking.totalPriceDZD)}</Text>
          <StatusBadge status={booking.status} />
        </View>
      </View>
    </Card>
  );
}