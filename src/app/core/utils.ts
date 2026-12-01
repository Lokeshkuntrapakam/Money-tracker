import { Bar } from './models';

export const pad = (n: number) => String(n).padStart(2, '0');
export const ym = (d: Date) => d.getFullYear() + '-' + pad(d.getMonth() + 1);
export const nowLocal = () => { const d = new Date(); return ym(d) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
export const uid = () => Math.random().toString(36).slice(2, 9);
export const sum = <T,>(a: T[], f: (x: T) => number) => a.reduce((s, x) => s + f(x), 0);
export const monthLabel = (m: string) => new Date(m + '-01T00:00').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
export const toBars = (m: Map<string, number>): Bar[] => {
  const l = [...m].sort((a, b) => b[1] - a[1]); const mx = l[0]?.[1] || 1;
  return l.map(([k, v]) => ({ k, v, p: (v / mx) * 100 }));
};
export const daysUntilDay = (day: number) => {
  const t = new Date(), T = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  let x = new Date(T.getFullYear(), T.getMonth(), day); if (x < T) x = new Date(T.getFullYear(), T.getMonth() + 1, day);
  return Math.round((x.getTime() - T.getTime()) / 864e5);
};
