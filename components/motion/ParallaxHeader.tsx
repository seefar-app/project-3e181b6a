import { useRef, type ReactNode } from 'react';
import { Animated, View } from 'react-native';

export function useScrollY() {
  const scrollY = useRef(new Animated.Value(0)).current;
  const onScroll = Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true });
  return { scrollY, onScroll };
}

export default function ParallaxHeader({ scrollY, height = 200, children }: { scrollY: Animated.Value; height?: number; children: ReactNode }) {
  const translateY = scrollY.interpolate({ inputRange: [-height, 0, height], outputRange: [-height / 2, 0, height * 0.5] });
  const scale = scrollY.interpolate({ inputRange: [-height, 0], outputRange: [1.5, 1], extrapolateRight: 'clamp' });
  return (
    <View style={{ height, overflow: 'hidden' }}>
      <Animated.View style={{ flex: 1, transform: [{ translateY }, { scale }] }}>{children}</Animated.View>
    </View>
  );
}