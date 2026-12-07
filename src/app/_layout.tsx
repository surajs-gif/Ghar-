import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider } from '../lib/store';
import { C } from '../lib/theme';

export default function Root() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerTintColor: C.ink, headerTitleStyle: { fontWeight: '700' }, headerShadowVisible: false, headerBackButtonDisplayMode: 'minimal', contentStyle: { backgroundColor: '#fff' } }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="(tenant)" options={{ headerShown: false }} />
          <Stack.Screen name="repair/[id]" options={{ title: '' }} />
          <Stack.Screen name="reminders" options={{ title: 'Automatic reminders' }} />
          <Stack.Screen name="add-property" options={{ title: 'Add property' }} />
          <Stack.Screen name="add-tenant" options={{ title: 'Add tenant' }} />
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="paywall" options={{ headerShown: false }} />
          <Stack.Screen name="inspect/[id]" options={{ title: 'Inspection visit', presentation: 'modal' }} />
          <Stack.Screen name="repair-new" options={{ title: 'New repair request', presentation: 'modal' }} />
          <Stack.Screen name="settings" options={{ title: 'Settings', presentation: 'modal' }} />
        </Stack>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
