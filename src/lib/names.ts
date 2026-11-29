// Names → Coptic letters, the reverse direction of translit.ts.
//
// Two ways a name gets its Coptic spelling:
//   1. The church's spelling, from texts/names.json: saints' and Bible names,
//      each with its source. An entry counts only once it has been checked
//      against the church's texts (`checked: true`; texts/names-review.md says
//      how); until then it is treated as absent, so the app can never present an
//      unchecked spelling as the church's.
//   2. Spelled by sound, letter by letter (`soundSpell`), for every other name.
//      Each rule picks the letter the engine reads back as that sound, so a
//      sound spelling read through translit.ts gives many names back (the tests
//      pin which, and CLAUDE.md lists where it can't).
//
// Nayrouz Studio's printed keepsakes use this same list and rules, through the
// Python twin (scripts/reference/coptic_names.py, held identical by
// names-parity.test.ts), so a free preview and a print agree.

import names from '../../texts/names.json';

import { ALPHABET } from './alphabet';

export interface NameEntry {
  name: string;
  also: string[];
  /** null while no church text gives a spelling (the app spells the name by sound) */
  coptic: string | null;
  for: string;
  source: string;
  checked: boolean;
  /**
   * "greek" for a saint's name no church text spells, written as its Greek spelling gives it (the app says
   * "From the Greek", never "Church spelling"). Absent means a church text or the Bohairic New Testament gives it.
   */
  basis?: 'church' | 'greek';
}

export const NAMES: NameEntry[] = names as NameEntry[];

/**
 * Whether the list has been reviewed: at least one spelling checked and none
 * still waiting. The Names tab stays out of the published
 * app until then (dev builds always show it).
 */
export function listReviewed(list: NameEntry[] = NAMES): boolean {
  const spelled = list.filter((e) => e.coptic !== null);
  return spelled.length > 0 && spelled.every((e) => e.checked);
}

/**
 * Where "Order it printed" goes: the shop's Coptic Name Keepsakes section (the ornament and the print, published Nov 29
 * 2026). The shop's own address, so Etsy counts the visit as seller-driven (Share & Save: it redirects with
 * etsrc=sdt). null would hide the link.
 */
export const ORDER_URL: string | null = 'https://nayrouzstudio.etsy.com/?section_id=61724018';

/**
 * A spelling-insensitive key, so Yousef and Yusef, or Meena and Mina, find one
 * entry: case, accents, and the common English/Arabic-transliteration swaps
 * (ph/f, ou/oo/u, ee/y/i) fold away. Doubled letters are NOT folded: that made
 * Menna (a different name) land on St. Mina.
 */
export function looseKey(s: string): string {
  return s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '')
    .replace(/ph/g, 'f')
    .replace(/ou|oo/g, 'u')
    .replace(/ee|y/g, 'i');
}

/** Every spelling of every usable entry, by `looseKey`. Unchecked entries only when asked (dev builds). */
export function indexOf(list: NameEntry[], includeUnchecked: boolean): Map<string, NameEntry> {
  const m = new Map<string, NameEntry>();
  for (const e of list) {
    if (e.coptic === null || (!e.checked && !includeUnchecked)) continue;
    for (const n of [e.name, ...e.also]) m.set(looseKey(n), e);
  }
  return m;
}

const CHECKED = indexOf(NAMES, false);
const ALL = indexOf(NAMES, true);

export function lookup(name: string, includeUnchecked = false): NameEntry | null {
  const key = looseKey(name);
  if (!key) return null;
  return (includeUnchecked ? ALL : CHECKED).get(key) ?? null;
}

// English spelling → Coptic letters, longest match first. Each choice is the
// letter the engine reads back as that sound: ⲃ is "v" before a vowel and "b"
// elsewhere (as in Ⲃⲁⲣⲛⲁⲃⲁⲥ), ϯ is the one letter for "ti", ⲟⲩ is "ou", and a
// single ⲅ stands for gg because the engine reads ⲅⲅ as "ng". Before a
// consonant ch is the Greek chi (Christina, Chloe); elsewhere it is ϭ, the
// "ch" of church: the names where it is a k (Michael, Zachary) are on the list.
// Keep the rules table in scripts/names-review.py in step with these.
const RULES: [RegExp, string][] = [
  [/^ch(?=[rl])/, 'ⲭ'],
  [/^tch/, 'ϭ'],
  [/^sh/, 'ϣ'],
  [/^ch/, 'ϭ'],
  [/^kh/, 'ϧ'],
  [/^th/, 'ⲑ'],
  [/^ph/, 'ⲫ'],
  [/^ps/, 'ⲯ'],
  [/^gh/, 'ⲅ'],
  [/^gg/, 'ⲅ'],
  [/^ck/, 'ⲕ'],
  [/^qu/, 'ⲕⲟⲩ'],
  [/^(ou|oo)/, 'ⲟⲩ'],
  [/^ee/, 'ⲓ'],
  [/^ti/, 'ϯ'],
  [/^c(?=[eiy])/, 'ⲥ'],
  [/^[uw]/, 'ⲟⲩ'],
  [/^x/, 'ⲝ'],
];
const SINGLE: Record<string, string> = {
  a: 'ⲁ', b: 'ⲃ', c: 'ⲕ', d: 'ⲇ', e: 'ⲉ', f: 'ϥ', g: 'ⲅ', h: 'ϩ', i: 'ⲓ', j: 'ϫ', k: 'ⲕ', l: 'ⲗ',
  m: 'ⲙ', n: 'ⲛ', o: 'ⲟ', p: 'ⲡ', q: 'ⲕ', r: 'ⲣ', s: 'ⲥ', t: 'ⲧ', v: 'ⲃ', y: 'ⲓ', z: 'ⲍ',
};

