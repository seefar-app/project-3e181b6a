import { Text, View } from 'react-native';
import { statusColors } from '@/constants/Colors';
import { statusLabels } from '@/constants/i18n';
import { useLangStore } from '@/store/useLangStore';

export function StatusBadge({ status }: { status: string }) {
  const lang = useLangStore((s) => s.lang);
  const c = statusColors[status] ?? statusColors.pending;
  return (
    <View style={{ backgroundColor: c.bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, alignSelf: 'flex-start' }}>
      <Text style={{ color: c.fg, fontSize: 11, fontWeight: '600' }}>{statusLabels[lang][status] ?? status}</Text>
    </View>
  );
}

export default function Badge({ label, bg, fg }: { label: string; bg: string; fg: string }) {
  return (
    <View style={{ backgroundColor: bg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, alignSelf: 'flex-start' }}>
      <Text style={{ color: fg, fontSize: 11, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}