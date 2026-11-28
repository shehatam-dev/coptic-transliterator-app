import { describe, expect, it } from 'vitest';

import {
  NAMES,
  hasOtherScript,
  indexOf,
  lettersOf,
  listReviewed,
  looseKey,
  lookup,
  nameInCoptic,
  soundNotes,
  soundSpell,
  wordsOf,
  type NameEntry,
} from '../names';
import { cardFileName, fitLines } from '../shareCard';
import { translit } from '../translit';

// Coptic letters (not the block's symbols and punctuation, 2CE5–2CFF), each optionally carrying combining marks.
const LETTER = '[\\u2c80-\\u2ce4\\u03e2-\\u03ef][\\u0300-\\u036f\\ufe20-\\ufe2f]*';
const COPTIC_WORDS = new RegExp(`^(${LETTER})+( (${LETTER})+)*$`);

describe('texts/names.json', () => {
  it('every entry is complete', () => {
    for (const e of NAMES) {
      expect(e.name.trim(), JSON.stringify(e)).not.toBe('');
      expect(e.for.trim(), e.name).not.toBe('');
      expect(e.source.trim(), e.name).not.toBe('');
      expect(typeof e.checked, e.name).toBe('boolean');
      expect(Array.isArray(e.also), e.name).toBe(true);
    }
  });

  it('spellings are Coptic letters only, in NFC', () => {
    for (const e of NAMES.filter((n) => n.coptic !== null)) {
      expect(e.coptic, e.name).toMatch(COPTIC_WORDS);
      expect(e.coptic, e.name).toBe(e.coptic!.normalize('NFC'));
    }
  });

  it('an entry with no spelling cannot be marked checked', () => {
    for (const e of NAMES.filter((n) => n.coptic === null)) expect(e.checked, e.name).toBe(false);
  });

  it('no spelling of a name leads to two entries', () => {
    const owner = new Map<string, string>();
    for (const e of NAMES) {
      for (const n of [e.name, ...e.also]) {
        const k = looseKey(n);
        expect(owner.get(k) ?? e.name, `${n} is listed under both ${owner.get(k)} and ${e.name}`).toBe(e.name);
        owner.set(k, e.name);
      }
    }
  });
});

describe('lookup', () => {
  it('never returns an unchecked spelling unless asked to', () => {
    for (const e of NAMES) {
      const hit = lookup(e.name);
      if (hit) expect(hit.checked, e.name).toBe(true);
      // ...and neither does what the screen calls by default
      for (const part of nameInCoptic(e.name)) if (part.entry) expect(part.entry.checked, e.name).toBe(true);
    }
  });

  it('finds an entry by any common spelling', () => {
    for (const n of ['Youssef', 'Yousef', 'Yossef', 'joseph']) expect(lookup(n, true)?.coptic).toBe('Ⲓⲱⲥⲏⲫ');
    for (const n of ['Kirollos', 'Kirolos', 'Kerollos']) expect(lookup(n, true)?.coptic).toBe('Ⲕⲩⲣⲓⲗⲗⲟⲥ');
    for (const n of ['Mina', 'Meena', 'Mena']) expect(lookup(n, true)?.coptic).toBe('Ⲙⲏⲛⲁ');
    // single-letter spellings of doubled names are listed, since doubled letters aren't folded
    expect(lookup('Kerolos', true)?.name).toBe('Kirollos');
    expect(lookup('Mathew', true)?.name).toBe('Matthew');
    expect(lookup('Issac', true)?.name).toBe('Isaac');
  });

  it('does not land a different name on a saint', () => {
    expect(lookup('Menna', true)).toBeNull(); // an Egyptian girl's name, not St. Mina
    expect(lookup('Hana', true)).toBeNull();
    expect(lookup('Yohana', true)).toBeNull();
    expect(lookup('Mata', true)).toBeNull();
  });

  it('skips entries with no spelling yet, and empty input', () => {
    expect(lookup('Catherine', true)).toBeNull();
    expect(lookup('  ', true)).toBeNull();
  });

  it('keeps an unchecked spelling out unless asked (on a list that has one)', () => {
    const e: NameEntry = { name: 'Zed', also: [], coptic: 'Ⲍⲉⲇ', for: 'x', source: 'x', checked: false };
    expect(indexOf([e], false).get('zed')).toBeUndefined();
    expect(indexOf([e], true).get('zed')).toBe(e);
  });

  it('has the review\'s spellings', () => {
    expect(lookup('Demiana')?.coptic).toBe('Ⲇⲩⲙⲓⲁⲛⲏ');
    expect(lookup('Apollos')?.coptic).toBe('Ⲁⲡⲟⲗⲗⲱ'); // the New Testament's, not St. Apollo's Ⲁⲡⲟⲗⲗⲟ
    expect(lookup('Apollo')?.coptic).toBe('Ⲁⲡⲟⲗⲗⲟ');
  });

  it('keeps the five Greek-derived spellings marked (or their badge would claim the church spells them)', () => {
    const greek = NAMES.filter((n) => n.basis === 'greek').map((n) => n.name).sort();
    expect(greek).toEqual(['Chloe', 'Christina', 'Marina', 'Theodora', 'Youstina']);
    for (const e of NAMES.filter((n) => /follows the Greek|no church text/i.test(n.source) && n.coptic !== null)) {
      expect(e.basis, e.name).toBe('greek');
    }
  });

  it('marks the Greek-derived spellings as such, with a source that says so', () => {
    for (const e of NAMES.filter((n) => n.basis !== undefined)) {
      expect(['church', 'greek'], e.name).toContain(e.basis);
      if (e.basis === 'greek') expect(e.source, e.name).toMatch(/Greek/);
    }
  });
});

