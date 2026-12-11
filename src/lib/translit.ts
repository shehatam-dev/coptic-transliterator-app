// Rule-based Coptic → Latin transliteration: plain letters that read the way the
// Coptic Orthodox Church says the words, in its Greco-Bohairic pronunciation.
// docs/pronunciation.md gives each rule, its source, and what was rejected.
//
// Line-for-line TypeScript port of the canonical Python engine
// (vendored at scripts/reference/coptictranslit.py, v3.0.0). Parity is
// enforced by src/lib/__tests__/golden.json — regenerate it with
// scripts/gen-golden.py whenever either engine changes, and keep the two
// engines rule-identical.

// Streamlined to lowercase only. What applyContextualRules settles (ⲃ ⲅ ⲑ ⲭ ϫ in
// context) has gone by the time these apply.
const CHAR_MAP: [string, string][] = [
  ['ⲁ', 'a'],
  ['ⲃ', 'b'],
  ['ⲅ', 'g'],
  ['ⲇ', 'd'],
  ['ⲉ', 'e'],
  ['ⲍ', 'z'],
  ['ⲏ', 'i'], // "ee as in meet": ⲧⲏⲣⲟⲩ tirou, ⲉ̀ⲗⲉⲏ̀ⲥⲟⲛ eleison
  ['ⲑ', 'th'],
  ['ⲓ', 'i'],
  ['ⲕ', 'k'],
  ['ⲗ', 'l'],
  ['ⲙ', 'm'],
  ['ⲛ', 'n'],
  ['ⲝ', 'x'],
  ['ⲟ', 'o'],
  ['ⲡ', 'p'],
  ['ⲣ', 'r'],
  ['ⲥ', 's'],
  ['ⲧ', 't'],
  ['ⲩ', 'y'], // said "ee" when alone, spelled as English spells it in Greek words: kyrie, martyros, hymnos
  ['ⲫ', 'f'],
  ['ⲯ', 'ps'],
  ['ⲱ', 'o'], // ASCII representation of Omega
  ['ϣ', 'sh'],
  ['ϥ', 'f'],
  ['ϧ', 'kh'],
  ['ϩ', 'h'],
  ['ϫ', 'g'], // "j" before ⲉ ⲓ ⲏ (a contextual rule)
  ['ϭ', 'ch'], // Shima is standardly mapped to ch (as in church)
  ['ϯ', 'ti'],
  ['ⲋ', '6'], // Soou is the number 6, not 'f'
];

// Python strips characters where unicodedata.combining(c) != 0. The combining
// diacritic blocks below all carry a nonzero canonical combining class, which
// covers every mark that occurs in Coptic text (jinkim U+0300, overline
// U+0305, half marks U+FE24–FE26), plus the Coptic block's own three marks
// (U+2CEF–2CF1); golden-file parity guards the equivalence.
const COMBINING_MARKS = /[\u0300-\u036f᪰-᫿᷀-᷿⃐-⃿\ufe20-\ufe2f\u2cef-\u2cf1]/g;

const isCopticCodepoint = (c: string) => {
  const cp = c.codePointAt(0) ?? 0;
  return (cp >= 0x2c80 && cp <= 0x2cff) || (cp >= 0x03e2 && cp <= 0x03ef);
};

// Overline marks: the supralinear stroke, the macron, the double overline and
// the half marks (U+FE24-FE26) that some fonts and keyboards use instead.
const OVERLINES = '\u0304\u0305\u033f\ufe24\ufe25\ufe26';

// A word: Coptic letters with their combining marks.
const WORD = /[\u2c80-\u2cff\u03e2-\u03ef\u0300-\u036f\ufe20-\ufe2f]+/g;

