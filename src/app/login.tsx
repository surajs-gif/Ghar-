import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COUNTRIES, COUNTRY_FOR_DIAL } from '../lib/catalog';
import { DEMO, DIAL, fmtPhone, homeRoute, makeAccount, normPhone, Role, useStore } from '../lib/store';
import { C } from '../lib/theme';
import { Btn, Select, Seg, st } from '../lib/ui';

type Step = 'phone' | 'code' | 'signup';
const DIAL_OPTS = DIAL.map(([c, n]) => `${c} ${n}`);

export default function Login() {
  const ins = useSafeAreaInsets();
  const { db, set } = useStore();
  const [step, setStep] = useState<Step>('phone');
  const [dial, setDial] = useState('+91 India');
  const [num, setNum] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [country, setCountry] = useState('');
  const [role, setRole] = useState<Role | ''>('');
  const code = dial.split(' ')[0];
  const phone = normPhone(code, num);
  const digits = num.replace(/\D/g, '').length;
  const existing = db.accounts.find((a) => a.phone === phone);

  const verify = () => {
    if (otp.length !== 6) return;
    if (existing) {
      const next = { ...db, session: phone };
      set((x) => { x.session = phone; });
      router.replace(homeRoute(next));
    } else {
      setCountry(COUNTRY_FOR_DIAL[code] ?? '');
      setStep('signup');
    }
  };
  const create = () => {
    if (!name.trim() || !country || !role) return;
    const a = makeAccount(phone, name.trim(), country, role);
    set((x) => { x.accounts.push(a); x.session = phone; });
    router.replace(role === 'tenant' ? '/my-home' : '/paywall');
  };
  const fill = (p: string) => {
    const c = DIAL.find(([d]) => p.startsWith(d))!;
    setDial(`${c[0]} ${c[1]}`); setNum(p.slice(c[0].length));
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: ins.top + 40, paddingHorizontal: 24, paddingBottom: ins.bottom + 24 }} keyboardShouldPersistTaps="handled">
        <Svg width={40} height={40} viewBox="0 0 34 34">
          <Path d="M4 16 17 5l13 11" fill="none" stroke={C.pea} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          <Path d="M8 15v13h18V15" fill="none" stroke={C.ink} strokeWidth={2.4} strokeLinejoin="round" />
          <Rect x={14} y={19} width={6} height={9} rx={1} fill={C.ink} />
        </Svg>

        {step === 'phone' ? (
          <>
            <Text style={H}>Sign in or sign up</Text>
            <Text style={S}>Enter your mobile number. We'll text you a code.</Text>
            <View style={{ height: 28 }} />
            <Select label="Country code" value={dial} options={DIAL_OPTS} onChange={setDial} />
            <Text style={st.label}>Mobile number</Text>
            <TextInput value={num} onChangeText={setNum} keyboardType="phone-pad" placeholder="Mobile number" placeholderTextColor={C.mute} style={[st.input, { marginBottom: 20 }]} />
            <Btn kind="pri" label="Continue" onPress={() => digits >= 7 && setStep('code')} disabled={digits < 7} />
            <View style={{ flex: 1, minHeight: 32 }} />
            <View style={{ backgroundColor: C.faint, borderRadius: 12, padding: 14 }}>
              <Text style={{ fontWeight: '700', color: C.ink, marginBottom: 6 }}>Demo accounts</Text>
              {[[DEMO.owner, 'Owner with 5 properties'], [DEMO.tenant, 'Tenant, already added'], [DEMO.free, 'Tenant, not added yet']].map(([p, l]) => (
                <Pressable key={p} onPress={() => fill(p)} style={{ paddingVertical: 5 }}>
                  <Text style={{ color: C.mute, fontSize: 14 }}><Text style={{ color: C.pea, fontWeight: '600' }}>{fmtPhone(p)}</Text>  {l}</Text>
                </Pressable>
              ))}
              <Text style={{ color: C.mute, fontSize: 13, marginTop: 6 }}>Or use any other number to sign up.</Text>
            </View>
          </>
        ) : null}

        {step === 'code' ? (
          <>
            <Text style={H}>Enter the code</Text>
            <Text style={S}>Sent by SMS to {fmtPhone(phone)}</Text>
            <View style={{ height: 28 }} />
            <TextInput value={otp} onChangeText={setOtp} keyboardType="number-pad" maxLength={6} placeholder="6-digit code" placeholderTextColor={C.mute} autoFocus
              style={[st.input, { fontSize: 22, letterSpacing: 6, textAlign: 'center', marginBottom: 20 }]} />
            <Btn kind="pri" label="Verify" onPress={verify} disabled={otp.length !== 6} />
            <Pressable onPress={() => { setStep('phone'); setOtp(''); }} style={{ alignItems: 'center', padding: 14 }}><Text style={{ color: C.ink, fontWeight: '600' }}>Change number</Text></Pressable>
            <Text style={{ color: C.mute, fontSize: 13, textAlign: 'center' }}>Demo build: any 6 digits work</Text>
          </>
        ) : null}

        {step === 'signup' ? (
          <>
            <Text style={H}>Create your account</Text>
            <Text style={S}>{fmtPhone(phone)} is new to Ghar Desk.</Text>
            <View style={{ height: 28 }} />
            <Text style={st.label}>Full name</Text>
            <TextInput value={name} onChangeText={setName} placeholder="As on your ID" placeholderTextColor={C.mute} autoCapitalize="words" style={[st.input, { marginBottom: 16 }]} />
            <Select label="Country you live in" value={country} options={COUNTRIES} onChange={setCountry} placeholder="Choose a country" />
            <Text style={st.label}>I am</Text>
            <View style={{ marginBottom: 28 }}><Seg opts={[['owner', 'A property owner'], ['tenant', 'A tenant']]} val={role} on={setRole} /></View>
            <Btn kind="pri" label="Create account" onPress={create} disabled={!name.trim() || !country || !role} />
            <Text style={{ color: C.mute, fontSize: 13, textAlign: 'center', marginTop: 12 }}>
              {role === 'tenant' ? 'Tenants use Ghar Desk free. Your owner adds you using this mobile number.' : role === 'owner' ? `Owners subscribe after sign-up, then add their first property.` : 'You can’t change this later, so pick the one that fits.'}
            </Text>
          </>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const H = { fontSize: 30, fontWeight: '800' as const, color: C.ink, letterSpacing: -0.6, marginTop: 20 };
const S = { fontSize: 16, color: C.mute, marginTop: 6, lineHeight: 22 };
