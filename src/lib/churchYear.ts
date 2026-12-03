// The Calendar tab's feasts and fasts. The table is Nayrouz Studio's (nayrouz-studio-site's church_year.py, which
// checks every date against its Coptic date or its distance from Pascha, and was checked against copticchurch.net);
// texts/church-year.json is a copy kept by scripts/sync-church-year.mjs. Never edit the copy: churchYear.test.ts
// re-derives every Coptic date on its own, so a hand edit that breaks one fails CI.
//
// Every date is a local calendar day as 'YYYY-MM-DD', compared as a string (zero-padded, so string order is date
// order). Day arithmetic goes through UTC so no time zone or daylight-saving change can shift a day.
import DATA_JSON from '../../texts/church-year.json';

export type DayKind = 'Major feast' | 'Minor feast' | 'Feast' | 'Fast' | 'Holy Week' | 'Season';

export interface ChurchDay {
  date: string;
  name: string;
  kind: DayKind;
  /** e.g. "Kiahk 29" */
  coptic: string;
  note: string;
}

export interface ChurchSeason {
  start: string;
  end: string;
  name: string;
  /** e.g. "November 25 to January 6" */
  when: string;
  line: string;
}

export interface ChurchYear {
  version: 1;
  year: number;
  checked: string;
  days: ChurchDay[];
  seasons: ChurchSeason[];
}

export const CHURCH_YEAR = DATA_JSON as ChurchYear;

/** A season starting within this many days shows as "Coming up", as on nayrouzstudio.com. */
export const LOOKAHEAD = 30;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October',
  'November', 'December'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const pad = (n: number) => String(n).padStart(2, '0');

/** The local calendar day of a Date, as 'YYYY-MM-DD'. */
export function localDay(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function utc(day: string): number {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function addDays(day: string, n: number): string {
  const d = new Date(utc(day) + n * 86_400_000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

/** Whole days from `a` to `b` (negative when `b` is earlier). */
export function daysBetween(a: string, b: string): number {
  return Math.round((utc(b) - utc(a)) / 86_400_000);
}

/** "Thu, Jan 7" */
export function shortDate(day: string): string {
  const d = new Date(utc(day));
  return `${WEEKDAYS[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()].slice(0, 3)} ${d.getUTCDate()}`;
}

/** "today", "tomorrow", "in 12 days" */
export function fromToday(today: string, day: string): string {
  const n = daysBetween(today, day);
  if (n === 0) return 'today';
  if (n === 1) return 'tomorrow';
  return n > 1 ? `in ${n} days` : `${-n} days ago`;
}

/** The season `today` falls in, else the next one if it starts within LOOKAHEAD days, else null. */
export function seasonOn(
  today: string,
  seasons: ChurchSeason[] = CHURCH_YEAR.seasons,
): { season: ChurchSeason; state: 'now' | 'next' } | null {
  const now = seasons.find((s) => s.start <= today && today <= s.end);
  if (now) return { season: now, state: 'now' };
  const soon = addDays(today, LOOKAHEAD);
  const next = seasons.find((s) => today < s.start && s.start <= soon);
  return next ? { season: next, state: 'next' } : null;
}

/** The listed day falling on `today`, if any. */
export function dayOn(today: string, days: ChurchDay[] = CHURCH_YEAR.days): ChurchDay | null {
  return days.find((d) => d.date === today) ?? null;
}

/** The first listed day after `today`, if any. */
export function nextDay(today: string, days: ChurchDay[] = CHURCH_YEAR.days): ChurchDay | null {
  return days.find((d) => d.date > today) ?? null;
}

/** True once `today` is past every date the table holds: the next year's table is due. */
export function tableEnded(today: string, year: ChurchYear = CHURCH_YEAR): boolean {
  const last = [...year.days.map((d) => d.date), ...year.seasons.map((s) => s.end)].sort().at(-1) ?? '';
  return today > last;
}

/** The days grouped by month, in order: [{ key: '2027-01', title: 'January 2027', days }]. */
export function byMonth(days: ChurchDay[] = CHURCH_YEAR.days): { key: string; title: string; days: ChurchDay[] }[] {
  const out: { key: string; title: string; days: ChurchDay[] }[] = [];
  for (const day of days) {
    const key = day.date.slice(0, 7);
    if (out.at(-1)?.key !== key) {
      out.push({ key, title: `${MONTHS[Number(key.slice(5)) - 1]} ${key.slice(0, 4)}`, days: [] });
    }
    out.at(-1)!.days.push(day);
  }
  return out;
}
