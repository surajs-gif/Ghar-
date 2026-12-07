import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, Text } from 'react-native';
import { dfmt, STAGES, useStore } from '../../lib/store';
import { C } from '../../lib/theme';
import { Btn, Item, Screen, Section } from '../../lib/ui';
import { Waiting } from '../../lib/waiting';

export default function Requests() {
  const { s } = useStore();
  const propId = s.tenancy?.propId;
  if (!propId) return <Waiting title="Repairs" />;
  const mine = s.repairs.filter((r) => r.propId === propId).sort((a, b) => b.raised.localeCompare(a.raised));
  const open = mine.filter((r) => r.stage < 4), done = mine.filter((r) => r.stage === 4);
  return (
    <Screen title="Repairs" sub="Tell your owner what needs fixing"
      right={<Pressable onPress={() => router.push('/repair-new')} accessibilityLabel="New repair request" hitSlop={10} style={{ paddingTop: 6 }}><Ionicons name="add-circle" size={32} color={C.ink} /></Pressable>}>
      <Section title="Open" />
      {open.length === 0 ? <Text style={{ color: C.mute, paddingVertical: 14 }}>No open requests.</Text> : null}
      {open.map((r, i) => <Item key={r.id} title={r.title} sub={`${STAGES[r.stage]} · raised ${dfmt(r.raised)}`} dot={r.stage >= 2 ? 'teal' : 'amber'} onPress={() => router.push(`/repair/${r.id}`)} last={i === open.length - 1} />)}
      {done.length ? <Section title="Fixed" /> : null}
      {done.map((r, i) => <Item key={r.id} title={r.title} sub={`Fixed ${dfmt(r.done)}`} dot="green" onPress={() => router.push(`/repair/${r.id}`)} last={i === done.length - 1} />)}
      <Text style={{ height: 24 }} />
      <Btn kind="pri" label="Raise a repair request" onPress={() => router.push('/repair-new')} />
    </Screen>
  );
}
