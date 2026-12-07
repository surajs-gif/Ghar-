import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useStore } from '../../lib/store';
import { C } from '../../lib/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const icon = (n: IconName) => ({ color, focused }: { color: any; focused: boolean }) => <Ionicons name={(focused ? n : `${n}-outline`) as IconName} size={23} color={color} />;

export default function TenantTabs() {
  const { s } = useStore();
  if (!s.me) return <Redirect href="/login" />;
  if (s.role !== 'tenant') return <Redirect href="/" />;
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.ink, tabBarInactiveTintColor: '#9aa1a9', tabBarLabelStyle: { fontSize: 11, fontWeight: '600' }, tabBarStyle: { borderTopColor: C.line } }}>
      <Tabs.Screen name="my-home" options={{ title: 'My home', tabBarIcon: icon('home') }} />
      <Tabs.Screen name="requests" options={{ title: 'Repairs', tabBarIcon: icon('construct') }} />
    </Tabs>
  );
}
