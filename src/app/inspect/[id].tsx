import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { CHECK, today, uid, useStore } from '../../lib/store';
import { C } from '../../lib/theme';
import { Btn, Photos, Row, Small, st } from '../../lib/ui';

export default function Inspect() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { s, set } = useStore();
  const p = s.props.find((x) => x.id === id);
  const [res, setRes] = useState<Record<string, 'ok' | 'issue'>>(Object.fromEntries(CHECK.map((c) => [c, 'ok'])));
  const [notes, setNotes] = useState('');
  const [raise, setRaise] = useState(true);
  const [photos, setPhotos] = useState<string[]>([]);
  if (!p) return <Text style={{ padding: 20 }}>Property not found.</Text>;
  const issues = CHECK.filter((c) => res[c] === 'issue');

  const save = () => {
    set((x) => {
      const d = today();
      x.insp.push({ id: uid(), propId: p.id, date: d, by: p.caretaker, res, notes });
      if (raise) issues.forEach((b) => x.repairs.push({ id: uid(), propId: p.id, title: b, desc: notes, cat: 'Other', stage: 0, vendor: '', quote: 0, raised: d, prio: 'Normal', by: 'Inspection', before: photos, after: [] }));
      return x;
    });
    router.back();
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} style={{ backgroundColor: '#fff' }}>
      <Text style={{ fontSize: 26, fontWeight: '800', color: C.ink, letterSpacing: -0.5 }}>{p.name}</Text>
      <Small>{p.area} · {p.caretaker}</Small>
      <View style={{ marginTop: 16 }}>
        {CHECK.map((c) => (
          <Row key={c} style={{ paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: '#dde1e5' }}>
            <Text style={{ flex: 1, color: C.ink, fontSize: 15 }}>{c}</Text>
            <View style={{ flexDirection: 'row', backgroundColor: C.faint, borderRadius: 9, padding: 2 }}>
              {(['ok', 'issue'] as const).map((v) => {
                const on = res[c] === v;
                return (
                  <Pressable key={v} onPress={() => setRes({ ...res, [c]: v })} accessibilityRole="radio" accessibilityState={{ checked: on }}
                    style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 7, backgroundColor: on ? (v === 'ok' ? '#fff' : C.red) : 'transparent' }}>
                    <Text style={{ fontWeight: '700', fontSize: 13, color: on ? (v === 'ok' ? C.ink : '#fff') : C.mute }}>{v === 'ok' ? 'OK' : 'Issue'}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Row>
        ))}
      </View>
      <View style={{ marginTop: 20 }}><Photos label="Photos" hint="One of each room is enough." uris={photos} onChange={setPhotos} /></View>
      <Text style={st.label}>Notes</Text>
      <TextInput value={notes} onChangeText={setNotes} multiline placeholder="What you saw, dues paid, photos shared" placeholderTextColor={C.mute}
        style={[st.input, { minHeight: 90, textAlignVertical: 'top' }]} />
      <Row style={{ marginTop: 14, justifyContent: 'space-between' }}>
        <Text style={{ color: C.ink, fontSize: 15, flex: 1 }}>Raise repair tickets for {issues.length} issue{issues.length === 1 ? '' : 's'}</Text>
        <Switch value={raise} onValueChange={setRaise} trackColor={{ true: C.pea }} />
      </Row>
      <View style={{ marginTop: 20 }}><Btn kind="pri" label="Save visit" onPress={save} /></View>
    </ScrollView>
  );
}
