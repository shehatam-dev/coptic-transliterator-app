// Ported from coptic-transliterator-llm/tests/test_transliterator.py, plus
// the golden parity suite that pins this TS engine to the canonical Python
// one (regenerate golden.json with scripts/gen-golden.py).
import { describe, expect, it } from 'vitest';

import { translit, translitWithWarnings } from '../translit';
import GOLDEN from './golden.json';

// The contextual phonetic rules the engine was built around.
const PHONETIC_CASES: [string, string][] = [
  ['ⲉⲩⲁⲅⲅⲉⲗⲓⲟⲛ', 'evangelion'], // upsilon as 'v', double gamma as 'ng'
  ['ⲡⲁⲛⲧⲟⲕⲣⲁⲧⲱⲣ', 'pandokrator'], // tav softening after ni, omega to 'o'
  ['ⲁⲙⲡⲉⲗⲟⲛ', 'ambelon'], // pi softening after mey
  ['ⲭⲉⲣⲉ', 'shere'], // chi as 'sh' before front vowel
  ['ⲭⲣⲓⲥⲧⲟⲥ', 'khristos'], // chi as 'kh' before consonant
  ['ⲛ̀ⲑⲟⲕ', 'enthok'], // jinkim over consonant becomes leading 'e'
];

const BASIC_CASES: [string, string][] = [
  ['ⲡⲛⲟⲩⲧⲉ', 'pnoute'], // ou digraph
  ['ⲧⲉⲕⲕⲗⲏⲥⲓⲁ', 'tekklesia'], // double kappa, eta as 'e'
  ['ⲙⲁⲣⲓⲁ', 'maria'],
  ['ϣⲉⲣⲉ', 'shere'], // shai
  ['ϯ', 'ti'],
];

describe('contextual phonetic rules', () => {
  it.each(PHONETIC_CASES)('%s -> %s', (coptic, expected) => {
    expect(translit(coptic)).toBe(expected);
  });
});

describe('basic mappings', () => {
  it.each(BASIC_CASES)('%s -> %s', (coptic, expected) => {
    expect(translit(coptic)).toBe(expected);
  });
});

it('empty and nullish input', () => {
  expect(translit('')).toBe('');
  expect(translit(null)).toBe('');
  expect(translit(undefined)).toBe('');
  expect(translitWithWarnings('')).toEqual({ result: '', unmapped: '' });
});

it('uppercase is lowercased', () => {
  expect(translit('Ⲙⲁⲣⲓⲁ')).toBe('maria');
});

it('whitespace and punctuation preserved', () => {
  expect(translit('ⲡⲛⲟⲩⲧⲉ, ⲙⲁⲣⲓⲁ!')).toBe('pnoute, maria!');
  expect(translit('ⲙⲁⲣⲓⲁ\nⲙⲁⲣⲓⲁ')).toBe('maria\nmaria');
});

it('output is ascii for mapped text', () => {
  for (const [coptic] of [...PHONETIC_CASES, ...BASIC_CASES]) {
    expect(translit(coptic)).toMatch(/^[\x00-\x7F]*$/);
  }
});

it('no warnings for mapped text', () => {
  expect(translitWithWarnings('ⲡⲛⲟⲩⲧⲉ')).toEqual({ result: 'pnoute', unmapped: '' });
});

it('unmapped characters reported and passed through', () => {
  // ⳁ (U+2CC1, Old Coptic sampi) has no mapping
  const { result, unmapped } = translitWithWarnings('ⲡⲛⲟⲩⲧⲉ ⳁ');
  expect(unmapped).toContain('ⳁ');
  expect(result).toContain('ⳁ');
});

it('unmapped characters deduplicated', () => {
  expect(translitWithWarnings('ⳁ ⳁ ⳁ').unmapped).toBe('ⳁ');
});

describe('golden parity with the Python engine', () => {
  it.each(GOLDEN.map((c) => [c.input, c] as const))('%s', (_input, c) => {
    expect(translitWithWarnings(c.input)).toEqual({ result: c.result, unmapped: c.unmapped });
  });
});

