import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { act } from '../../lib/actions';
import { days, dfmt, mname, thisMonth, today, useStore } from '../../lib/store';
import { C, inr } from '../../lib/theme';
import { Btn, Item, Screen, Section } from '../../lib/ui';
import { Waiting } from '../../lib/waiting';

const KIND = { before: 'Rent reminder', due: 'Rent due today', late: 'Rent overdue', thanks: 'Rent received, thank you' } as const;

export default function MyHome() {
  const { s, set } = useStore();
  const me = s.tenancy;
  const prop = me && s.props.find((p) => p.id === me.propId);
  if (!me || !prop) return <Waiting title={`Hi, ${s.me?.name.split(' ')[0] ?? ''}`} />;
  const mine = s.rent.filter((r) => r.tenantId === me.id).sort((a, b) => b.month.localeCompare(a.month));
  const cur = [...mine].reverse().find((r) => !r.paid) ?? mine.find((r) => r.month === thisMonth());
  const late = cur ? days(cur.month + '-05', today()) : 0;
  const msgs = s.msgs.filter((m) => mine.some((r) => r.id === m.rentId)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
  const open = s.repairs.filter((r) => r.propId === prop.id && r.stage < 4);
  return (
    <Screen title={prop.name} sub={prop.city}
      right={<Pressable onPress={() => router.push('/settings')} accessibilityLabel="Settings" hitSlop={10} style={{ paddingTop: 6 }}><Ionicons name="person-circle-outline" size={30} color={C.ink} /></Pressable>}>
      {cur ? (
        <View style={{ marginTop: 18 }}>
          <Text style={{ fontSize: 15, color: C.mute }}>{mname(cur.month)} rent</Text>
          <Text style={{ fontSize: 40, fontWeight: '800', color: C.ink, letterSpacing: -1 }}>{inr(cur.amt)}</Text>
          <Text style={{ fontSize: 15, color: cur.paid ? C.ok : cur.claimed ? C.pea : late > 0 ? C.red : C.mute, marginBottom: 16 }}>
            {cur.paid ? `Received by owner on ${dfmt(cur.paidOn)}` : cur.claimed ? `You said paid on ${dfmt(cur.claimed)}. Waiting for owner to confirm.` : late > 0 ? `${late} day${late === 1 ? '' : 's'} late · was due ${dfmt(cur.month + '-05')}` : `Due ${dfmt(cur.month + '-05')}`}
          </Text>
          {!cur.paid && !cur.claimed ? <Btn kind="pri" label={`I've paid ${mname(cur.month)} rent`} onPress={() => set(act.claim(cur.id))} /> : null}
          <Text style={{ color: C.mute, fontSize: 13, marginTop: 10 }}>Pay your owner the usual way. This only lets them know.</Text>
        </View>
      ) : null}

      <Section title="Repairs" action="New request" onAction={() => router.push('/repair-new')} />
      {open.length === 0 ? <Text style={{ color: C.mute, paddingVertical: 14 }}>No open requests.</Text> : null}
      {open.map((r, i) => <Item key={r.id} title={r.title} sub={['Sent to owner', 'Getting a quote', 'Approved', 'Work in progress'][r.stage]} dot={r.stage >= 2 ? 'teal' : 'amber'} onPress={() => router.push(`/repair/${r.id}`)} last={i === open.length - 1} />)}

      <Section title="Messages from your owner" />
      {msgs.map((m, i) => <Item key={m.id} title={KIND[m.kind]} sub={`${dfmt(m.date)} · ${m.channel}`} last={i === msgs.length - 1} />)}
      {msgs.length === 0 ? <Text style={{ color: C.mute, paddingVertical: 14 }}>Nothing yet.</Text> : null}

      <Section title="Your lease" />
      <Item title={`${dfmt(me.start)} to ${dfmt(me.end)}`} sub={`Deposit ${inr(me.deposit)} · rent ${inr(me.rent)} a month`} last />
    </Screen>
  );
}
