// The Calendar's table is copied from Nayrouz Studio's site (scripts/sync-church-year.mjs), where it is checked.
// These tests check the copy again on their own, with their own arithmetic: every Coptic date from its
// Gregorian date, and Pascha and the days hung on it from the Julian computus. A hand edit to
// texts/church-year.json that breaks a date fails here.
import { describe, expect, it } from 'vitest';

import {
  addDays,
  byMonth,
  CHURCH_YEAR,
  type ChurchSeason,
  dayOn,
  daysBetween,
  fromToday,
  localDay,
  LOOKAHEAD,
  nextDay,
  seasonOn,
  shortDate,
  tableEnded,
} from '@/lib/churchYear';

const MONTHS = ['Tout', 'Baba', 'Hatour', 'Kiahk', 'Toba', 'Amshir', 'Baramhat', 'Baramouda', 'Bashans', 'Paona',
  'Abib', 'Mesra', 'Nasie'];
const GREGORIAN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September',
  'October', 'November', 'December'];

/** 1 Tout of a Coptic year: Sep 11, or Sep 12 before a Gregorian leap year (1900–2099). */
function nayrouz(copticYear: number): string {
  const y = copticYear + 283;
  const next = y + 1;
  const leap = next % 4 === 0 && (next % 100 !== 0 || next % 400 === 0);
  return `${y}-09-${leap ? 12 : 11}`;
}

function coptic(day: string): string {
  const y = Number(day.slice(0, 4));
  const cy = day >= nayrouz(y - 283) ? y - 283 : y - 284;
  const n = daysBetween(nayrouz(cy), day);
  return `${MONTHS[Math.floor(n / 30)]} ${(n % 30) + 1}`;
}

/** Orthodox Pascha (Meeus's Julian computus, +13 days to the Gregorian calendar, 1900–2099). */
function pascha(year: number): string {
  const a = year % 4, b = year % 7, c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31);
  const day = ((d + e + 114) % 31) + 1;
  return addDays(`${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`, 13);
}

const { days, seasons, year } = CHURCH_YEAR;
const named = (name: string) => days.find((d) => d.name === name)?.date;

describe('the table', () => {
  it('is version 1 for the year it says', () => {
    expect(CHURCH_YEAR.version).toBe(1);
    expect(days.every((d) => d.date.startsWith(String(year)))).toBe(true);
  });

  it('lists days in order, once each, with known kinds', () => {
    const dates = days.map((d) => d.date);
    expect(dates).toEqual([...dates].sort());
    expect(new Set(dates).size).toBe(dates.length);
    const kinds = new Set(['Major feast', 'Minor feast', 'Feast', 'Fast', 'Holy Week', 'Season']);
    expect(days.filter((d) => !kinds.has(d.kind))).toEqual([]);
  });

  it.each(days.map((d) => [d.date, d.name, d.coptic]))('%s %s is %s', (date, _name, label) => {
    expect(coptic(date)).toBe(label);
  });

  it('puts Pascha and the days hung on it where the computus does', () => {
    const p = pascha(year);
    expect(named('Pascha, the Feast of the Resurrection')).toBe(p);
    const offsets: Record<string, number> = {
      "Jonah's Fast begins": -69,
      "Jonah's Pascha": -66,
      'Great Lent begins': -55,
      'Lazarus Saturday': -8,
      'Palm Sunday': -7,
      'Covenant Thursday': -3,
      'Good Friday': -2,
      'Joyous Saturday': -1,
      'Thomas Sunday': 7,
      'The Ascension': 39,
      Pentecost: 49,
      "The Apostles' Fast begins": 50,
    };
    for (const [name, n] of Object.entries(offsets)) expect([name, named(name)]).toEqual([name, addDays(p, n)]);
  });

  it('keeps each fixed feast on its Coptic date', () => {
    // Pinned by name, so a feast moved with a matching (wrong) Coptic label still fails.
    const fixed: Record<string, string> = {
      'Paramoun of the Nativity': 'Kiahk 28',
      'The Nativity of Christ': 'Kiahk 29',
      'The Circumcision': 'Toba 6',
      'Paramoun of Theophany': 'Toba 10',
      Theophany: 'Toba 11',
      'The Wedding at Cana': 'Toba 13',
      'The Entrance of the Lord into the Temple': 'Amshir 8',
      'The Annunciation': 'Baramhat 29',
      'The Entry of the Lord into Egypt': 'Bashans 24',
      'The Feast of the Apostles Peter and Paul': 'Abib 5',
      'The Fast of the Virgin Mary begins': 'Mesra 1',
      'The Transfiguration': 'Mesra 13',
      'The Assumption of the Virgin Mary': 'Mesra 16',
      'Nayrouz, the Coptic New Year': 'Tout 1',
      'The Feast of the Cross': 'Tout 17',
      'The Nativity Fast begins': 'Hatour 16',
      'The month of Kiahk begins': 'Kiahk 1',
    };
    for (const [name, label] of Object.entries(fixed)) {
      const date = named(name);
      expect([name, date && coptic(date)]).toEqual([name, label]);
    }
  });

  it('starts and ends every season on a listed day (or a checked edge outside the year)', () => {
    // The two edges outside the year: the 2026 Nativity Fast's first day and the 2027 one's last.
    const edges: Record<string, string> = { [`${year - 1}-11-25`]: 'Hatour 16', [`${year + 1}-01-06`]: 'Kiahk 27' };
    for (const [date, label] of Object.entries(edges)) expect(coptic(date)).toBe(label);
    const known = new Set([...days.map((d) => d.date), ...Object.keys(edges)]);
    for (const s of seasons) expect([s.name, known.has(s.start), known.has(s.end)]).toEqual([s.name, true, true]);
  });

  it('has the seven major feasts of the Lord', () => {
    expect(days.filter((d) => d.kind === 'Major feast').map((d) => d.name)).toEqual([
      'The Nativity of Christ',
      'Theophany',
      'The Annunciation',
      'Palm Sunday',
      'Pascha, the Feast of the Resurrection',
      'The Ascension',
      'Pentecost',
    ]);
  });

  it('has seasons in order that never overlap, each saying its own dates', () => {
    seasons.forEach((s, i) => {
      expect(s.start <= s.end).toBe(true);
      if (i) expect(seasons[i - 1].end < s.start).toBe(true);
      const [a, b] = [s.start, s.end].map((d) => [GREGORIAN[Number(d.slice(5, 7)) - 1], Number(d.slice(8))] as const);
      expect(s.when).toBe(a[0] === b[0] ? `${a[0]} ${a[1]} to ${b[1]}` : `${a[0]} ${a[1]} to ${b[0]} ${b[1]}`);
    });
  });

  it('carries no shop link (the app is not a storefront)', () => {
    expect(JSON.stringify(CHURCH_YEAR)).not.toMatch(/etsy|https?:/i);
  });
});

