import { Tabs } from 'expo-router';
import { ChartColumn, CalendarDays, Settings, ShoppingCart } from 'lucide-react-native';

import { useTranslation } from '@/i18n';

// TODO(#6): colors from ui/tokens.
const ACTIVE = '#9A5A61';
const INACTIVE = '#6B5E59';

export default function TabsLayout() {
  const { t } = useTranslation('tabs');

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: ACTIVE,
        tabBarInactiveTintColor: INACTIVE,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: t('list'), tabBarIcon: ({ color }) => <ShoppingCart color={color} /> }}
      />
      <Tabs.Screen
        name="history"
        options={{ title: t('history'), tabBarIcon: ({ color }) => <CalendarDays color={color} /> }}
      />
      <Tabs.Screen
        name="dashboard"
        options={{
          title: t('dashboard'),
          tabBarIcon: ({ color }) => <ChartColumn color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: t('settings'), tabBarIcon: ({ color }) => <Settings color={color} /> }}
      />
    </Tabs>
  );
}
