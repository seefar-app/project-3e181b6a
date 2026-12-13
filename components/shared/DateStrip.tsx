import { ScrollView, Text, View } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import PressableScale from '@/components/motion/PressableScale';
import { dayLabel } from '@/utils/format';
import { useLangStore } from '@/store/useLangStore';

interface Props {
  dates: string[];
  selected: string;
  onSelect: (iso: string) => void;
  availability?: Record<string, number>;
  closed?: string[];
}

export default function DateStrip({ dates, selected, onSelect, availability = {}, closed = [] }: Props) {
  const { colors } = useTheme();
  const lang = useLangStore((s) => s.lang);

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 20 }}>
      {dates.map((iso) => {
        const { dow, num } = dayLabel(iso, lang);
        const active = iso === selected;
        const isClosed = closed.includes(iso);
        const free = availability[iso] ?? 0;
        return (
          <PressableScale
            key={iso}
            onPress={() => onSelect(iso)}
            style={{
              width: 58,
              paddingVertical: 12,
              alignItems: 'center',
              borderRadius: 20,
              backgroundColor: active ? colors.primary : colors.secondary,
              opacity: isClosed ? 0.5 : 1,
              gap: 4,
            }}
          >
            <Text style={{ fontSize: 11, color: active ? '#ffffff' : colors.textMuted, textTransform: 'capitalize' }}>{dow}</Text>
            <Text style={{ fontSize: 18, fontWeight: '600', color: active ? '#ffffff' : colors.text }}>{num}</Text>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: isClosed ? colors.error : free > 0 ? (active ? '#ffffff' : colors.accent) : 'transparent' }} />
          </PressableScale>
        );
      })}
    </ScrollView>
  );
}