describe('picking the season', () => {
  const S: ChurchSeason[] = [
    { start: '2027-02-22', end: '2027-02-25', name: 'A', when: '', line: '' },
    { start: '2027-03-08', end: '2027-05-01', name: 'B', when: '', line: '' },
  ];

  it('is the season a day falls in, from its first day to its last', () => {
    expect(seasonOn('2027-02-22', S)).toEqual({ season: S[0], state: 'now' });
    expect(seasonOn('2027-02-25', S)).toEqual({ season: S[0], state: 'now' });
    expect(seasonOn('2027-05-01', S)).toEqual({ season: S[1], state: 'now' });
  });

  it('is the next season when it starts within the lookahead, else none', () => {
    expect(seasonOn('2027-02-26', S)).toEqual({ season: S[1], state: 'next' });
    expect(seasonOn(addDays('2027-02-22', -LOOKAHEAD), S)?.state).toBe('next');
    expect(seasonOn(addDays('2027-02-22', -LOOKAHEAD - 1), S)).toBeNull();
    expect(seasonOn('2027-05-02', S)).toBeNull();
  });

  it('finds today\'s day and the next one', () => {
    expect(dayOn('2027-01-07')?.name).toBe('The Nativity of Christ');
    expect(dayOn('2027-01-08')).toBeNull();
    expect(nextDay('2027-01-07')?.name).toBe('The Circumcision');
    expect(nextDay('2026-12-03')?.name).toBe('Paramoun of the Nativity');
    expect(nextDay('2027-12-31')).toBeNull();
  });

  it('knows when the table has run out', () => {
    expect(tableEnded('2027-12-31')).toBe(false);
    expect(tableEnded(addDays(seasons.at(-1)!.end, 1))).toBe(true);
  });
});

describe('dates', () => {
  it('counts days across a daylight-saving change and a year end', () => {
    expect(daysBetween('2027-03-13', '2027-03-15')).toBe(2);
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });

  it('writes dates as the screen shows them', () => {
    expect(shortDate('2027-01-07')).toBe('Thu, Jan 7');
    expect(shortDate('2027-05-02')).toBe('Sun, May 2');
    expect(fromToday('2027-01-06', '2027-01-07')).toBe('tomorrow');
    expect(fromToday('2027-01-07', '2027-01-07')).toBe('today');
    expect(fromToday('2027-01-07', '2027-01-19')).toBe('in 12 days');
  });

  it('takes the local calendar day, not the UTC one', () => {
    expect(localDay(new Date(2027, 0, 7, 23, 59))).toBe('2027-01-07');
    expect(localDay(new Date(2027, 0, 7, 0, 0))).toBe('2027-01-07');
  });

  it('groups the days by month', () => {
    const months = byMonth();
    expect(months[0]).toMatchObject({ key: `${year}-01`, title: `January ${year}` });
    expect(months.flatMap((m) => m.days)).toEqual(days);
  });
});
