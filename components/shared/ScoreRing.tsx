import { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '@/hooks/useTheme';
import { useCountUp } from '@/components/motion/useCountUp';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Props {
  value: number;
  total: number;
  size?: number;
  caption?: string;
}

export default function ScoreRing({ value, total, size = 96, caption }: Props) {
  const { colors } = useTheme();
  const radius = (size - 14) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = total > 0 ? Math.min(1, value / total) : 0;
  const progress = useRef(new Animated.Value(0)).current;
  const shown = useCountUp(value);

  useEffect(() => {
    Animated.timing(progress, { toValue: ratio, duration: 900, useNativeDriver: false }).start();
  }, [ratio, progress]);

  const dashOffset = progress.interpolate({ inputRange: [0, 1], outputRange: [circumference, 0] });

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size}>
          <Circle cx={size / 2} cy={size / 2} r={radius} stroke={colors.secondary} strokeWidth={9} fill="none" />
          <AnimatedCircle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colors.primary}
            strokeWidth={9}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={dashOffset}
            rotation="-90"
            origin={`${size / 2}, ${size / 2}`}
          />
        </Svg>
        <View style={{ position: 'absolute', alignItems: 'center' }}>
          <Text style={{ fontSize: 22, fontWeight: '600', color: colors.text }}>{shown}</Text>
          <Text style={{ fontSize: 10, color: colors.textFaint }}>/ {total}</Text>
        </View>
      </View>
      {caption ? <Text style={{ fontSize: 11, color: colors.textMuted, marginTop: 6 }}>{caption}</Text> : null}
    </View>
  );
}