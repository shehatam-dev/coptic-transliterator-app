// Ported from coptic-transliterator-llm/tests/test_transliterator.py, plus
// the golden parity suite that pins this TS engine to the canonical Python
// one (regenerate golden.json with scripts/gen-golden.py).
import { describe, expect, it } from 'vitest';

import { translit, translitWithWarnings } from '../translit';
import GOLDEN from './golden.json';

// The contextual phonetic rules the engine was built around.
const PHONETIC_CASES: [string, string][] = [
  ['ⲉⲩⲁⲅⲅⲉⲗⲓⲟⲛ', 'evangelion'], // upsilon as 'v', double gamma as 'ng'
  ['ⲡⲁⲛⲧⲟⲕⲣⲁⲧⲱⲣ', 'pantokrator'], // tav stays t after ni, omega to 'o'
  ['ⲁⲙⲡⲉⲗⲟⲛ', 'ampelon'], // pi stays p after mey
  ['ⲭⲉⲣⲉ', 'shere'], // chi as 'sh' before front vowel
  ['ⲭⲣⲓⲥⲧⲟⲥ', 'khristos'], // chi as 'kh' before consonant
  ['ⲛ̀ⲑⲟⲕ', 'enthok'], // jinkim over consonant becomes leading 'e'
];

const BASIC_CASES: [string, string][] = [
  ['ⲡⲛⲟⲩⲧⲉ', 'pnoute'], // ou digraph
  ['ⲧⲉⲕⲕⲗⲏⲥⲓⲁ', 'tekklisia'], // double kappa, eta as 'i' (ee)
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

// What a deacon would say, line by line. Every one is a church text, and each reading was checked against the
// published readings docs/pronunciation.md names; a change that breaks one is a change of pronunciation.
describe('what the Church says (docs/pronunciation.md)', () => {
  it.each([
    ['Ⲕⲩⲣⲓⲉ ⲉ̀ⲗⲉⲏ̀ⲥⲟⲛ', 'kyrie eleison'],
    ['Ϫⲉ Ⲡⲉⲛⲓⲱⲧ ⲉⲧϧⲉⲛ ⲛⲓⲫⲏⲟⲩⲓ', 'je peniot etkhen nifioui'],
    ['Ⲑⲱⲕ ⲧⲉ ϯϫⲟⲙ ⲛⲉⲙ ⲡⲓⲱ̀ⲟⲩ', 'thok te tigom nem pioou'],
    ['Ⲁ̀ⲅⲓⲟⲥ ⲟ̀ Ⲑⲉⲟⲥ: ⲁ̀ⲅⲓⲟⲥ Ⲓⲥⲭⲩⲣⲟⲥ', 'agios o theos: agios isshyros'],
    ['Ⲧⲱⲃϩ ⲙ̀Ⲡ̀ϭⲟⲓⲥ ⲉ̀ϩ̀ⲣⲏⲓ ⲉ̀ϫⲱⲛ', 'tovh emepchois eehri egon'],
    ['ⲛ̀ⲧⲉϥⲭⲁ ⲛⲉⲛⲛⲟⲃⲓ ⲛⲁⲛ ⲉ̀ⲃⲟⲗ', 'entefka nennovi nan evol'],
    ['Ⲡⲓⲭ̀ⲣⲓⲥⲧⲟⲥ ⲁϥⲧⲱⲛϥ', 'piekhristos aftonf'],
    ['Ⲭⲣⲓⲥⲧⲟⲥ ⲁⲛⲉⲥⲧⲏ', 'khristos anesti'],
    ['Ⲭⲉⲣⲉ ⲛⲉ Ⲙⲁⲣⲓⲁ', 'shere ne maria'],
    ['Ⲫϯ ⲛ̀ⲧⲉ ⲁⲃⲃⲁ Ⲁⲛⲧⲱⲛⲓ', 'efnouti ente avva antoni'],
    ['Ⲁⲗⲗⲏⲗⲟⲩⲓⲁ: ⲁ̀ⲙⲏⲛ', 'alleluia: amin'],
  ])('%s → %s', (coptic, latin) => {
    expect(translit(coptic)).toBe(latin);
  });

  it.each([
    // Amen follows the ⲏ rule; only Alleluia keeps its book form
    ['ⲁⲙⲏⲛ Ⲁ̀ⲙⲏⲛ. ⲛⲁⲙⲏⲛ', 'amin amin. namin'],
    // each Coptic ⲭ stem in NATIVE_CHI reads k
    ['ⲛ̀ⲟⲩⲭ̀ⲃⲟⲃ ⲭⲁⲙⲉ ⲭⲁⲧⲟⲩ ⲭⲁⲧⲉⲛ ⲛ̀ⲭⲁⲛⲟⲃⲓ', 'enouekvob kame katou katen enkanovi'],
    // ⲅ before ⲭ is n; ⲅ before ⲩ is g
    ['ⲁⲅⲭ ⲅⲩⲙⲛⲁⲥⲓⲟⲛ', 'ankh gymnasion'],
    // ⲑ after ϣ is t, as after ⲥ
    ['ⲡⲁϣⲑⲉ ϣⲑⲟⲣⲧⲉⲣ', 'pashte shtorter'],
    // a Greek ⲭ before a vowel with a jinkim still reads by that vowel
    ['ⲭⲉ̀ ⲭⲉ', 'she she'],
  ])('%s → %s', (coptic, latin) => {
    expect(translit(coptic)).toBe(latin);
  });

  it('ⲏ is "ee" (i), one with a ⲓ beside it, except in the names in -ⲓⲏⲗ', () => {
    expect(translit('ⲧⲏⲣⲟⲩ ⲙ̀ⲙⲏⲓ ⲉⲧⲧⲁⲓⲏⲟⲩⲧ Ⲓⲏⲥⲟⲩⲥ')).toBe('tirou emmi ettaiout isous');
    expect(translit('Ⲅⲁⲃⲣⲓⲏⲗ Ⲇⲁⲛⲓⲏⲗ')).toBe('ghabriel daniel');
  });

  it('ⲩ is y alone, v after ⲁ or ⲉ, ou after ⲟ; a jinkim parts a pair', () => {
    expect(translit('ⲙⲁⲣⲧⲩⲣⲟⲥ ϩⲩⲙⲛⲟⲥ Ⲕⲩⲣⲓⲗⲗⲟⲥ Ⲇⲁⲩⲓⲇ ⲉⲑⲟⲩⲁⲃ')).toBe('martyros hymnos kyrillos david ethouab');
    expect(translit('Ⲙⲱⲩ̀ⲥⲏⲥ')).toBe('moysis');
    expect(translit('ⲁⲩ̀')).toBe('ay');
  });

  it('ϫ is j before ⲉ ⲓ ⲏ and g everywhere else', () => {
    expect(translit('ϫⲉ ⲥⲁϫⲓ ϫⲏⲕ')).toBe('je saji jik');
    expect(translit('ϫⲟⲙ ϫⲱ ⲟⲩϫⲁⲓ ⲧⲁϫⲣⲟ ϩⲗⲟϫ ϫⲟⲩⲧ')).toBe('gom go ougai tagro hlog gout');
  });

  it('ⲭ is k in Coptic words, sh or kh in Greek ones', () => {
    expect(translit('ⲭⲏⲙⲓ ⲭⲁ ⲁϥⲭⲁⲩ ⲭⲱ ⲡⲓⲭⲱ ⲉⲧⲭⲏ ⲑⲏⲉ̀ⲧⲟⲩⲭⲏ ⲡⲓⲭ̀ⲣⲱⲙ ⲡⲓⲭ̀ⲗⲟⲙ ⲭ̀ⲟⲩⲁⲃ ⲉⲛⲭⲁⲓ ⲭⲁⲕⲓ ⲃⲉⲭⲉ ⲭⲱⲗⲉⲙ')).toBe(
      'kimi ka afkav ko piko etki thietouki piekrom pieklom ekouab enkai kaki veke kolem',
    );
    expect(translit('ⲭⲉⲣⲉ ⲯⲩⲭⲏ ⲉⲩⲭⲏ ⲁⲣⲭⲏ ⲉⲧⲁⲯ̀ⲩⲭⲏ')).toBe('shere psyshi evshi arshi etaepsyshi');
    expect(translit('Ⲙⲓⲭⲁⲏⲗ ⲭⲱⲣⲓⲥ ⲁⲣⲭⲱⲛ ⲭⲁⲣⲓⲥ ⲛⲓⲭⲟⲣⲟⲥ ⲭⲱ̀ⲣⲁ')).toBe('mikhail khoris arkhon kharis nikhoros khora');
  });

  it('ⲃ is v before a vowel (ⲟⲩ too) and in ⲁⲃⲃⲁ, ⲧⲱⲃϩ, ⲉⲃϣⲓ, ⲧⲉⲃⲧ; b elsewhere', () => {
    expect(translit('ⲉⲃⲟⲗ ⲫⲟⲃⲟⲩ ⲛⲓⲃⲉⲛ')).toBe('evol fovou niven');
    expect(translit('ⲁⲃⲃⲁ ⲧⲱⲃϩ ⲉⲃϣⲓ ⲧⲉⲃⲧ')).toBe('avva tovh evshi tevt');
    expect(translit('ⲛⲟⲩⲃ ⲁⲃⲣⲁⲁⲙ ϩⲱⲃⲥ')).toBe('noub abraam hobs');
  });

  it('ⲅ is n before ⲅ ⲕ ⲝ ⲭ, g before ⲉ ⲏ ⲓ ⲩ, gh elsewhere', () => {
    expect(translit('ⲁⲅⲅⲉⲗⲟⲥ ⲥⲁⲗⲡⲓⲅⲅⲟⲥ ⲁⲛⲁⲅⲕⲏ ⲁⲅⲓⲟⲥ ⲅⲁⲣ ⲗⲟⲅⲟⲥ')).toBe('angelos salpingos ananki agios ghar loghos');
  });

  it('ⲑ is t after ⲥ or ϣ; ⲧ and ⲡ never soften after ⲛ or ⲙ', () => {
    expect(translit('ⲙⲁⲧⲁⲥⲑⲟ ⲡⲁⲣⲑⲉⲛⲟⲥ ⲛ̀ⲑⲟⲕ')).toBe('matasto parthenos enthok');
    expect(translit('ⲛ̀ⲧⲉ ⲡⲓⲙⲉⲛⲣⲓⲧ ⲙ̀ⲡⲉⲕⲙ̀ⲑⲟ ϯϭⲣⲟⲙⲡⲓ')).toBe('ente pimenrit empekemtho tichrompi');
  });

  it('ⲓ is y at a word’s start before a vowel, and after another ⲓ', () => {
    expect(translit('ⲓⲱⲧ Ⲓⲁⲕⲱⲃ Ⲓⲟⲩⲇⲁ ⲡⲓⲓⲱⲧ')).toBe('yot yakob youda piyot');
    expect(translit('ⲓⲥϫⲉⲛ Ⲙⲁⲣⲓⲁ ⲡⲉⲛⲓⲱⲧ')).toBe('isjen maria peniot');
  });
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
    ['Ⲓⲏ̅ⲥ̅', 'isous'], // the first letter isn't overlined, the rest is
    ['ⲡⲉⲛⲟ̅ⲥ̅', 'penchois'], // a prefix before the key is kept
    ['ⲙ̀Ⲡⲟ̅ⲥ̅', 'emepchois'], // ⲡⲟⲥ before ⲟⲥ: "the Lord" carries its jinkim
    ['ⲉ̅ⲑ̅ⲩ̅', 'ethouab'],
    ['ⲉ̅ⲑ̅ⲩ', 'ethouab'], // one stroke missing still reads
    ['ⲁ̅ⲗ̅', 'alleluia'],
    ['ⲭ̅ⲉ̅', 'shere'],
    ['ⲓ︦ⲏ︦ⲥ︦', 'isous'], // the conjoining half marks
  ])('%s → %s', (coptic, latin) => {
    expect(translit(coptic)).toBe(latin);
  });

  it('only where every overlined letter is inside the abbreviation', () => {
    expect(translit('ⲡ̅ⲛ̅ⲟⲩⲧⲉ')).toBe('pnoute');
    // ends in the key ⲭⲥ, but the stroke over ⲙ is outside it
    expect(translit('ⲙ̅ⲡⲉⲭ︤ⲥ︥')).toBe('mpekhs');
  });

  it('not from one stray stroke on an ordinary word', () => {
    expect(translit('ⲛⲟⲙⲟⲥ̅ ⲁⲅⲓⲟⲥ̅')).toBe('nomos agios');
  });

  it('never without an overline', () => {
    expect(translit('ⲡⲉⲛⲟⲥ ⲭⲥ ⲁⲗ')).toBe('penos khs al');
  });

  it('keeps one word one word, for the interlinear view', () => {
    const line = 'Ϧⲉⲛ Ⲡⲭ̅ⲥ̅ Ⲓⲏ̅ⲥ̅ ⲡⲉⲛⲟ̅ⲥ̅. Ⲁⲙⲏⲛ ⲁ̅ⲗ̅';
    expect(translit(line)).toBe('khen pikhristos isous penchois. amin alleluia');
    expect(translit(line).split(' ')).toHaveLength(line.split(' ').length);
  });
});

describe('Ⲫϯ', () => {
  it.each([
    ['Ⲫϯ', 'efnouti'],
    ['Ⲫ̀ϯ', 'efnouti'],
    ['ⲙ̀Ⲫϯ', 'emefnouti'], // after a one-letter preposition
  ])('%s → %s', (coptic, latin) => {
    expect(translit(coptic)).toBe(latin);
  });

  it('only alone or after ⲙ ⲛ ⲉ: anything bound to it stays letter by letter', () => {
    expect(translit('ⲁⲫϯ ⲡⲉⲛⲫϯ')).toBe('afti penfti');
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