// Nomina sacra: the overlined abbreviations of the liturgical books, written
// out in full so the ordinary rules read them (Ⲡⲭ̅ⲥ̅ is read "Pikhristos",
// never "pkhs"). Keys are the abbreviation's letters, lowercase, marks removed.
// A key matches at the END of a word, so an article or prefix stays in front
// (ⲡⲉⲛⲟ̅ⲥ̅ -> ⲡⲉⲛϭⲟⲓⲥ, ⲙ̀Ⲡⲟ̅ⲥ̅ -> ⲙ̀Ⲡ̀ϭⲟⲓⲥ), and only when every overlined
// letter of the word lies inside the match: a stroke over other letters (as in
// Sahidic ⲡ̅ⲛ̅ⲟⲩⲧⲉ) is left alone. The match needs at least two overlined
// letters, so one stray stroke on an ordinary word's last letter (ⲛⲟⲙⲟⲥ̅) can't
// turn it into an abbreviation. Longer keys are tried first.
export const NOMINA_SACRA: [string, string][] = [
  ['ⲓⲗⲏⲙ', 'ⲓⲉⲣⲟⲩⲥⲁⲗⲏⲙ'], // Jerusalem
  ['ⲡⲭⲥ', 'ⲡⲓⲭⲣⲓⲥⲧⲟⲥ'], // the Christ
  ['ⲓⲏⲥ', 'ⲓⲏⲥⲟⲩⲥ'], // Jesus
  ['ⲡⲟⲥ', 'ⲡ\u0300ϭⲟⲓⲥ'], // the Lord
  ['ⲉⲑⲩ', 'ⲉⲑⲟⲩⲁⲃ'], // holy
  ['ⲥⲱⲣ', 'ⲥⲱⲧⲏⲣ'], // Saviour
  ['ⲡⲛⲁ', 'ⲡ\u0300ⲛⲉⲩⲙⲁ'], // Spirit
  ['ⲇⲁⲇ', 'ⲇⲁⲩⲓⲇ'], // David
  ['ⲭⲥ', 'ⲭⲣⲓⲥⲧⲟⲥ'], // Christ
  ['ⲟⲥ', 'ϭⲟⲓⲥ'], // Lord
  ['ⲁⲗ', 'ⲁⲗⲗⲏⲗⲟⲩⲓⲁ'], // alleluia
  ['ⲭⲉ', 'ⲭⲉⲣⲉ'], // hail (the refrain)
  ['ⲑⲥ', 'ⲑⲉⲟⲥ'], // God (Greek)
];

// Ⲫϯ (God) is written short with no overline at all, alone or after a one-letter
// preposition (ⲙ̀Ⲫϯ, ⲉ̀Ⲫϯ, ⲛ̀Ⲫϯ), and is read Ⲫ̀ⲛⲟⲩϯ.
const PHNOUTI = 'ⲫ\u0300ⲛⲟⲩϯ';
const PHNOUTI_PREFIXES = 'ⲙⲛⲉ';

// Letters as numbers, when a whole word is overlined: (ⲅ̅) is 3, ⲣ̅ⲛ̅ is 150. A
// double overline (U+033F) means thousands, which this doesn't read: such a word
// stays letters.
const NUMERALS: Record<string, number> = {
  ⲁ: 1, ⲃ: 2, ⲅ: 3, ⲇ: 4, ⲉ: 5, ⲋ: 6, ⲍ: 7, ⲏ: 8, ⲑ: 9,
  ⲓ: 10, ⲕ: 20, ⲗ: 30, ⲙ: 40, ⲛ: 50, ⲝ: 60, ⲟ: 70, ⲡ: 80, ϥ: 90,
  ⲣ: 100, ⲥ: 200, ⲧ: 300, ⲩ: 400, ⲫ: 500, ⲭ: 600, ⲯ: 700, ⲱ: 800, ⳁ: 900,
};

/** The combining marks of a WORD (the same ranges as its pattern). */
const isMark = (c: string) => (c >= '\u0300' && c <= '\u036f') || (c >= '\ufe20' && c <= '\ufe2f');

/**
 * The number an all-overlined word writes, or null when it isn't one: at most
 * one letter per place, hundreds then tens then units. A lone ⲙ̅ or ⲛ̅ is
 * Sahidic's overlined preposition, not 40 or 50.
 */
function numeral(letters: string): number | null {
  if (letters === 'ⲙ' || letters === 'ⲛ') return null;
  let total = 0;
  let lastPlace = 3;
  for (const c of letters) {
    const value = NUMERALS[c];
    if (value === undefined) return null;
    const place = value < 10 ? 0 : value < 100 ? 1 : 2;
    if (place >= lastPlace) return null;
    total += value;
    lastPlace = place;
  }
  return total;
}

/** One word with its abbreviation written out, or unchanged. */
function expandWord(word: string): string {
  const letters: string[] = [];
  const starts: number[] = [];
  const over: boolean[] = [];
  let i = 0;
  for (const c of word) {
    if (isMark(c)) {
      if (OVERLINES.includes(c) && over.length > 0) over[over.length - 1] = true;
    } else {
      letters.push(c);
      starts.push(i);
      over.push(false);
    }
    i += c.length;
  }
  const s = letters.join('');

  if (s.endsWith('ⲫϯ') && (letters.length === 2 || (letters.length === 3 && PHNOUTI_PREFIXES.includes(letters[0])))) {
    return word.slice(0, starts[starts.length - 2]) + PHNOUTI;
  }

  const first = over.indexOf(true);
  if (first === -1) return word;
  for (const [key, full] of NOMINA_SACRA) {
    const k = letters.length - [...key].length;
    if (k >= 0 && first >= k && over.slice(k).filter(Boolean).length >= 2 && s.endsWith(key)) {
      return word.slice(0, starts[k]) + full;
    }
  }

  if (!over.includes(false) && !word.includes('\u033f')) {
    const number = numeral(s);
    if (number !== null) return String(number);
  }
  return word;
}

