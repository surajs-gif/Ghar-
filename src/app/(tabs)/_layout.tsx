import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { attention } from '../../lib/attention';
import { homeRoute, useStore } from '../../lib/store';
import { C } from '../../lib/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const icon = (n: IconName) => ({ color, focused }: { color: any; focused: boolean }) =>
  <Ionicons name={(focused ? n : `${n}-outline`) as IconName} size={23} color={color} />;

export default function TabsLayout() {
  const { s, db } = useStore();
  const where = homeRoute(db);
  if (where !== '/') return <Redirect href={where} />;
  const n = attention(s).length;
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.ink, tabBarInactiveTintColor: '#9aa1a9', tabBarLabelStyle: { fontSize: 11, fontWeight: '600' }, tabBarStyle: { borderTopColor: C.line } }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home'), tabBarBadge: n || undefined, tabBarBadgeStyle: { backgroundColor: C.red, color: '#fff', fontSize: 10 } }} />
      <Tabs.Screen name="tenants" options={{ title: 'Tenants', tabBarIcon: icon('people') }} />
      <Tabs.Screen name="rent" options={{ title: 'Rent', tabBarIcon: icon('wallet') }} />
      <Tabs.Screen name="repairs" options={{ title: 'Repairs', tabBarIcon: icon('construct') }} />
      <Tabs.Screen name="visits" options={{ title: 'Visits', tabBarIcon: icon('clipboard') }} />
    </Tabs>
  );
}
