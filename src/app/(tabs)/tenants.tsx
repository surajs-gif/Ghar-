import { router } from 'expo-router';
import { Fragment } from 'react';
import { Text } from 'react-native';
import { act } from '../../lib/actions';
import { dfmt, PIPE, useStore } from '../../lib/store';
import { C, inr } from '../../lib/theme';
import { Amount, Item, Link, Screen, Section } from '../../lib/ui';

const NEXT = ['Book visit', 'Verify', 'Agreement', 'Move in'];

export default function Tenants() {
  const { s, set } = useStore();
  const listed = s.props.filter((p) => p.status === 'listed');
  return (
    <Screen title="Tenants" sub="Find, verify and move in">
      {listed.map((p) => {
        const as = s.apps.filter((a) => a.propId === p.id).sort((a, b) => b.stage - a.stage);
        return (
          <Fragment key={p.id}>
            <Section title={`${p.name} · asking ${inr(p.rent)}`} />
            {as.length === 0 ? <Text style={{ color: C.mute, paddingVertical: 14 }}>No applicants yet.</Text> : null}
            {as.map((a, i) => (
              <Item key={a.id} title={a.name} sub={`${PIPE[a.stage]} · ${a.family} · offers ${inr(a.offer)}`} dot={a.stage >= 2 ? 'green' : 'grey'} last={i === as.length - 1}>
                <Link label={NEXT[a.stage]} onPress={() => (a.stage < 3 ? set(act.advance(a.id)) : router.push({ pathname: '/add-tenant', params: { prop: a.propId, phone: a.phone, rent: String(a.offer) } }))} />
                <Link label="Decline" tone="grey" onPress={() => set(act.decline(a.id))} />
              </Item>
            ))}
          </Fragment>
        );
      })}
      <Section title="Current tenants" action="Add tenant" onAction={() => router.push('/add-tenant')} />
      {s.tenants.map((t, i) => (
        <Item key={t.id} title={t.name} sub={!t.kyc ? 'KYC pending' : !t.police ? 'Police verification pending' : `${s.props.find((p) => p.id === t.propId)?.name} · to ${dfmt(t.end)}`}
          subTone={!t.kyc || !t.police ? 'amber' : undefined} right={<Amount n={t.rent} />} last={i === s.tenants.length - 1}>
          {!t.kyc ? <Link label="Mark KYC done" onPress={() => set(act.kyc(t.id))} /> : !t.police ? <Link label="Mark verified" onPress={() => set(act.police(t.id))} /> : null}
        </Item>
      ))}
      <Text style={{ color: C.mute, fontSize: 13, marginTop: 20 }}>You can only add tenants who have signed up on Ghar Desk as a tenant. They use the app free to raise repair requests and tell you when rent is paid.</Text>
    </Screen>
  );
}