// ⲭ is "k" in words of Coptic origin, and "sh" or "kh" in Greek ones (see
// applyContextualRules). A program can't see a word's origin, so the Coptic ones
// are listed by stem, as in the Python engine, which says what each one means.
const L = '\u2c80-\u2ce4\u03e2-\u03ef'; // a Coptic letter (inside a class)
const END = `(?!\u0300?[${L}])`; // no letter follows: the word, or this part of it, ends here
const NATIVE_CHI = new RegExp(
  'ⲭ(?=\u0300?(?:' +
    // ⲭⲁ, alone or with the ending that says whom (ⲭⲁⲩ, ⲭⲁϥ, ⲭⲁⲥ, ⲭⲁⲛ…), ⲉⲛⲭⲁⲓ; ⲭⲁⲣⲱ-, ⲭⲁⲛⲟⲃⲓ, ⲭⲁⲕⲓ, ⲭⲁⲙⲏ, ⲭⲁⲙⲉ
    `ⲁ(?:(?:ⲩ|ϥ|ⲥ|ⲛ|ⲧ|ⲕ|ⲓ|ⲧⲟⲩ|ⲧⲉⲛ)?${END}|ⲣⲱ|ⲛⲟⲃⲓ|ⲕⲓ|ⲙⲏ${END}|ⲙⲉ)` +
    // ⲭⲱ alone, ⲭⲱⲗⲉⲙ; ⲭⲏⲙⲓ, ⲭ̀ⲗⲟⲙ, ⲭ̀ⲣⲱⲙ, ⲭ̀ⲣⲟϥ, ⲭ̀ⲃⲟⲃ
    `|ⲱ(?:${END}|ⲗⲉⲙ)|ⲏⲙⲓ|ⲗⲟⲙ|ⲣⲱⲙ|ⲣⲟϥ|ⲃⲟⲃ))` +
    // ⲭⲏ at a word's end, but not the Greek nouns: -ⲣⲭⲏ, -ⲟⲭⲏ, and -ⲩⲭⲏ unless that ⲩ is ⲟⲩ
    `|(?<![ⲣⲟ])(?<!(?<!ⲟ)ⲩ)ⲭ(?=ⲏ${END})` +
    // ⲃⲉⲭⲉ; and "you", a word's first letter, written with its jinkim
    `|(?<=ⲃⲉ)ⲭ(?=ⲉ${END})` +
    `|(?<![${L}\u0300-\u036f])ⲭ(?=\u0300[ⲟⲛ])`,
  'g',
);

// ⲃ is "b" before a consonant, but the diocese's notes list these as "v" all the
// same: ⲁⲃⲃⲁ (Avva), ⲧⲱⲃϩ (pray), ⲉⲃϣⲓ (slumber), ⲧⲉⲃⲧ (fish).
const V_WORDS = /ⲃ(?=ⲃ)|(?<=ⲃ)ⲃ|(?<=ⲧⲱ)ⲃ(?=ϩ)|(?<=ⲉ)ⲃ(?=ϣⲓ)|(?<=ⲧⲉ)ⲃ(?=ⲧ)/g;

