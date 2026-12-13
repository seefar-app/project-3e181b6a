import { Image } from 'expo-image';
import { Text, View } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface Props {
  uri?: string;
  name: string;
  size?: number;
  online?: boolean;
}

export default function Avatar({ uri, name, size = 44, online }: Props) {
  const { colors } = useTheme();
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <View style={{ width: size, height: size }}>
      {uri ? (
        <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} contentFit="cover" transition={150} />
      ) : (
        <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: colors.primaryDark, fontWeight: '600', fontSize: size * 0.36 }}>{initials}</Text>
        </View>
      )}
      {online ? (
        <View style={{ position: 'absolute', right: 0, bottom: 0, width: size * 0.26, height: size * 0.26, borderRadius: size, backgroundColor: colors.success, borderWidth: 2, borderColor: colors.surface }} />
      ) : null}
    </View>
  );
}