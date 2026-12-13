import { useEffect, useRef } from 'react';
import { Animated, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface Props {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

export default function Skeleton({ width = '100%', height = 16, radius = 12, style }: Props) {
  const { colors } = useTheme();
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.45, duration: 700, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View style={[{ width, height, borderRadius: radius, backgroundColor: colors.secondary, opacity }, style]} />
  );
}

export function CardSkeleton() {
  return (
    <View style={{ gap: 10, padding: 16, borderRadius: 24, borderWidth: 1, borderColor: '#f3f4f6' }}>
      <Skeleton width="55%" height={18} />
      <Skeleton width="85%" />
      <Skeleton width="40%" />
    </View>
  );
}