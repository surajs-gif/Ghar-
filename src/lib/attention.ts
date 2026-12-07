import { days, dfmt, mname, nextInsp, State, thisMonth, today } from './store';

import { inr } from './theme';

export type Item = { tone: 'red' | 'amber' | 'teal'; title: string; sub: string; act: string; do: string; id: string };

export function attention(s: State): Item[] {
  const T = today(), out: Item[] = [];
  const P = (id: string) => s.props.find((p) => p.id === id)?.name ?? '';
  s.rent.filter((r) => !r.paid && r.claimed).forEach((r) => out.push({ tone: 'teal', title: 'Tenant says rent is paid', sub: `${P(r.propId)} · ${inr(r.amt)} · ${dfmt(r.claimed)}`, act: 'Confirm', do: 'paid', id: r.id }));
  s.rent.filter((r) => !r.paid && !r.claimed && r.month <= thisMonth()).forEach((r) => {
    const late = days(r.month + '-05', T);
    if (late > 0) out.push({ tone: 'red', title: `Rent ${late} day${late > 1 ? 's' : ''} late`, sub: `${P(r.propId)} · ${mname(r.month)} · ${inr(r.amt)}`, act: 'Remind', do: 'remind', id: r.id });
  });
  s.repairs.filter((r) => r.stage === 0 && r.by === 'Tenant').forEach((r) => out.push({ tone: 'amber', title: `New request: ${r.title}`, sub: `${P(r.propId)} · from tenant`, act: 'Open', do: 'repair', id: r.id }));
  s.repairs.filter((r) => r.stage === 1).forEach((r) => out.push({ tone: 'amber', title: `Approve quote: ${r.title}`, sub: `${P(r.propId)} · ${inr(r.quote)}`, act: 'Review', do: 'repair', id: r.id }));
  s.props.filter((p) => p.status !== 'let').forEach((p) => {
    const n = nextInsp(s, p), d = days(T, n.due);
    if (d <= 7) out.push({ tone: d < 0 ? 'red' : 'teal', title: d < 0 ? `Visit overdue ${-d} day${d < -1 ? 's' : ''}` : d === 0 ? 'Visit due today' : `Visit due in ${d} day${d > 1 ? 's' : ''}`, sub: p.name, act: 'Record', do: 'inspect', id: p.id });
  });
  s.tenants.forEach((t) => { const d = days(T, t.end); if (d <= 60) out.push({ tone: 'teal', title: `Lease ends in ${d} days`, sub: `${t.name} · ${P(t.propId)}`, act: 'Renew', do: 'renew', id: t.id }); });
  s.props.filter((p) => p.pending).forEach((p) => out.push({ tone: 'teal', title: 'Add your tenant', sub: p.name, act: 'Add tenant', do: 'addTenant', id: p.id }));
  s.tenants.filter((t) => !t.police).forEach((t) => out.push({ tone: 'amber', title: 'Police verification pending', sub: t.name, act: 'Done', do: 'police', id: t.id }));
  return out;
}
