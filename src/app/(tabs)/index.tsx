import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { act } from '../../lib/actions';
import { attention } from '../../lib/attention';
import { dfmt, nextInsp, thisMonth, useStore } from '../../lib/store';
import { C, inr, TDS } from '../../lib/theme';
import { Amount, Item, Link, Screen, Section } from '../../lib/ui';

export default function Home() {
  const { s, set } = useStore();
  const cur = s.rent.filter((r) => r.month === thisMonth());
  const due = cur.reduce((a, r) => a + r.amt, 0), got = cur.filter((r) => r.paid).reduce((a, r) => a + r.amt, 0);
  const items = attention(s);
  const run = (d: string, id: string) => {
    if (d === 'inspect') return router.push(`/inspect/${id}`);
    if (d === 'repair') return router.push(`/repair/${id}`);
    if (d === 'addTenant') return router.push({ pathname: '/add-tenant', params: { prop: id } });
    const f = (act as any)[d]; if (f) set(f(id));
  };
  return (
    <Screen title={`Hi, ${s.me?.name.split(' ')[0] ?? ''}`} sub={new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
      right={<Pressable onPress={() => router.push('/settings')} accessibilityLabel="Settings" hitSlop={10} style={{ paddingTop: 6 }}><Ionicons name="person-circle-outline" size={30} color={C.ink} /></Pressable>}>
      {due ? <View style={{ marginTop: 18 }}>
        <Text style={{ fontSize: 40, fontWeight: '800', color: C.ink, letterSpacing: -1 }}>{inr(got)}</Text>
        <Text style={{ fontSize: 15, color: C.mute }}>of {inr(due)} rent received this month{s.nri ? ` · ${inr(got * (1 - TDS))} after TDS` : ''}</Text>
        <View style={{ height: 6, backgroundColor: C.faint, borderRadius: 3, marginTop: 14, overflow: 'hidden' }}>
          <View style={{ width: `${due ? (got / due) * 100 : 0}%`, height: 6, backgroundColor: C.pea }} />
        </View>
      </View> : null}

      <Section title={items.length ? `To do · ${items.length}` : 'To do'} />
      {items.length === 0 ? <Text style={{ color: C.mute, paddingVertical: 14 }}>You're all caught up.</Text> : null}
      {items.map((it, i) => (
        <Item key={i} dot={it.tone} title={it.title} sub={it.sub} last={i === items.length - 1}
          right={<Link label={it.act} onPress={() => run(it.do, it.id)} />} />
      ))}

      <Section title="Properties" action="Add property" onAction={() => router.push('/add-property')} />
      {s.props.map((p, i) => {
        const t = s.tenants.find((x) => x.propId === p.id);
        const sub = `${p.city} · ` + (p.pending ? 'no tenant added yet' : p.status === 'let' ? `${t?.name ?? 'Let'}` : p.status === 'listed' ? `finding a tenant` : `empty · visit ${dfmt(nextInsp(s, p).due)}`);
        return (
          <Item key={p.id} title={p.name} sub={sub} dot={p.pending ? 'amber' : p.status === 'let' ? 'green' : p.status === 'listed' ? 'amber' : 'grey'} last={i === s.props.length - 1}
            right={p.rent ? <Amount n={t ? t.rent : p.rent} /> : undefined}
            onPress={p.pending ? () => router.push({ pathname: '/add-tenant', params: { prop: p.id } }) : p.status === 'listed' ? () => router.push('/tenants') : p.status === 'vacant' ? () => router.push('/visits') : undefined} />
        );
      })}
    </Screen>
  );
}
