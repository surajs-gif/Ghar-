import { router, useLocalSearchParams } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { ScrollView, Text, View } from 'react-native';
import { act } from '../../lib/actions';
import { TYPICAL } from '../../lib/catalog';
import { dfmt, Repair, STAGES, useStore } from '../../lib/store';
import { C, inr } from '../../lib/theme';
import { Btn, Photos, Row } from '../../lib/ui';

export default function RepairDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { s, set } = useStore();
  const r = s.repairs.find((x) => x.id === id);
  if (!r) return <Text style={{ padding: 20 }}>Request not found.</Text>;
  const tenant = s.role === 'tenant';
  const prop = s.props.find((p) => p.id === r.propId);
  const upd = (f: (x: Repair) => void) => set((x) => { const y = x.repairs.find((q) => q.id === r.id); if (y) f(y); return x; });
  const after = r.after ?? [];
  const facts: [string, string][] = [
    ['Property', prop?.name ?? ''],
    ['Category', r.cat],
    ['Raised', `${dfmt(r.raised)} by ${r.by === 'Tenant' ? 'tenant' : r.by.toLowerCase()}`],
    ['Urgency', r.prio === 'High' ? 'Urgent' : 'Normal'],
    ...(r.vendor ? [['Vendor', r.vendor] as [string, string]] : []),
    ...(r.quote ? [['Quote', inr(r.quote)] as [string, string]] : []),
  ];
  return (
    <ScrollView style={{ backgroundColor: '#fff' }} contentContainerStyle={{ padding: 20, paddingBottom: 48 }}>
      <Stack.Screen options={{ title: '' }} />
      <Text style={{ fontSize: 26, fontWeight: '800', color: C.ink, letterSpacing: -0.5 }}>{r.title}</Text>
      <Text style={{ fontSize: 15, color: r.stage === 4 ? C.ok : C.mute, marginTop: 2 }}>{r.stage === 4 ? `Fixed ${dfmt(r.done)}` : STAGES[r.stage]}</Text>

      <Row style={{ gap: 4, marginTop: 16, marginBottom: 6 }}>
        {STAGES.map((_, i) => <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= r.stage ? C.pea : C.line }} />)}
      </Row>
      <Row style={{ justifyContent: 'space-between', marginBottom: 20 }}>
        {STAGES.map((x, i) => <Text key={x} style={{ fontSize: 11, color: i === r.stage ? C.ink : C.mute, fontWeight: i === r.stage ? '700' : '400' }}>{x}</Text>)}
      </Row>

      {r.desc ? <Text style={{ fontSize: 16, color: C.ink, lineHeight: 23, marginBottom: 20 }}>{r.desc}</Text> : null}

      <View style={{ marginBottom: 24 }}>
        {facts.map(([k, v]) => (
          <Row key={k} style={{ paddingVertical: 9 }}>
            <Text style={{ width: 96, color: C.mute, fontSize: 15 }}>{k}</Text>
            <Text style={{ flex: 1, color: C.ink, fontSize: 15 }}>{v}</Text>
          </Row>
        ))}
      </View>

      <Photos label="Before" uris={r.before} onChange={(u) => upd((y) => { y.before = u; })} editable={r.stage < 3} />
      {r.stage >= 3 ? (
        <Photos label="After" hint={r.stage === 3 ? 'Add photos of the finished work to close this request.' : undefined}
          uris={after} onChange={(u) => upd((y) => { y.after = u; })} editable={r.stage === 3} />
      ) : null}

      {!tenant ? (
        <View style={{ gap: 10, marginTop: 8 }}>
          {r.stage === 0 ? <Btn kind="pri" label="Ask field team for a quote" onPress={() => upd((y) => { y.vendor = 'Ghar Desk partner vendor'; y.quote = TYPICAL[y.cat] ?? 1500; y.stage = 1; })} /> : null}
          {r.stage === 1 ? <><Btn kind="pri" label={`Approve ${inr(r.quote)}`} onPress={() => set(act.approve(r.id))} /><Btn kind="warn" label="Reject quote" onPress={() => set(act.reject(r.id))} /></> : null}
          {r.stage === 2 ? <Btn kind="pri" label="Work has started" onPress={() => set(act.stage(r.id))} /> : null}
          {r.stage === 3 ? <Btn kind="pri" label="Mark as fixed" disabled={after.length === 0} onPress={() => { set(act.stage(r.id)); router.back(); }} /> : null}
        </View>
      ) : (
        <Text style={{ color: C.mute, fontSize: 14, marginTop: 4 }}>
          {r.stage === 0 ? 'Your owner has been told. You can add more photos until work starts.' : r.stage < 3 ? 'Your owner is arranging this. The technician will call before visiting.' : r.stage === 3 ? 'Work is under way. Add photos of the finished job when it is done.' : 'Marked as fixed. Raise a new request if the problem comes back.'}
        </Text>
      )}
    </ScrollView>
  );
}
