import { Tabs } from 'expo-router';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import { useT } from '@/store/useLangStore';
import { useStore } from '@/store/useStore';
import { useAuthStore } from '@/store/useAuthStore';
import TabBadge from '@/components/shared/TabBadge';

export default function TabsLayout() {
  const { colors } = useTheme();
  const { t } = useT();
  const user = useAuthStore((s) => s.user);
  const pending = useStore((s) =>
    user?.role === 'owner' ? s.bookings.filter((b) => b.status === 'pending').length : 0
  );

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: t('home'), tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} /> }}
      />
      <Tabs.Screen
        name="bookings"
        options={{
          title: t('bookings'),
          tabBarIcon: ({ color, size }) => (
            <View>
              <Ionicons name="calendar-outline" size={size} color={color} />
              <TabBadge count={pending} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="schedule"
        options={{ title: t('schedule'), tabBarIcon: ({ color, size }) => <Ionicons name="time-outline" size={size} color={color} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: t('profile'), tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color} /> }}
      />
    </Tabs>
  );
}