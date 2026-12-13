import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BookingStatus } from '@/types';
import { useTheme } from '@/hooks/useTheme';
import { statusLabels } from '@/constants/i18n';
import { useT } from '@/store/useLangStore';

const FLOW: BookingStatus[] = ['pending', 'confirmed', 'in_progress', 'completed'];

export default function StatusTimeline({ status }: { status: BookingStatus }) {
  const { colors } = useTheme();
  const { lang } = useT();

  if (status === 'cancelled' || status === 'no_show') {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Ionicons name="close-circle" size={22} color={colors.error} />
        <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>{statusLabels[lang][status]}</Text>
      </View>
    );
  }

  const idx = FLOW.indexOf(status);
  return (
    <View style={{ gap: 0 }}>
      {FLOW.map((s, i) => {
        const done = i <= idx;
        return (
          <View key={s} style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ alignItems: 'center' }}>
              <View
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  backgroundColor: done ? colors.primary : colors.secondary,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {done ? <Ionicons name="checkmark" size={14} color="#ffffff" /> : null}
              </View>
              {i < FLOW.length - 1 ? <View style={{ width: 2, height: 26, backgroundColor: i < idx ? colors.primary : colors.border }} /> : null}
            </View>
            <Text style={{ fontSize: 14, color: done ? colors.text : colors.textFaint, fontWeight: i === idx ? '600' : '400', paddingTop: 1 }}>
              {statusLabels[lang][s]}
            </Text>
          </View>
        );
      })}
    </View>
  );
}