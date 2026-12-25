import type { Branch } from '@/data/branches';

const beirut = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Beirut', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

/** Minutes since midnight in Beirut, wherever the visitor is. */
export function beirutMinutes(now: Date) {
  const [h, m] = beirut.format(now).split(':').map(Number);
  return h * 60 + m;
}

/** Today's date in Beirut as yyyy-mm-dd, for the pickup date field. */
export const beirutToday = (now: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Beirut', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

export const clock = (h: number) => `${h % 12 || 12}${h < 12 ? 'am' : 'pm'}`;
export const hoursText = (b: Branch) => `${clock(b.opens)} to ${clock(b.closes)}`;

export function status(b: Branch, now: Date) {
  const m = beirutMinutes(now);
  const open = m >= b.opens * 60 && m < b.closes * 60;
  return { open, text: open ? `Open until ${clock(b.closes)}` : `Opens at ${clock(b.opens)}` };
}