/** Context-sensitive rules based on Greco-Bohairic pronunciation. \ue000 marks a vowel that carries a jinkim. */
function applyContextualRules(text: string): string {
  // Alleluia keeps the form most service books print (Amen follows the ⲏ rule: amin)
  text = text.replace(/\ue000?ⲁⲗⲗⲏⲗⲟⲩ\ue000?ⲓ\ue000?ⲁ/g, 'alleluia');

  // Veeta (ⲃ): v before a vowel and in a few listed words, b elsewhere
  text = text.replace(V_WORDS, 'v');
  text = text.replace(/ⲃ(?=\ue000?[ⲁⲉⲓⲏⲟⲩⲱ])/g, 'v');
  text = text.replace(/ⲃ/g, 'b');

  // Gamma (ⲅ): n before ⲅ ⲕ ⲝ ⲭ (and the second of two is a plain g), g before ⲉ ⲏ ⲓ ⲩ, gh elsewhere
  text = text.replace(/ⲅⲅ/g, 'ng');
  text = text.replace(/ⲅ(?=[ⲕⲝⲭ])/g, 'n');
  text = text.replace(/ⲅ(?=\ue000?[ⲓⲉⲏⲩ])/g, 'g');
  text = text.replace(/ⲅ/g, 'gh');

  // Janja (ϫ): j before ⲉ ⲓ ⲏ, g elsewhere (the character map's)
  text = text.replace(/ϫ(?=\ue000?[ⲉⲓⲏ])/g, 'j');

  // Chi (ⲭ), in Greek words (the Coptic ones are "k" already): sh before ⲉ ⲏ ⲓ ⲩ, kh elsewhere
  text = text.replace(/ⲭ(?=\ue000?[ⲉⲏⲓⲩ])/g, 'sh');
  text = text.replace(/ⲭ/g, 'kh');

  // Theta (ⲑ): t after ⲥ or ϣ, th elsewhere
  text = text.replace(/(?<=[ⲥϣ])ⲑ/g, 't');

  // Upsilon (ⲩ): ou after ⲟ, v after ⲁ or ⲉ, "ee" (written y) elsewhere
  text = text.replace(/ⲟⲩ/g, 'ou');
  text = text.replace(/([ⲁⲉ])ⲩ/g, '$1v');

  // Iota (ⲓ): y at a word's start before a vowel (ⲓⲱⲧ yot, ⲓⲁⲕⲱⲃ yakob) and after another ⲓ (ⲡⲓⲓⲱⲧ piyot).
  text = text.replace(/(?<![a-z\ue000\u2c80-\u2ce4\u03e2-\u03ef])ⲓ(?=[ⲁⲉⲟⲱo])/g, 'y');
  text = text.replace(/(?<=ⲓ)ⲓ(?=[ⲁⲉⲟⲱo])/g, 'y');

  // Eta (ⲏ) beside ⲓ is one "ee", not two: ⲉ̀ϩ̀ⲣⲏⲓ ehri, ⲙ̀ⲙⲏⲓ emmi, ⲧⲁⲓⲏⲟⲩⲧ taiout. Only the names in -ⲓⲏⲗ
  // (Ⲅⲁⲃⲣⲓⲏⲗ, Ⲇⲁⲛⲓⲏⲗ) say both, written "ie" as English writes them.
  text = text.replace(/ⲓⲏ(?=ⲗ)/g, 'ⲓe');
  text = text.replace(/ⲓⲏ|ⲏⲓ/g, 'ⲓ');

  return text;
}

/**
 * Transliterate Coptic text to Latin script.
 *
 * Returns { result, unmapped } where unmapped is a string of distinct Coptic
 * characters that had no mapping and passed through unchanged — callers
 * (e.g. the UI) decide how to surface them.
 */
export function translitWithWarnings(text: string | null | undefined): {
  result: string;
  unmapped: string;
} {
  if (!text) return { result: '', unmapped: '' };

  // 1. Normalize input to decompose combining characters and lowercase immediately
  let t = text.normalize('NFKD').toLowerCase();

  // 1b. Write out the abbreviations: nomina sacra, Ⲫϯ, overlined numerals.
  t = t.replace(WORD, expandWord);

  // 1c. ⲭ in words of Coptic origin is "k". Before the jinkim becomes a letter,
  // since the pronoun "you" is known by it.
  t = t.replace(NATIVE_CHI, 'ⲕ');

  // 2. Handle the Jinkim (grave accent ̀) before stripping other diacritics.
  // When over a consonant, it adds an 'e' sound before it (e.g., ⲛ̀ -> en).
  t = t.replace(/([ⲃⲅⲇⲍⲑⲕⲗⲙⲛⲝⲡⲣⲥⲧⲫⲭⲯϣϥϧϩϫϭϯ])\u0300/g, 'e$1');

  // ...and over a vowel it starts a new syllable: kept as a mark of its own
  // (U+E000, a private-use character), so that vowel and the one before it aren't read as a pair.
  t = t.replace(/([ⲁⲉⲏⲓⲟⲩⲱ])\u0300/g, '\ue000$1');

  // 3. Remove any remaining combining diacritics (e.g., supralinear strokes over vowels)
  t = t.replace(COMBINING_MARKS, '');

  // 4. Apply advanced contextual phonetic rules
  let result = applyContextualRules(t);

  // 5. Apply basic character mappings for everything else
  for (const [coptic, latin] of CHAR_MAP) {
    result = result.split(coptic).join(latin);
  }
  result = result.split('\ue000').join('');

  // 6. Collect unmapped Coptic characters (Unicode blocks 2C80-2CFF and 03E2-03EF)
  const unmapped = [...new Set([...result].filter(isCopticCodepoint))].join('');

  return { result, unmapped };
}

/** Transliterate Coptic text to Latin script. */
export function translit(text: string | null | undefined): string {
  return translitWithWarnings(text).result;
}
