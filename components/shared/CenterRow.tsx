import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { Center } from '@/types';
import { useTheme } from '@/hooks/useTheme';
import { useT } from '@/store/useLangStore';
import Card from '@/components/ui/Card';
import PressableScale from '@/components/motion/PressableScale';
import { categoryLabels } from '@/constants/i18n';

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  hair: 'cut-outline',
  nails: 'hand-left-outline',
  skincare: 'flower-outline',
  bridal: 'heart-outline',
  hammam: 'water-outline',
};

interface Props {
  center: Center;
  favourite: boolean;
  onPress: () => void;
  onToggleFavourite: () => void;
  fromPrice?: number;
}

export default function CenterRow({ center, favourite, onPress, onToggleFavourite, fromPrice }: Props) {
  const { colors } = useTheme();
  const { lang, isRTL } = useT();
  return (
    <Card onPress={onPress}>
      <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 14 }}>
        <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={ICONS[center.category] ?? 'sparkles-outline'} size={24} color={colors.primaryDark} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>{center.name}</Text>
          <Text style={{ fontSize: 12, color: colors.textMuted, textAlign: isRTL ? 'right' : 'left' }}>
            {categoryLabels[lang][center.category]} · {center.wilaya}
          </Text>
          <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
            <Ionicons name="star" size={12} color={colors.accent} />
            <Text style={{ fontSize: 12, color: colors.text, fontWeight: '600' }}>{center.rating.toFixed(1)}</Text>
            <Text style={{ fontSize: 12, color: colors.textFaint }}>({center.reviewCount})</Text>
            {fromPrice ? <Text style={{ fontSize: 12, color: colors.primaryDark, marginHorizontal: 6 }}>· {fromPrice} DZD</Text> : null}
          </View>
        </View>
        <PressableScale onPress={onToggleFavourite} hitSlop={10}>
          <Ionicons name={favourite ? 'heart' : 'heart-outline'} size={22} color={favourite ? colors.accent : colors.textFaint} />
        </PressableScale>
      </View>
    </Card>
  );
}