import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import PressableScale from '@/components/motion/PressableScale';
import { useT } from '@/store/useLangStore';

export interface QuickAction {
  key: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  tint?: 'mint' | 'peach';
}

export default function QuickActionsRow({ actions }: { actions: QuickAction[] }) {
  const { colors } = useTheme();
  const { isRTL } = useT();
  return (
    <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', justifyContent: 'space-between', gap: 10 }}>
      {actions.map((a) => (
        <PressableScale key={a.key} onPress={a.onPress} style={{ flex: 1, alignItems: 'center', gap: 8 }}>
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              backgroundColor: a.tint === 'peach' ? colors.accentSoft : colors.secondary,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name={a.icon} size={24} color={a.tint === 'peach' ? '#ea580c' : colors.primaryDark} />
          </View>
          <Text style={{ fontSize: 12, color: colors.textMuted, textAlign: 'center' }} numberOfLines={1}>
            {a.label}
          </Text>
        </PressableScale>
      ))}
    </View>
  );
}