describe('listReviewed', () => {
  const entry = (coptic: string | null, checked: boolean): NameEntry => ({ name: 'X', also: [], coptic, for: 'x', source: 'x', checked });

  it('holds for the shipped list, so an unchecked addition fails CI instead of hiding the live tab', () => {
    expect(listReviewed()).toBe(true);
  });

  it('is true only when every spelling has been checked', () => {
    expect(listReviewed([entry('Ⲁ', true), entry(null, false)])).toBe(true);
    expect(listReviewed([entry('Ⲁ', true), entry('Ⲃ', false)])).toBe(false);
    expect(listReviewed([entry(null, false)])).toBe(false);
    expect(listReviewed([])).toBe(false);
  });
});

describe('soundSpell', () => {
  it.each([
    ['Olivia', 'Ⲟⲗⲓⲃⲓⲁ'],
    ['Sherif', 'Ϣⲉⲣⲓϥ'],
    ['Fady', 'Ϥⲁⲇⲓ'],
    ['Christina', 'Ⲭⲣⲓⲥϯⲛⲁ'],
    ['Sarah', 'Ⲥⲁⲣⲁ'],
    ['Hany', 'Ϩⲁⲛⲓ'],
    ['Jessica', 'Ϫⲉⲥⲥⲓⲕⲁ'],
    ['Ghada', 'Ⲅⲁⲇⲁ'],
    ['Zoë', 'Ⲍⲟⲉ'],
    ['Khalil', 'Ϧⲁⲗⲓⲗ'],
    ['Cecilia', 'Ⲥⲉⲥⲓⲗⲓⲁ'],
    ['Maggie', 'Ⲙⲁⲅⲓⲉ'], // one ⲅ: the engine reads ⲅⲅ as "ng"
    ['Sameh', 'Ⲥⲁⲙⲉϩ'], // the Arabic ḥ is said
    ['Leah', 'Ⲗⲉⲁ'], // a final h after a is silent
    ['Chloe', 'Ⲭⲗⲟⲉ'],
    ['Chad', 'Ϭⲁⲇ'],
    ['Mitch', 'Ⲙⲓϭ'],
    ['Jack', 'Ϫⲁⲕ'],
    ['Quinn', 'Ⲕⲟⲩⲓⲛⲛ'],
    ['Max', 'Ⲙⲁⲝ'],
    ['William', 'Ⲟⲩⲓⲗⲗⲓⲁⲙ'],
    // the rest of the review sheet's examples, repeated from scripts/names-review.py: keep the two in step
    ['Chris', 'Ⲭⲣⲓⲥ'],
    ['Ralph', 'Ⲣⲁⲗⲫ'],
    ['Tina', 'Ϯⲛⲁ'],
    ['Ethan', 'Ⲉⲑⲁⲛ'],
    ['Zoe', 'Ⲍⲟⲉ'],
  ])('%s -> %s', (name, coptic) => {
    expect(soundSpell(name)).toBe(coptic);
  });

  // The rules pick the letter the engine reads back as that sound, so the
  // engine gives these names back. CLAUDE.md lists where it can't.
  it.each([
    ['Olivia', 'olivia'],
    ['Sherif', 'sherif'],
    ['Fady', 'fadi'],
    ['Hany', 'hani'],
    ['Emily', 'emili'],
    ['Nader', 'nader'],
    ['Sophia', 'sophia'],
    ['Christina', 'khristina'],
    ['Ethan', 'ethan'],
    ['Khalil', 'khalil'],
    ['Maggie', 'magie'],
    ['Sameh', 'sameh'],
  ])('%s reads back as %s', (name, reading) => {
    expect(translit(soundSpell(name))).toBe(reading);
  });

  it('drops what is not a letter', () => {
    expect(soundSpell("O'Neil")).toBe('Ⲟⲛⲉⲓⲗ');
    expect(soundSpell('123')).toBe('');
    expect(soundSpell('Søren')).toBe('Ⲥⲟⲣⲉⲛ');
    expect(soundSpell('Strauß')).toBe('Ⲥⲧⲣⲁⲟⲩⲥⲥ');
  });
});

