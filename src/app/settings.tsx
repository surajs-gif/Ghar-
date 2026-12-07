import { router } from 'expo-router';
import { ScrollView, Switch, Text, View } from 'react-native';
import { dfmt, fmtPhone, PRICE, useStore } from '../lib/store';
import { C } from '../lib/theme';
import { Item, Section, Seg } from '../lib/ui';

export default function Settings() {
  const { s, set, setMe, reset } = useStore();
  const me = s.me;
  const owner = s.role === 'owner';
  const signOut = () => { router.dismissAll(); router.replace('/login'); set((x) => { x.session = ''; }); };
  if (!me) return null;
  return (
    <ScrollView style={{ backgroundColor: '#fff' }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}>
      <Section title="Account" />
      <Item title={me.name} sub={`${fmtPhone(me.phone)} · ${me.country} · ${owner ? 'Owner' : 'Tenant'}`} />
      {owner ? <Item title={`Ghar Desk Plus · ${PRICE} / month`} sub={me.sub.active ? `Renews ${dfmt(me.sub.renews)} · manage in your store account` : 'Not subscribed'} last /> : (
        <Item title={s.tenancy ? s.props[0]?.name ?? '' : 'Not added to a property yet'} sub={s.tenancy ? `Tenant since ${dfmt(s.tenancy.start)}` : 'Your owner adds you with your mobile number'} last />
      )}
      {owner ? (
        <>
          <Section title="Money" />
          <Item title="I'm an NRI owner" sub="Shows 31.2% TDS under Section 195" right={<Switch value={me.nri} onValueChange={(v) => setMe((a) => { a.nri = v; })} trackColor={{ true: C.pea }} />} />
          <View style={{ paddingVertical: 14 }}>
            <Text style={{ fontSize: 16, color: C.ink, fontWeight: '500', marginBottom: 10 }}>Also show amounts in</Text>
            <Seg opts={[['INR', '₹'], ['USD', 'USD'], ['GBP', 'GBP'], ['AED', 'AED'], ['CAD', 'CAD'], ['SGD', 'SGD'], ['AUD', 'AUD']]} val={me.cur} on={(c) => setMe((a) => { a.cur = c; })} />
          </View>
        </>
      ) : null}
      <Section title="" />
      <Item title="Sign out" onPress={signOut} />
      {owner ? <Item title="Cancel subscription (demo)" onPress={() => { setMe((a) => { a.sub = { active: false, since: '', renews: '' }; }); router.dismissAll(); router.replace('/paywall'); }} /> : null}
      <Item title="Reset demo data" sub="Removes accounts you created and restores the samples" onPress={() => { router.dismissAll(); router.replace('/login'); reset(); }} last />
    </ScrollView>
  );
}
