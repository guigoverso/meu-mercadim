import { Tabs } from 'expo-router';
import { ChartColumn, CalendarDays, Settings, ShoppingCart } from 'lucide-react-native';

// TODO(#5): tab titles through i18n. TODO(#6): colors from ui/tokens.
const ACTIVE = '#9A5A61';
const INACTIVE = '#6B5E59';

export default function TabsLayout() {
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
        options={{ title: 'Lista', tabBarIcon: ({ color }) => <ShoppingCart color={color} /> }}
      />
      <Tabs.Screen
        name="history"
        options={{ title: 'Histórico', tabBarIcon: ({ color }) => <CalendarDays color={color} /> }}
      />
      <Tabs.Screen
        name="dashboard"
        options={{ title: 'Dashboard', tabBarIcon: ({ color }) => <ChartColumn color={color} /> }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: 'Ajustes', tabBarIcon: ({ color }) => <Settings color={color} /> }}
      />
    </Tabs>
  );
}
