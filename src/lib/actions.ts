import { Account, addM, DB, pd, propLabel, Reminder, Rent, Status, today, uid, ymd } from './store';

export const remindKind = (s: { rent: Rent[] }, rentId: string): Reminder['kind'] => {
  const r = s.rent.find((x) => x.id === rentId);
  if (!r) return 'due';
  if (r.paid) return 'thanks';
  const due = r.month + '-05', t = today();
  return t < due ? 'before' : t === due ? 'due' : 'late';
};

const me = (s: DB) => s.accounts.find((a) => a.phone === s.session);

/** Only people who have already signed up as tenants can be added to a property. */
export function lookupTenant(db: DB, phone: string): { account?: Account; error?: string } {
  const a = db.accounts.find((x) => x.phone === phone);
  if (!a) return { error: 'No Ghar Desk account uses this number. Ask your tenant to download Ghar Desk and sign up as a tenant, then try again.' };
  if (a.role !== 'tenant') return { error: `${a.name} signed up as an owner, not a tenant. Only tenant accounts can be added.` };
  const t = db.tenants.find((x) => x.phone === phone);
  if (t) return { error: `${a.name} is already the tenant at another property.` };
  return { account: a };
}

export const act = {
  addProperty: (id: string, city: string, apartment: string, block: string, flat: string) => (s: DB) => {
    s.props.push({ id, owner: s.session, city, apartment: apartment.trim(), block: block.trim(), flat: flat.trim(), name: propLabel(apartment.trim(), block.trim(), flat.trim()), area: city, type: 'Apartment', rent: 0, status: 'vacant', caretaker: 'Ghar Desk field team', pending: true });
  },
  setStatus: (id: string, status: Status) => (s: DB) => { const p = s.props.find((x) => x.id === id); if (p) { p.status = status; p.pending = false; } },
  addTenant: (propId: string, account: Account, rent: number, deposit: number, start: string) => (s: DB) => {
    const p = s.props.find((x) => x.id === propId);
    if (!p) return;
    const e = pd(addM(start, 11)); e.setDate(e.getDate() - 1);
    const end = ymd(e);
    const t = { id: uid(), propId, name: account.name, phone: account.phone, start, end, rent, deposit, kyc: false, police: false };
    s.tenants.push(t);
    p.status = 'let'; p.rent = rent; p.pending = false;
    s.apps = s.apps.filter((a) => a.propId !== propId);
    // First rent falls on the next 5th: a tenant moving in on the 6th or later is not already late.
    const m = Number(start.slice(8, 10)) <= 5 ? start.slice(0, 7) : addM(start.slice(0, 8) + '01', 1).slice(0, 7);
    s.rent.push({ id: uid(), propId, tenantId: t.id, month: m, amt: rent, paid: false, paidOn: '', mode: '' });
  },
  paid: (id: string) => (s: DB) => { const r = s.rent.find((x) => x.id === id); if (r) Object.assign(r, { paid: true, paidOn: r.claimed || today(), mode: r.mode || 'UPI' }); },
  claim: (id: string) => (s: DB) => { const r = s.rent.find((x) => x.id === id); if (r) { r.claimed = today(); r.mode = 'UPI'; } },
  remind: (id: string) => (s: DB) => { s.msgs.push({ id: uid(), rentId: id, date: today(), channel: me(s)?.sched.channel ?? 'WhatsApp', kind: remindKind(s, id) }); },
  approve: (id: string) => (s: DB) => { const r = s.repairs.find((x) => x.id === id); if (r) r.stage = 2; },
  police: (id: string) => (s: DB) => { const t = s.tenants.find((x) => x.id === id); if (t) t.police = true; },
  kyc: (id: string) => (s: DB) => { const t = s.tenants.find((x) => x.id === id); if (t) t.kyc = true; },
  renew: (id: string) => (s: DB) => { const t = s.tenants.find((x) => x.id === id); if (t) { t.end = addM(t.end, 11); t.rent = Math.round((t.rent * 1.05) / 500) * 500; } },
  advance: (id: string) => (s: DB) => { const a = s.apps.find((x) => x.id === id); if (a && a.stage < 3) a.stage++; },
  decline: (id: string) => (s: DB) => { s.apps = s.apps.filter((a) => a.id !== id); },
  stage: (id: string) => (s: DB) => { const r = s.repairs.find((x) => x.id === id); if (r && r.stage < 4) { r.stage++; if (r.stage === 4) r.done = today(); } },
  reject: (id: string) => (s: DB) => { const r = s.repairs.find((x) => x.id === id); if (r) Object.assign(r, { stage: 0, vendor: '', quote: 0 }); },
  list: (id: string) => (s: DB) => { const p = s.props.find((x) => x.id === id); if (p) p.status = 'listed'; },
};
