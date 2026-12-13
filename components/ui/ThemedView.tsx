import { View, type ViewProps } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface Props extends ViewProps {
  surface?: boolean;
}

export default function ThemedView({ surface, style, ...rest }: Props) {
  const { colors } = useTheme();
  return <View {...rest} style={[{ backgroundColor: surface ? colors.surface : colors.background }, style]} />;
}