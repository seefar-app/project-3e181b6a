import { Text, View } from 'react-native';
import type { TimeSlot } from '@/types';
import { useTheme } from '@/hooks/useTheme';
import PressableScale from '@/components/motion/PressableScale';

interface Props {
  slots: TimeSlot[];
  selected: string | null;
  onSelect: (time: string) => void;
}

export default function TimeSlotPills({ slots, selected, onSelect }: Props) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {slots.map((s) => {
        const active = selected === s.startTime;
        return (
          <PressableScale
            key={s.id}
            disabled={s.isBooked}
            onPress={() => onSelect(s.startTime)}
            style={{
              paddingHorizontal: 16,
              paddingVertical: 10,
              borderRadius: 20,
              backgroundColor: active ? colors.primary : s.isBooked ? colors.border : colors.secondary,
              opacity: s.isBooked ? 0.45 : 1,
            }}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: '600',
                color: active ? '#ffffff' : s.isBooked ? colors.textFaint : colors.primaryDark,
                textDecorationLine: s.isBooked ? 'line-through' : 'none',
              }}
            >
              {s.startTime}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}