describe('nameInCoptic', () => {
  it('spells each word on its own', () => {
    const parts = nameInCoptic('Mina Ramzy', true);
    expect(parts.map((p) => p.coptic)).toEqual(['Ⲙⲏⲛⲁ', 'Ⲣⲁⲙⲍⲓ']);
    expect(parts.map((p) => p.entry?.name ?? null)).toEqual(['Mina', null]);
  });

  it('splits on hyphens and ignores empty words', () => {
    expect(nameInCoptic(' Mary-Anne  ', true).map((p) => p.coptic)).toEqual(['Ⲙⲁⲣⲓⲁ', 'Ⲁⲛⲛⲁ']);
    expect(nameInCoptic('   ')).toEqual([]);
  });

  it('takes words only from Latin letters, whatever separates them', () => {
    for (const s of ['Mina,Ramzy', 'Mina.Ramzy', 'Mina/Ramzy', 'Mina_Ramzy', 'Mina–Ramzy', 'Mina\u200bRamzy']) {
      expect(wordsOf(s), s).toEqual(['Mina', 'Ramzy']);
    }
    expect(wordsOf("Zoë O'Neil")).toEqual(['Zoë', "O'Neil"]);
    expect(wordsOf('O’Neil D’Angelo')).toEqual(['O’Neil', 'D’Angelo']); // curly, as iOS types it
    expect(wordsOf('Minaمينا')).toEqual(['Mina']);
    expect(wordsOf('مينا')).toEqual([]);
  });

  it('notices a name typed in another script', () => {
    expect(hasOtherScript('مينا')).toBe(true);
    expect(hasOtherScript('Ⲙⲏⲛⲁ')).toBe(true);
    expect(hasOtherScript('Zoë Ramzy')).toBe(false);
    expect(hasOtherScript('Haʻaheo')).toBe(false); // an ʻokina is not another script
  });
});

describe('lettersOf and soundNotes', () => {
  it('names each letter, skipping marks and spaces', () => {
    expect(lettersOf('Ⲙⲏⲛⲁ').map((l) => l.name)).toEqual(['Mey', 'Eta', 'Ney', 'Alpha']);
    expect(lettersOf('Ⲁⲡⲁ Ⲁⲛⲟⲩⲃ')).toHaveLength(8);
  });

  it('explains Vita before a vowel and Ti', () => {
    expect(soundNotes('Ⲟⲗⲓⲃⲓⲁ')).toEqual(['Ⲃ (Vita) sounds like v before a vowel and b elsewhere.']);
    expect(soundNotes('Ⲭⲣⲓⲥϯⲛⲁ')).toEqual(['Ϯ (Ti) is a single letter for “ti”.']);
    expect(soundNotes('Ⲙⲁⲣⲕⲟⲥ')).toEqual([]);
  });
});

describe('share card helpers', () => {
  it('names the download in plain letters', () => {
    expect(cardFileName('José Ramzy')).toBe('Jose-Ramzy-in-coptic.png');
    expect(cardFileName("O'Neil")).toBe('O-Neil-in-coptic.png');
    expect(cardFileName('')).toBe('name-in-coptic.png');
  });

  it('keeps one line when it fits, and breaks a long name so every line fits', () => {
    const measure = (line: string) => line.length * 60; // width at size 100
    expect(fitLines(['Mina'], 300, measure)).toEqual({ lines: ['Mina'], size: 300 });
    const long = fitLines(['Mina', 'Ramzy', 'Abdelmalek', 'Girgis'], 300, measure);
    expect(long.lines.length).toBeGreaterThan(1);
    expect(long.lines.join(' ')).toBe('Mina Ramzy Abdelmalek Girgis');
    for (const line of long.lines) expect((measure(line) * long.size) / 100).toBeLessThanOrEqual(940);
  });

  it('keeps a broken name inside its height', () => {
    const measure = (line: string) => line.length * 60;
    const fit = fitLines(['Mina', 'Ramzy', 'Abdelmalek', 'Girgis'], 300, measure, 380);
    expect(fit.lines.length * fit.size * 1.12).toBeLessThanOrEqual(380);
  });

  it('picks the most even break, and never runs off the card', () => {
    const measure = (line: string) => line.length * 60;
    const fit = fitLines(['Mary', 'Anne', 'Elizabeth', 'Christina', 'Sophia'], 300, measure, 380);
    expect(fit.lines).toHaveLength(3);
    expect(Math.max(...fit.lines.map((l) => l.length))).toBe(16); // no 3-line break of these words is narrower
    const huge = fitLines(['A'.repeat(60)], 300, measure);
    expect((measure('A'.repeat(60)) * huge.size) / 100).toBeLessThanOrEqual(940);
  });
});
