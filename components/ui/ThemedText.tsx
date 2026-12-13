import { Text, type TextProps } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

interface Props extends TextProps {
  tone?: 'default' | 'muted' | 'faint' | 'primary' | 'error' | 'inverse';
}

export default function ThemedText({ tone = 'default', style, ...rest }: Props) {
  const { colors } = useTheme();
  const color =
    tone === 'muted' ? colors.textMuted
    : tone === 'faint' ? colors.textFaint
    : tone === 'primary' ? colors.primaryDark
    : tone === 'error' ? colors.error
    : tone === 'inverse' ? '#ffffff'
    : colors.text;
  return <Text {...rest} style={[{ color }, style]} />;
}