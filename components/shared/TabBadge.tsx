import { Text, View } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

export default function TabBadge({ count }: { count: number }) {
  const { colors } = useTheme();
  if (count <= 0) return null;
  return (
    <View style={{ position: 'absolute', top: -4, right: -8, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 }}>
      <Text style={{ fontSize: 10, color: '#7c2d12', fontWeight: '700' }}>{count}</Text>
    </View>
  );
}