function capitalise(s: string): string {
  const [first = '', ...rest] = s;
  return first.toUpperCase() + rest.join('');
}

// Latin letters that removing accents doesn't reduce to a–z (Søren, Łukasz, Strauß).
const FOLD: Record<string, string> = { ø: 'o', ł: 'l', ß: 'ss', æ: 'ae', œ: 'oe', đ: 'd', þ: 'th', ı: 'i' };

/** One word, spelled by sound. Letters outside a–z (after removing accents) are dropped. */
export function soundSpell(word: string): string {
  let rest = word
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[øłßæœđþı]/g, (c) => FOLD[c])
    .replace(/[^a-z]/g, '');
  let out = '';
  while (rest) {
    // A final h after a is silent in the English names (Sarah, Hannah, Leah).
    // After any other vowel it is the Arabic ḥ and is said: Sameh, Saleh, Mamdouh.
    if (rest === 'h' && out.endsWith('ⲁ')) break;
    const rule = RULES.find(([re]) => re.test(rest));
    if (rule) {
      const m = rest.match(rule[0])!;
      out += rule[1];
      rest = rest.slice(m[0].length);
    } else {
      out += SINGLE[rest[0]] ?? '';
      rest = rest.slice(1);
    }
  }
  return capitalise(out);
}

/**
 * The words of a name: runs of Latin letters (with accents and apostrophes, straight or curly, as iOS types
 * them: O’Neil stays one word). Anything else separates them.
 */
export function wordsOf(input: string): string[] {
  // NFKC first: full-width letters (East Asian keyboards), ª, superscripts and Ⅲ become plain letters.
  return (input.normalize('NFKC').match(/[\p{Script=Latin}\p{M}'’ʼʻ]+/gu) ?? []).filter((w) => looseKey(w));
}

/** Letters typed in another script (Arabic, Coptic…), which the tab can't spell from. */
export function hasOtherScript(input: string): boolean {
  return /(?![\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}])\p{L}/u.test(input);
}

export interface NamePart {
  /** the word as typed */
  input: string;
  coptic: string;
  /** the list entry it came from, or null when spelled by sound */
  entry: NameEntry | null;
}

/** Each word of a name: the church's spelling when the list has it, else by sound. */
export function nameInCoptic(input: string, includeUnchecked = false): NamePart[] {
  return wordsOf(input).map((w) => {
    const entry = lookup(w, includeUnchecked);
    return { input: w, coptic: entry?.coptic ?? soundSpell(w), entry };
  });
}

const LETTER_NAME = new Map(ALPHABET.map((l) => [l.coptic, l.name]));

/** The letters of a Coptic word with their names (Mey, Eta…), skipping marks and spaces. */
export function lettersOf(coptic: string): { letter: string; name: string }[] {
  return [...coptic.normalize('NFD')]
    .filter((c) => LETTER_NAME.has(c.toLowerCase()))
    .map((c) => ({ letter: c, name: LETTER_NAME.get(c.toLowerCase())! }));
}

/** What a reader may not guess from a sound spelling, at most two notes. */
export function soundNotes(coptic: string): string[] {
  const lower = coptic.toLowerCase();
  const notes: string[] = [];
  if (/ⲃ[ⲁⲉⲓⲏⲟⲩⲱ]/.test(lower)) notes.push('Ⲃ (Vita) sounds like v before a vowel and b elsewhere.');
  if (lower.includes('ϯ')) notes.push('Ϯ (Ti) is a single letter for “ti”.');
  if (lower.includes('ⲟⲩ') && notes.length < 2) notes.push('ⲟⲩ together make the sound “oo”.');
  return notes.slice(0, 2);
}
