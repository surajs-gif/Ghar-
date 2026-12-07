import { router } from 'expo-router';
import { Fragment } from 'react';
import { Linking, Platform, Share, Text } from 'react-native';
import { act, remindKind } from '../../lib/actions';
import { days, dfmt, mname, pd, Rent, today, useStore } from '../../lib/store';
import { C, inr, TDS } from '../../lib/theme';
import { Amount, Item, Link, Screen, Section } from '../../lib/ui';

export default function RentScreen() {
  const { s, set } = useStore();
  const T = today(), sc = s.sched;
  const months = [...new Set(s.rent.map((r) => r.month))].sort().reverse();
  const yr = s.rent.filter((r) => r.paid).reduce((a, r) => a + r.amt, 0);
  const plan = [sc.before ? `${sc.before} days before` : '', sc.onDay ? 'on the 5th' : '', sc.after ? `${sc.after} days late` : ''].filter(Boolean).join(', ') || 'Off';

  const message = (r: Rent) => {
    const t = s.tenants.find((x) => x.id === r.tenantId), p = s.props.find((x) => x.id === r.propId);
    const first = t?.name.split(' ')[0], mon = pd(r.month + '-01').toLocaleDateString('en-IN', { month: 'long' });
    const k = remindKind(s, r.id), late = days(r.month + '-05', T);
    if (k === 'thanks') return `Hi ${first}, thank you. ${mon} rent of ${inr(r.amt)} for ${p?.name} is noted as received.${s.nri ? ' Please share Form 16A for the TDS.' : ''}`;
    if (k === 'before') return `Hi ${first}, a gentle reminder that ${mon} rent of ${inr(r.amt)} for ${p?.name} is due on the 5th. Thank you!`;
    if (k === 'due') return `Hi ${first}, ${mon} rent of ${inr(r.amt)} is due today. Please let me know once paid. Thank you!`;
    return `Hi ${first}, ${mon} rent of ${inr(r.amt)} for ${p?.name} is ${late} day${late === 1 ? '' : 's'} late. Please pay at the earliest or let me know if there is a problem.`;
  };
  const send = (r: Rent) => {
    const text = message(r), ph = (s.tenants.find((x) => x.id === r.tenantId)?.phone || '').replace(/\D/g, '');
    set(act.remind(r.id));
    if (Platform.OS === 'web') return;
    const url = sc.channel === 'WhatsApp' ? `https://wa.me/${ph}?text=${encodeURIComponent(text)}` : sc.channel === 'SMS' ? `sms:+${ph}${Platform.OS === 'ios' ? '&' : '?'}body=${encodeURIComponent(text)}` : '';
    (url ? Linking.openURL(url) : Share.share({ message: text })).catch(() => {});
  };

  return (
    <Screen title="Rent" sub="Tracker only. Tenants pay you directly.">
      <Item title="Automatic reminders" sub={`${plan} · ${sc.channel}`} onPress={() => router.push('/reminders')} />
      {s.nri ? <Item title="TDS at 31.2% (NRI owner)" sub={`About ${inr(yr * TDS)} deducted in six months. Claim it in your ITR.`} last /> : null}

      {months.map((m) => (
        <Fragment key={m}>
          <Section title={`${mname(m)} ${m.slice(0, 4)}`} />
          {s.rent.filter((r) => r.month === m).map((r, i, arr) => {
            const late = days(m + '-05', T), sent = s.msgs.filter((x) => x.rentId === r.id).sort((a, b) => b.date.localeCompare(a.date))[0];
            const status = r.paid ? `Received ${dfmt(r.paidOn)} · ${r.mode}` : r.claimed ? `Tenant says paid on ${dfmt(r.claimed)}` : late > 0 ? `${late} day${late === 1 ? '' : 's'} late${sent ? ` · reminded ${dfmt(sent.date)}` : ''}` : `Due on the 5th${sent ? ` · reminded ${dfmt(sent.date)}` : ''}`;
            return (
              <Item key={r.id} title={s.props.find((p) => p.id === r.propId)?.name ?? ''} sub={status}
                subTone={r.paid ? undefined : r.claimed ? 'teal' : late > 0 ? 'red' : 'amber'} right={<Amount n={r.amt} />} last={i === arr.length - 1}>
                {!r.paid ? <Link label={r.claimed ? 'Confirm received' : 'Mark received'} onPress={() => set(act.paid(r.id))} /> : null}
                {!r.paid || m === months[0] ? <Link label={r.paid ? 'Send thank-you' : `Remind on ${sc.channel}`} tone="grey" onPress={() => send(r)} /> : null}
              </Item>
            );
          })}
        </Fragment>
      ))}
      <Text style={{ color: C.mute, fontSize: 13, marginTop: 20 }}>Ghar Desk never collects or moves rent. Tax figures are a guide; confirm with your CA.</Text>
    </Screen>
  );
}
