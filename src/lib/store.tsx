import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type Role = 'owner' | 'tenant';
export type Status = 'let' | 'listed' | 'vacant';
export type Schedule = { before: number; onDay: boolean; after: number; channel: 'WhatsApp' | 'SMS' | 'Email' };
export type Sub = { active: boolean; since: string; renews: string };
export type Account = { phone: string; name: string; country: string; role: Role; created: string; nri: boolean; cur: string; sched: Schedule; sub: Sub };
export type Property = { id: string; owner: string; city: string; apartment: string; block: string; flat: string; name: string; area: string; type: string; rent: number; status: Status; caretaker: string; pending?: boolean };
export type Tenant = { id: string; propId: string; name: string; phone: string; start: string; end: string; rent: number; deposit: number; kyc: boolean; police: boolean };
export type Rent = { id: string; propId: string; tenantId: string; month: string; amt: number; paid: boolean; paidOn: string; mode: string; claimed?: string };
export type Repair = { id: string; propId: string; title: string; cat: string; stage: number; vendor: string; quote: number; raised: string; prio: 'Normal' | 'High'; by: string; desc?: string; before?: string[]; after?: string[]; done?: string };
export type Inspection = { id: string; propId: string; date: string; by: string; res: Record<string, 'ok' | 'issue'>; notes: string };
export type Applicant = { id: string; propId: string; name: string; phone: string; job: string; family: string; offer: number; stage: number };
export type Reminder = { id: string; rentId: string; date: string; channel: string; kind: 'before' | 'due' | 'late' | 'thanks' };

/** Everything on the "server". In the demo it lives on this device. */
export type DB = { accounts: Account[]; session: string; props: Property[]; tenants: Tenant[]; rent: Rent[]; repairs: Repair[]; insp: Inspection[]; apps: Applicant[]; msgs: Reminder[] };
/** What the signed-in person can see. */
export type State = {
  me?: Account; phone: string; role: Role; nri: boolean; cur: string; sched: Schedule; sub: Sub; tenancy?: Tenant;
  props: Property[]; tenants: Tenant[]; rent: Rent[]; repairs: Repair[]; insp: Inspection[]; apps: Applicant[]; msgs: Reminder[];
};

export const PRICE = '$7.50';
export const STAGES = ['Reported', 'Quoted', 'Approved', 'In progress', 'Done'];
export const PIPE = ['Enquiry', 'Site visit', 'Verified', 'Agreement'];
export const CHECK = ['Locks, doors and windows secure', 'No water leakage or seepage', 'Electrical: MCB, switches, earthing', 'No pests or termites', 'Taps run, drains clear', 'Meter readings noted', 'Society maintenance dues paid', 'Mail, notices and bills collected', 'Photos of every room'];

