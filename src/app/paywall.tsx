import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { addM, PRICE, today, useStore } from '../lib/store';
import { C } from '../lib/theme';
import { Btn } from '../lib/ui';

const FEATURES = ['Unlimited properties', 'Automatic rent reminders to tenants', 'Tenant repair requests with photos', 'Tenant finding and verification', 'Monthly visits to empty homes', 'NRI tax view (TDS, Form 16A)'];

export default function Paywall() {
  const ins = useSafeAreaInsets();
  const { s, setMe } = useStore();
  const [busy, setBusy] = useState(false);
  const subscribe = () => {
    setBusy(true);
    // Demo only. The store build replaces this with Apple / Google in-app purchase (e.g. RevenueCat).
    setTimeout(() => { setMe((a) => { a.sub = { active: true, since: today(), renews: addM(today(), 1) }; }); router.replace(s.props.length ? '/' : '/add-property'); }, 500);
  };
  return (
    <ScrollView style={{ backgroundColor: '#fff' }} contentContainerStyle={{ flexGrow: 1, paddingTop: ins.top + 40, paddingHorizontal: 24, paddingBottom: ins.bottom + 24 }}>
      <Text style={{ fontSize: 15, color: C.pea, fontWeight: '700' }}>Ghar Desk Plus</Text>
      <Row2>
        <Text style={{ fontSize: 48, fontWeight: '800', color: C.ink, letterSpacing: -1.5 }}>{PRICE}</Text>
        <Text style={{ fontSize: 17, color: C.mute, marginLeft: 6, marginBottom: 9 }}>/ month</Text>
      </Row2>
      <Text style={{ fontSize: 16, color: C.mute, lineHeight: 23 }}>Everything you need to manage your homes in India. Tenants use the app free.</Text>
      <View style={{ marginTop: 28 }}>
        {FEATURES.map((f) => (
          <View key={f} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 }}>
            <Ionicons name="checkmark" size={20} color={C.pea} />
            <Text style={{ fontSize: 16, color: C.ink }}>{f}</Text>
          </View>
        ))}
      </View>
      <View style={{ flex: 1, minHeight: 24 }} />
      <Btn kind="pri" label={busy ? 'Confirming…' : 'Subscribe'} onPress={subscribe} />
      <Pressable onPress={subscribe} style={{ alignItems: 'center', padding: 14 }}><Text style={{ color: C.ink, fontWeight: '600' }}>Restore purchase</Text></Pressable>
      <Text style={{ color: C.mute, fontSize: 12, textAlign: 'center', lineHeight: 18 }}>Billed monthly by the App Store or Google Play. Cancel any time in your store account. Ghar Desk does not collect or move rent. Terms · Privacy{'\n'}Demo build: no payment is taken.</Text>
    </ScrollView>
  );
}
const Row2 = ({ children }: { children: React.ReactNode }) => <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginTop: 6, marginBottom: 8 }}>{children}</View>;
