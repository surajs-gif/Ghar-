import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { CATALOG, CATS } from '../lib/catalog';
import { today, uid, useStore } from '../lib/store';
import { C } from '../lib/theme';
import { Btn, Photos, Seg, Select, st } from '../lib/ui';

export default function NewRepair() {
  const { s, set } = useStore();
  const tenant = s.role === 'tenant';
  const myProp = s.tenancy?.propId ?? '';
  const [prop, setProp] = useState(tenant ? myProp : '');
  const [cat, setCat] = useState('');
  const [item, setItem] = useState('');
  const [desc, setDesc] = useState('');
  const [prio, setPrio] = useState<'Normal' | 'High'>('Normal');
  const [photos, setPhotos] = useState<string[]>([]);
  const ok = prop && cat && item;
  const propName = (id: string) => s.props.find((p) => p.id === id)?.name ?? '';

  const submit = () => {
    if (!ok) return;
    const id = uid();
    set((x) => { x.repairs.push({ id, propId: prop, title: item === 'Something else' ? desc.split('.')[0].slice(0, 50) || 'Other repair' : item, cat, desc, prio, stage: 0, vendor: '', quote: 0, raised: today(), by: tenant ? 'Tenant' : 'Owner', before: photos, after: [] }); return x; });
    router.back();
  };

  return (
    <ScrollView style={{ backgroundColor: '#fff' }} contentContainerStyle={{ padding: 20, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
      {tenant ? (
        <View style={{ marginBottom: 16 }}><Text style={st.label}>Property</Text><Text style={{ fontSize: 16, color: C.ink }}>{propName(prop)}</Text></View>
      ) : (
        <Select label="Property" value={propName(prop)} options={s.props.map((p) => p.name)} onChange={(n) => setProp(s.props.find((p) => p.name === n)!.id)} placeholder="Choose a property" />
      )}
      <Select label="What needs fixing?" value={cat} options={CATS} onChange={(v) => { setCat(v); setItem(''); }} placeholder="Choose a category" />
      {cat ? <Select label="What's the problem?" value={item} options={CATALOG[cat]} onChange={setItem} placeholder="Choose the problem" /> : null}
      <Text style={st.label}>Details (optional)</Text>
      <TextInput value={desc} onChangeText={setDesc} multiline placeholder="Where it is, since when, anything the technician should know" placeholderTextColor={C.mute}
        style={[st.input, { minHeight: 90, textAlignVertical: 'top', marginBottom: 16 }]} />
      <Photos label="Photos of the problem" hint="Up to 6. They help the technician quote before visiting." uris={photos} onChange={setPhotos} />
      <Text style={st.label}>How urgent?</Text>
      <View style={{ marginBottom: 28 }}><Seg opts={[['Normal', 'Can wait a few days'], ['High', 'Urgent']]} val={prio} on={setPrio} /></View>
      <Btn kind="pri" label={tenant ? 'Send to owner' : 'Create request'} onPress={submit} disabled={!ok} />
      {tenant ? <Text style={{ color: C.mute, fontSize: 13, textAlign: 'center', marginTop: 12 }}>Your owner and the Ghar Desk field team will see this straight away.</Text> : null}
    </ScrollView>
  );
}
