import { router } from 'expo-router';
import { Text } from 'react-native';
import { days, dfmt, nextInsp, today, useStore } from '../../lib/store';
import { C } from '../../lib/theme';
import { Item, Screen, Section } from '../../lib/ui';

export default function Visits() {
  const { s } = useStore();
  const ps = s.props.filter((p) => p.status !== 'let');
  const log = [...s.insp].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <Screen title="Visits" sub="Empty homes are checked every month">
      <Section title="Due" />
      {ps.length === 0 ? <Text style={{ color: C.mute, paddingVertical: 14 }}>All homes are let.</Text> : null}
      {ps.map((p, i) => {
        const n = nextInsp(s, p), d = days(today(), n.due);
        return (
          <Item key={p.id} title={p.name} dot={d < 0 ? 'red' : d <= 7 ? 'amber' : 'grey'} last={i === ps.length - 1}
            sub={d < 0 ? `Overdue by ${-d} day${d < -1 ? 's' : ''}` : d === 0 ? 'Due today' : `Due ${dfmt(n.due)}`} subTone={d < 0 ? 'red' : undefined}
            onPress={() => router.push(`/inspect/${p.id}`)} />
        );
      })}
      <Section title="Past visits" />
      {log.map((v, i) => {
        const bad = Object.values(v.res).filter((x) => x === 'issue').length;
        return (
          <Item key={v.id} title={s.props.find((p) => p.id === v.propId)?.name ?? ''} last={i === log.length - 1}
            sub={`${dfmt(v.date)} · ${bad ? `${bad} issue${bad > 1 ? 's' : ''}` : 'all clear'}${v.notes ? ` · ${v.notes}` : ''}`} />
        );
      })}
    </Screen>
  );
}
