import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import PressableScale from '@/components/motion/PressableScale';

interface Props {
  children: ReactNode;
  onPress?: () => void;
  tinted?: boolean;
  style?: StyleProp<ViewStyle>;
}

export default function Card({ children, onPress, tinted, style }: Props) {
  const { colors } = useTheme();
  const base: ViewStyle = {
    backgroundColor: tinted ? colors.secondary : colors.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: tinted ? 'transparent' : colors.border,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  };
  if (onPress) {
    return (
      <PressableScale onPress={onPress} style={[base, style]}>
        {children}
      </PressableScale>
    );
  }
  return <View style={[base, style]}>{children}</View>;
}