const p2 = (n: number) => String(n).padStart(2, '0');
export const ymd = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const pd = (s: string) => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c || 1); };
export const today = () => ymd(new Date());
export const thisMonth = () => today().slice(0, 7);
export const addM = (s: string, n: number) => { const d = pd(s); return ymd(new Date(d.getFullYear(), d.getMonth() + n, d.getDate())); };
export const days = (a: string, b: string) => Math.round((pd(b).getTime() - pd(a).getTime()) / 864e5);
export const mname = (m: string) => pd(m + '-01').toLocaleDateString('en-IN', { month: 'short' });
export const dfmt = (s?: string) => (s ? pd(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
export const lastMonths = (n: number) => { const d = new Date(); return Array.from({ length: n }, (_, i) => ymd(new Date(d.getFullYear(), d.getMonth() - (n - 1 - i), 1)).slice(0, 7)); };
export const uid = () => Math.random().toString(36).slice(2, 9);

// Phones are stored as +<country code><digits>, e.g. +919820067890.
export const DIAL: [string, string][] = [['+91', 'India'], ['+1', 'US / Canada'], ['+44', 'UK'], ['+971', 'UAE'], ['+65', 'Singapore'], ['+61', 'Australia'], ['+966', 'Saudi Arabia'], ['+974', 'Qatar'], ['+965', 'Kuwait'], ['+968', 'Oman'], ['+973', 'Bahrain'], ['+49', 'Germany'], ['+64', 'New Zealand']];
export const normPhone = (code: string, num: string) => code + num.replace(/\D/g, '').replace(/^0+/, '');
export const fmtPhone = (p: string) => {
  const c = [...DIAL].map((d) => d[0]).sort((a, b) => b.length - a.length).find((d) => p.startsWith(d));
  if (!c) return p;
  const r = p.slice(c.length);
  return c === '+91' && r.length === 10 ? `${c} ${r.slice(0, 5)} ${r.slice(5)}` : c === '+1' && r.length === 10 ? `${c} ${r.slice(0, 3)} ${r.slice(3, 6)} ${r.slice(6)}` : `${c} ${r}`;
};
export const propLabel = (apartment: string, block: string, flat: string) =>
  [/^\d/.test(flat) ? `Flat ${flat}` : flat, block, apartment].filter((x) => x && x.trim()).join(', ');

const CUR: Record<string, string> = { 'United States': 'USD', Canada: 'CAD', 'United Kingdom': 'GBP', UAE: 'AED', Singapore: 'SGD', Australia: 'AUD', 'New Zealand': 'NZD' };
export const makeAccount = (phone: string, name: string, country: string, role: Role): Account => ({
  phone, name, country, role, created: today(), nri: country !== 'India', cur: CUR[country] ?? 'INR',
  sched: { before: 3, onDay: true, after: 2, channel: 'WhatsApp' }, sub: { active: false, since: '', renews: '' },
});

export const DEMO = { owner: '+14155550142', tenant: '+919820067890', free: '+919900011223' };

export function seed(): DB {
  const T = today(), M = thisMonth();
  const O = DEMO.owner;
  const owner = { ...makeAccount(O, 'Arjun Nair', 'United States', 'owner'), sub: { active: true, since: addM(T, -5), renews: addM(T, 1).slice(0, 8) + '01' } };
  const accounts: Account[] = [
    owner,
    makeAccount('+919845012345', 'Ananya Rao', 'India', 'tenant'),
    makeAccount(DEMO.tenant, 'Kunal Mehta', 'India', 'tenant'),
    makeAccount(DEMO.free, 'Rohit Sharma', 'India', 'tenant'),
    makeAccount('+919811122334', 'Sandeep Reddy', 'India', 'tenant'),
  ];
  const P = (id: string, city: string, apartment: string, block: string, flat: string, rent: number, status: Status, caretaker: string, type = 'Apartment'): Property =>
    ({ id, owner: O, city, apartment, block, flat, name: propLabel(apartment, block, flat), area: city, type, rent, status, caretaker });
  const props: Property[] = [
    P('p1', 'Bengaluru', 'Prestige Lakeside Habitat', 'Block C', '1204', 38000, 'let', 'Ravi, society manager'),
    P('p2', 'Mumbai', 'Hiranandani Gardens', 'Eden Tower', '701', 72000, 'let', 'Ghar Desk field team'),
    P('p3', 'Hyderabad', 'Palm Meadows', '', 'Villa 14', 55000, 'listed', 'Ghar Desk field team', 'Villa'),
    P('p4', 'Pune', 'Marvel Edge, Kalyani Nagar', 'Block A', '302', 24000, 'vacant', 'Cousin, Amit'),
    P('p5', 'Thrissur', 'Sreevalsam, Poonkunnam', '', 'Independent house', 0, 'vacant', 'Ghar Desk field team', 'House'),
  ];
  const tenants: Tenant[] = [
    { id: 't1', propId: 'p1', name: 'Ananya Rao', phone: '+919845012345', start: '2026-03-01', end: '2027-01-31', rent: 38000, deposit: 150000, kyc: true, police: true },
    { id: 't2', propId: 'p2', name: 'Kunal Mehta', phone: DEMO.tenant, start: '2025-09-01', end: '2027-08-31', rent: 72000, deposit: 400000, kyc: true, police: false },
  ];
  const rent: Rent[] = [];
  const ms = lastMonths(6);
  ms.forEach((m) => {
    rent.push({ id: uid(), propId: 'p1', tenantId: 't1', month: m, amt: 38000, paid: true, paidOn: m + (m === M ? '-02' : '-04'), mode: 'UPI' });
    rent.push({ id: uid(), propId: 'p2', tenantId: 't2', month: m, amt: 72000, paid: m !== M, paidOn: m === M ? '' : m + (m === ms[3] ? '-14' : '-05'), mode: 'NEFT' });
  });
  const ok = (bad: number[]) => Object.fromEntries(CHECK.map((c, i) => [c, bad.includes(i) ? 'issue' : 'ok'])) as Record<string, 'ok' | 'issue'>;
  const prev = addM(T, -1).slice(0, 8);
  return {
    accounts, session: '', props, tenants, rent,
    repairs: [
      { id: 'r1', propId: 'p2', title: 'Tap leaking', desc: 'Bathroom basin tap drips all night and the wall behind it has a damp patch.', cat: 'Plumbing', stage: 1, vendor: 'Shree Plumbing Works', quote: 4800, raised: T, prio: 'High', by: 'Tenant' },
      { id: 'r2', propId: 'p1', title: 'Chimney or hob', desc: 'Kitchen chimney does not switch on at all.', cat: 'Appliances', stage: 0, vendor: '', quote: 0, raised: T, prio: 'Normal', by: 'Tenant' },
      { id: 'r3', propId: 'p5', title: 'Roof or terrace leak', desc: 'Roof tiles displaced after the monsoon.', cat: 'Walls and paint', stage: 2, vendor: 'K. Varghese & Sons', quote: 26500, raised: addM(T, -1), prio: 'High', by: 'Inspection' },
      { id: 'r4', propId: 'p3', title: 'Repaint living room and bedrooms', cat: 'Walls and paint', stage: 3, vendor: 'Colour Craft Hyderabad', quote: 42000, raised: addM(T, -1), prio: 'Normal', by: 'Owner' },
      { id: 'r5', propId: 'p1', title: 'AC service, both split units', cat: 'Appliances', stage: 4, done: addM(T, -2), vendor: 'CoolCare Services', quote: 1800, raised: addM(T, -2), prio: 'Normal', by: 'Owner' },
    ],
    insp: [
      { id: uid(), propId: 'p4', date: prev + '02', res: ok([]), notes: 'All fine. Paid November maintenance ₹3,200.', by: 'Amit' },
      { id: uid(), propId: 'p5', date: prev + '09', res: ok([1, 3]), notes: 'Roof leak in back bedroom, termite trail near kitchen door.', by: 'Field team' },
      { id: uid(), propId: 'p3', date: prev + '20', res: ok([]), notes: 'Painting started. Garden needs a trim before visits.', by: 'Field team' },
    ],
    apps: [
      { id: 'a1', propId: 'p3', name: 'Sandeep Reddy', phone: '+919811122334', job: 'Engineering manager, Microsoft', family: 'Family of 4', offer: 55000, stage: 2 },
      { id: 'a2', propId: 'p3', name: 'Farah Khan', phone: '+919876501234', job: 'Doctor, Apollo Hospitals', family: 'Couple', offer: 53000, stage: 1 },
      { id: 'a3', propId: 'p3', name: 'Vikram Iyer', phone: '+919845098765', job: 'Founder, fintech startup', family: 'Single', offer: 50000, stage: 0 },
    ],
    msgs: [
      { id: uid(), rentId: rent.find((r) => r.propId === 'p2' && r.month === M)!.id, date: T.slice(0, 8) + '02', channel: 'WhatsApp', kind: 'before' },
      { id: uid(), rentId: rent.find((r) => r.propId === 'p1' && r.month === M)!.id, date: T.slice(0, 8) + '02', channel: 'WhatsApp', kind: 'before' },
    ],
  };
}

const EMPTY_SCHED: Schedule = { before: 3, onDay: true, after: 2, channel: 'WhatsApp' };
export function view(db: DB): State {
  const me = db.accounts.find((a) => a.phone === db.session);
  const base = { me, phone: db.session, role: me?.role ?? 'owner', nri: me?.nri ?? false, cur: me?.cur ?? 'INR', sched: me?.sched ?? EMPTY_SCHED, sub: me?.sub ?? { active: false, since: '', renews: '' } } as const;
  if (!me) return { ...base, props: [], tenants: [], rent: [], repairs: [], insp: [], apps: [], msgs: [] };
  let ids: Set<string>;
  let tenancy: Tenant | undefined;
  if (me.role === 'owner') ids = new Set(db.props.filter((p) => p.owner === me.phone).map((p) => p.id));
  else { tenancy = db.tenants.find((t) => t.phone === me.phone); ids = new Set(tenancy ? [tenancy.propId] : []); }
  const rent = db.rent.filter((r) => ids.has(r.propId) && (me.role === 'owner' || r.tenantId === tenancy?.id));
  const rids = new Set(rent.map((r) => r.id));
  return {
    ...base, tenancy,
    props: db.props.filter((p) => ids.has(p.id)),
    tenants: db.tenants.filter((t) => ids.has(t.propId)),
    rent, repairs: db.repairs.filter((r) => ids.has(r.propId)),
    insp: db.insp.filter((i) => ids.has(i.propId)),
    apps: me.role === 'owner' ? db.apps.filter((a) => ids.has(a.propId)) : [],
    msgs: db.msgs.filter((m) => rids.has(m.rentId)),
  };
}

export function nextInsp(s: { insp: Inspection[] }, p: Property) {
  const last = s.insp.filter((i) => i.propId === p.id).sort((a, b) => b.date.localeCompare(a.date))[0];
  return { last, due: last ? addM(last.date, 1) : today() };
}

/** Where a signed-in person should land. */
export function homeRoute(db: DB): '/login' | '/paywall' | '/add-property' | '/' | '/my-home' {
  const me = db.accounts.find((a) => a.phone === db.session);
  if (!me) return '/login';
  if (me.role === 'tenant') return '/my-home';
  if (!me.sub.active) return '/paywall';
  if (!db.props.some((p) => p.owner === me.phone)) return '/add-property';
  return '/';
}

type Ctx = {
  s: State; db: DB;
  set: (f: (db: DB) => DB | void) => void;
  setMe: (f: (a: Account) => void) => void;
  reset: () => void;
};
const C = createContext<Ctx | null>(null);
const KEY = 'ghardesk-v4';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<DB>(seed);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => { if (v) { try { setDb({ ...seed(), ...JSON.parse(v) }); } catch {} } }).catch(() => {}).finally(() => setReady(true));
  }, []);
  useEffect(() => { if (ready) AsyncStorage.setItem(KEY, JSON.stringify(db)).catch(() => {}); }, [db, ready]);
  const v = useMemo<Ctx>(() => {
    const set = (f: (db: DB) => DB | void) => setDb((x) => { const c = structuredClone(x); return f(c) || c; });
    return {
      s: view(db), db, set,
      setMe: (f) => set((x) => { const a = x.accounts.find((q) => q.phone === x.session); if (a) f(a); }),
      reset: () => setDb(seed()),
    };
  }, [db]);
  if (!ready) return null;
  return <C.Provider value={v}>{children}</C.Provider>;
}

export const useStore = () => {
  const c = useContext(C);
  if (!c) throw new Error('StoreProvider missing');
  return c;
};
