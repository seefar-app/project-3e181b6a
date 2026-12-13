import { ActivityIndicator, Text, type StyleProp, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import PressableScale from '@/components/motion/PressableScale';

interface Props {
  title: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
  size?: 'md' | 'sm';
}

export default function Button({ title, onPress, variant = 'primary', loading, disabled, icon, style, size = 'md' }: Props) {
  const { colors } = useTheme();
  const bg =
    variant === 'primary' ? colors.primary
    : variant === 'secondary' ? colors.secondary
    : variant === 'destructive' ? '#fef2f2'
    : 'transparent';
  const fg =
    variant === 'primary' ? '#ffffff'
    : variant === 'destructive' ? colors.error
    : variant === 'ghost' ? colors.textMuted
    : colors.primaryDark;
  const border = variant === 'outline' ? colors.primary : 'transparent';
  const off = disabled || loading;

  return (
    <PressableScale
      onPress={off ? undefined : onPress}
      disabled={off}
      accessibilityRole="button"
      style={[
        {
          backgroundColor: bg,
          borderColor: border,
          borderWidth: variant === 'outline' ? 1.5 : 0,
          borderRadius: 24,
          minHeight: size === 'md' ? 52 : 40,
          paddingHorizontal: size === 'md' ? 22 : 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          opacity: off ? 0.55 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={18} color={fg} /> : null}
          <Text style={{ color: fg, fontSize: size === 'md' ? 15 : 13, fontWeight: '600' }}>{title}</Text>
        </>
      )}
    </PressableScale>
  );
}