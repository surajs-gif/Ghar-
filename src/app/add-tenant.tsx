import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { act, lookupTenant } from '../lib/actions';
import { Account, DIAL, fmtPhone, normPhone, today, useStore } from '../lib/store';
import { C, inr } from '../lib/theme';
import { Btn, Select, st } from '../lib/ui';

const DIAL_OPTS = DIAL.map(([c, n]) => `${c} ${n}`);

export default function AddTenant() {
  const q = useLocalSearchParams<{ prop?: string; phone?: string; rent?: string; first?: string }>();
  const { s, db, set } = useStore();
  const free = s.props.filter((p) => !s.tenants.some((t) => t.propId === p.id));
  const [propId, setPropId] = useState(q.prop || (free.length === 1 ? free[0].id : ''));
  const pre = q.phone ? DIAL.find(([d]) => q.phone!.startsWith(d)) : undefined;
  const [dial, setDial] = useState(pre ? `${pre[0]} ${pre[1]}` : '+91 India');
  const [num, setNum] = useState(pre ? q.phone!.slice(pre[0].length) : '');
  const [found, setFound] = useState<Account | null>(null);
  const [err, setErr] = useState('');
  const [rent, setRent] = useState(q.rent || '');
  const [deposit, setDeposit] = useState('');
  const first = q.first === '1';
  const prop = s.props.find((p) => p.id === propId);
  const done = () => router.replace('/');

  const find = () => {
    setErr(''); setFound(null);
    const r = lookupTenant(db, normPhone(dial.split(' ')[0], num));
    if (r.error) setErr(r.error); else setFound(r.account!);
  };
  const save = () => {
    const amt = Number(rent.replace(/\D/g, ''));
    if (!found || !prop || !amt) return;
    set(act.addTenant(prop.id, found, amt, Number(deposit.replace(/\D/g, '')) || amt * 3, today()));
    done();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: '#fff' }}>
      <Stack.Screen options={{ title: first ? '' : 'Add tenant', headerBackVisible: !first, gestureEnabled: !first }} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
        {first ? <Text style={{ fontSize: 13, color: C.mute, fontWeight: '600' }}>Step 2 of 2</Text> : null}
        <Text style={{ fontSize: 30, fontWeight: '800', color: C.ink, letterSpacing: -0.6, marginTop: 4 }}>Add your tenant</Text>
        <Text style={{ fontSize: 16, color: C.mute, marginTop: 6, marginBottom: 24 }}>Enter the mobile number your tenant signed up with on Ghar Desk.</Text>

        {q.prop && prop ? (
          <View style={{ marginBottom: 16 }}><Text style={st.label}>Property</Text><Text style={{ fontSize: 16, color: C.ink }}>{prop.name}</Text><Text style={{ color: C.mute }}>{prop.city}</Text></View>
        ) : (
          <Select label="Property" value={prop?.name ?? ''} options={free.map((p) => p.name)} onChange={(n) => setPropId(free.find((p) => p.name === n)!.id)} placeholder={free.length ? 'Choose a property' : 'All your properties have tenants'} />
        )}

        <Select label="Country code" value={dial} options={DIAL_OPTS} onChange={(v) => { setDial(v); setFound(null); setErr(''); }} />
        <Text style={st.label}>Tenant's mobile number</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
          <TextInput value={num} onChangeText={(v) => { setNum(v); setFound(null); setErr(''); }} keyboardType="phone-pad" placeholder="Mobile number" placeholderTextColor={C.mute} style={[st.input, { flex: 1 }]} />
          <Btn label="Find" onPress={find} disabled={num.replace(/\D/g, '').length < 7} />
        </View>

        {err ? (
          <View style={{ backgroundColor: C.redSoft, borderRadius: 12, padding: 14, marginBottom: 16 }}>
            <Text style={{ color: C.red, fontWeight: '700', marginBottom: 4 }}>Can't add this number</Text>
            <Text style={{ color: C.ink, fontSize: 14, lineHeight: 20 }}>{err}</Text>
          </View>
        ) : null}

        {found ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.okSoft, borderRadius: 12, padding: 14, marginBottom: 20 }}>
              <Ionicons name="checkmark-circle" size={26} color={C.ok} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: C.ink, fontSize: 16 }}>{found.name}</Text>
                <Text style={{ color: C.mute, fontSize: 14 }}>{fmtPhone(found.phone)} · tenant account · {found.country}</Text>
              </View>
            </View>
            <Text style={st.label}>Monthly rent (₹)</Text>
            <TextInput value={rent} onChangeText={setRent} keyboardType="number-pad" placeholder="e.g. 35000" placeholderTextColor={C.mute} style={[st.input, { marginBottom: 16 }]} />
            <Text style={st.label}>Security deposit (₹)</Text>
            <TextInput value={deposit} onChangeText={setDeposit} keyboardType="number-pad" placeholder={rent ? `e.g. ${inr(Number(rent.replace(/\D/g, '')) * 3)}` : 'Usually 2 to 6 months of rent'} placeholderTextColor={C.mute} style={[st.input, { marginBottom: 8 }]} />
            <Text style={{ color: C.mute, fontSize: 13, marginBottom: 20 }}>Lease starts today and runs 11 months. Rent is due on the 5th.</Text>
            <Btn kind="pri" label={`Add ${found.name.split(' ')[0]} as tenant`} onPress={save} disabled={!prop || !Number(rent.replace(/\D/g, ''))} />
          </>
        ) : null}

        {prop && !found ? (
          <Pressable onPress={() => { set(act.setStatus(prop.id, 'vacant')); done(); }} style={{ alignItems: 'center', padding: 16, marginTop: 8 }}>
            <Text style={{ color: C.ink, fontWeight: '600' }}>No tenant yet, the flat is empty</Text>
            <Text style={{ color: C.mute, fontSize: 13, marginTop: 2 }}>We'll schedule monthly visits instead</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