// v2.1.0: the liturgical books' abbreviations are written out before the
// rules run. Each case names the rule; golden.json pins the same inputs
// against the Python engine.
describe('nomina sacra', () => {
  it.each([
    ['Ⲡⲭ̅ⲥ̅', 'pikhristos'], // the article stays with the key it belongs to
    ['Ⲓⲏ̅ⲥ̅', 'iesous'], // the first letter isn't overlined, the rest is
    ['ⲡⲉⲛⲟ̅ⲥ̅', 'penchois'], // a prefix before the key is kept
    ['ⲙ̀Ⲡⲟ̅ⲥ̅', 'emepchois'], // ⲡⲟⲥ before ⲟⲥ: "the Lord" carries its jinkim
    ['ⲉ̅ⲑ̅ⲩ̅', 'ethouab'],
    ['ⲉ̅ⲑ̅ⲩ', 'ethouab'], // one stroke missing still reads
    ['ⲁ̅ⲗ̅', 'allelouia'],
    ['ⲭ̅ⲉ̅', 'shere'],
    ['ⲓ︦ⲏ︦ⲥ︦', 'iesous'], // the conjoining half marks
  ])('%s → %s', (coptic, latin) => {
    expect(translit(coptic)).toBe(latin);
  });

  it('only where every overlined letter is inside the abbreviation', () => {
    expect(translit('ⲡ̅ⲛ̅ⲟⲩⲧⲉ')).toBe('pnoute');
    // ends in the key ⲭⲥ, but the stroke over ⲙ is outside it
    expect(translit('ⲙ̅ⲡⲉⲭ︤ⲥ︥')).toBe('mbekhs');
  });

  it('not from one stray stroke on an ordinary word', () => {
    expect(translit('ⲛⲟⲙⲟⲥ̅ ⲁⲅⲓⲟⲥ̅')).toBe('nomos agios');
  });

  it('never without an overline', () => {
    expect(translit('ⲡⲉⲛⲟⲥ ⲭⲥ ⲁⲗ')).toBe('penos khs al');
  });

  it('keeps one word one word, for the interlinear view', () => {
    const line = 'Ϧⲉⲛ Ⲡⲭ̅ⲥ̅ Ⲓⲏ̅ⲥ̅ ⲡⲉⲛⲟ̅ⲥ̅. Ⲁⲙⲏⲛ ⲁ̅ⲗ̅';
    expect(translit(line)).toBe('khen pikhristos iesous penchois. amen allelouia');
    expect(translit(line).split(' ')).toHaveLength(line.split(' ').length);
  });
});

describe('Ⲫϯ', () => {
  it.each([
    ['Ⲫϯ', 'ephnouti'],
    ['Ⲫ̀ϯ', 'ephnouti'],
    ['ⲙ̀Ⲫϯ', 'emephnouti'], // after a one-letter preposition
  ])('%s → %s', (coptic, latin) => {
    expect(translit(coptic)).toBe(latin);
  });

  it('only alone or after ⲙ ⲛ ⲉ: anything bound to it stays letter by letter', () => {
    expect(translit('ⲁⲫϯ ⲡⲉⲛⲫϯ')).toBe('aphti penphti');
  });
});

describe('overlined numerals', () => {
  it.each([
    ['(ⲅ̅)', '(3)'],
    ['ⲕ̅ⲇ̅', '24'],
    ['ⲣ̅ⲛ̅', '150'],
    ['ⳁ̅ⲝ̅ⲋ̅', '966'],
  ])('%s → %s', (coptic, latin) => {
    expect(translit(coptic)).toBe(latin);
  });

  it('a lone ⲙ̅ or ⲛ̅ is a Sahidic word, not 40 or 50', () => {
    expect(translit('ⲛ̅ ⲙ̅')).toBe('n m');
  });

  it('letters out of place order are not a number', () => {
    expect(translit('ⲁ̅ⲃ̅')).toBe('ab');
  });

  it('an abbreviation wins over the number its letters would spell', () => {
    // ⲭ̅ⲉ̅ is the refrain "hail", never 600 + 5.
    expect(translit('ⲭ̅ⲉ̅')).toBe('shere');
  });

  it('never with a double overline, which means thousands', () => {
    expect(translit('ⲁ\u033f')).toBe('a');
  });

  it('only when every letter is overlined', () => {
    expect(translit('ⲣ̅ⲛ')).toBe('rn');
  });
});
