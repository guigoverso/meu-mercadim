import { Tabs } from 'expo-router';
import { ChartColumn, CalendarDays, Settings, ShoppingCart } from 'lucide-react-native';

import { useTranslation } from '@/i18n';
import { colors, layout, typography } from '@/ui/tokens';

export default function TabsLayout() {
  const { t } = useTranslation('tabs');

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // The entry field sits right above the keyboard on the List tab (design §13).
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: colors.primaryStrong,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          minHeight: layout.tabBarHeight,
        },
        tabBarLabelStyle: typography.label,
        sceneStyle: { backgroundColor: colors.background },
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
