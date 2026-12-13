import { useState } from 'react';
import { TextInput, View, Text, Pressable, type TextInputProps } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';

interface Props extends TextInputProps {
  label?: string;
  error?: string | null;
  icon?: keyof typeof Ionicons.glyphMap;
  secureToggle?: boolean;
  rtl?: boolean;
}

export default function Input({ label, error, icon, secureToggle, rtl, style, secureTextEntry, ...rest }: Props) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(!!secureTextEntry);

  return (
    <View style={{ gap: 6 }}>
      {label ? <Text style={{ fontSize: 12, color: colors.textFaint }}>{label}</Text> : null}
      <View
        style={{
          flexDirection: rtl ? 'row-reverse' : 'row',
          alignItems: 'center',
          borderWidth: 1.5,
          borderColor: error ? colors.error : focused ? colors.primary : colors.border,
          borderRadius: 18,
          paddingHorizontal: 14,
          minHeight: 52,
          backgroundColor: colors.surface,
          gap: 10,
        }}
      >
        {icon ? <Ionicons name={icon} size={18} color={colors.textFaint} /> : null}
        <TextInput
          {...rest}
          secureTextEntry={hidden}
          onFocus={(e) => {
            setFocused(true);
            rest.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            rest.onBlur?.(e);
          }}
          placeholderTextColor={colors.textFaint}
          style={[{ flex: 1, fontSize: 15, color: colors.text, textAlign: rtl ? 'right' : 'left', paddingVertical: 12 }, style]}
        />
        {secureToggle ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={10}>
            <Ionicons name={hidden ? 'eye-outline' : 'eye-off-outline'} size={18} color={colors.textFaint} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={{ fontSize: 12, color: colors.error }}>{error}</Text> : null}
    </View>
  );
}