import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { dfmt, STAGES, useStore } from '../../lib/store';
import { C, inr } from '../../lib/theme';
import { Item, Screen, Seg } from '../../lib/ui';

export const toneOf = (stage: number) => (stage === 0 ? 'amber' : stage === 1 ? 'amber' : stage === 4 ? 'green' : 'teal') as 'amber' | 'green' | 'teal';

export default function Repairs() {
  const { s } = useStore();
  const [tab, setTab] = useState<'open' | 'done'>('open');
  const list = s.repairs.filter((r) => (tab === 'open' ? r.stage < 4 : r.stage === 4)).sort((a, b) => a.stage - b.stage || b.raised.localeCompare(a.raised));
  return (
    <Screen title="Repairs" sub={`${s.repairs.filter((r) => r.stage < 4).length} open`}
      right={<Pressable onPress={() => router.push('/repair-new')} accessibilityLabel="New repair request" hitSlop={10} style={{ paddingTop: 6 }}><Ionicons name="add-circle" size={32} color={C.ink} /></Pressable>}>
      <View style={{ marginTop: 14, marginBottom: 6 }}>
        <Seg opts={[['open', 'Open'], ['done', 'Done']]} val={tab} on={setTab} />
      </View>
      {list.length === 0 ? <Text style={{ color: C.mute, paddingVertical: 14 }}>Nothing here.</Text> : null}
      {list.map((r, i) => (
        <Item key={r.id} dot={toneOf(r.stage)} title={r.title}
          sub={`${s.props.find((p) => p.id === r.propId)?.name} · ${r.stage === 4 ? `done ${dfmt(r.done)}${r.quote ? ` · ${inr(r.quote)}` : ''}` : STAGES[r.stage]}${r.by === 'Tenant' ? ' · from tenant' : ''}`}
          onPress={() => router.push(`/repair/${r.id}`)} last={i === list.length - 1} />
      ))}
    </Screen>
  );
}
