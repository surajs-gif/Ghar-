export const C = {
  bg: '#ffffff',
  faint: '#f5f6f7',
  soft: '#f5f6f7',
  ink: '#111418',
  mute: '#6b7280',
  line: '#eceef0',
  pea: '#0f6e7f',
  peaSoft: '#e7f2f4',
  mari: '#a86a00',
  mariSoft: '#fdf4e3',
  red: '#c2361f',
  redSoft: '#fcebe8',
  ok: '#1f7a4d',
  okSoft: '#e8f4ee',
};

export const inr = (n: number) =>
  '₹' + Math.round(n || 0).toLocaleString('en-IN');

export const RATE: Record<string, number> = { USD: 88.4, GBP: 112.6, AED: 24.1, CAD: 63.2, SGD: 66.8, AUD: 57.9 };
export const SYM: Record<string, string> = { USD: '$', GBP: '£', AED: 'AED ', CAD: 'C$', SGD: 'S$', AUD: 'A$' };
export const fx = (n: number, cur: string) =>
  cur === 'INR' || !RATE[cur] ? '' : `≈ ${SYM[cur]}${Math.round(n / RATE[cur]).toLocaleString('en-US')}`;

export const TDS = 0.312;
