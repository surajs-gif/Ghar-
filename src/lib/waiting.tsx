import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { fmtPhone, useStore } from './store';
import { C } from './theme';
import { Screen } from './ui';

/** Shown to a tenant whose owner hasn't added them yet. */
export function Waiting({ title }: { title: string }) {
  const { s } = useStore();
  return (
    <Screen title={title} right={<Pressable onPress={() => router.push('/settings')} accessibilityLabel="Settings" hitSlop={10} style={{ paddingTop: 6 }}><Ionicons name="person-circle-outline" size={30} color={C.ink} /></Pressable>}>
      <View style={{ marginTop: 40, alignItems: 'flex-start' }}>
        <View style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: C.faint, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="home-outline" size={28} color={C.ink} />
        </View>
        <Text style={{ fontSize: 22, fontWeight: '800', color: C.ink, marginTop: 20, letterSpacing: -0.3 }}>Waiting for your owner</Text>
        <Text style={{ fontSize: 16, color: C.mute, marginTop: 8, lineHeight: 23 }}>
          Ask your owner to add you on Ghar Desk using your mobile number. Your home, rent and repairs appear here as soon as they do.
        </Text>
        <View style={{ backgroundColor: C.faint, borderRadius: 12, padding: 16, marginTop: 24, alignSelf: 'stretch' }}>
          <Text style={{ color: C.mute, fontSize: 13 }}>Your number</Text>
          <Text style={{ color: C.ink, fontSize: 22, fontWeight: '700', marginTop: 2, letterSpacing: 0.5 }}>{fmtPhone(s.phone)}</Text>
        </View>
      </View>
    </Screen>
  );
}
