// Rule-based Coptic → Latin transliteration (Greco-Bohairic conventions).
//
// Line-for-line TypeScript port of the canonical Python engine
// (vendored at scripts/reference/coptictranslit.py, v2.1.0). Parity is
// enforced by src/lib/__tests__/golden.json — regenerate it with
// scripts/gen-golden.py whenever either engine changes, and keep the two
// engines rule-identical.

// Streamlined to lowercase only. ⲭ (Chi) is fully handled by contextual rules.
const CHAR_MAP: [string, string][] = [
  ['ⲁ', 'a'],
  ['ⲃ', 'b'],
  ['ⲅ', 'g'],
  ['ⲇ', 'd'],
  ['ⲉ', 'e'],
  ['ⲍ', 'z'],
  // Standardized to 'e' to match LLM examples (like tekklesia)
  ['ⲏ', 'e'],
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
  ['ⲩ', 'u'],
  ['ⲫ', 'ph'],
  ['ⲯ', 'ps'],
  ['ⲱ', 'o'], // ASCII representation of Omega
  ['ϣ', 'sh'],
  ['ϥ', 'f'],
  ['ϧ', 'kh'],
  ['ϩ', 'h'],
  ['ϫ', 'j'],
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

/** Context-sensitive rules based on Greco-Bohairic pronunciation. */
function applyContextualRules(text: string): string {
  // Upsilon (ⲩ) contextual rules - must happen before Alpha/Ei mappings
  // ⲩ -> v after ⲁ (a) or ⲉ (e)
  text = text.replace(/([ⲁⲉ])ⲩ/g, '$1v');

  // Standardize Ou early
  text = text.replace(/ⲟⲩ/g, 'ou'); // ⲟⲩ -> ou

  // Veeta (ⲃ) contextual rules
  text = text.replace(/ⲃ(?=[ⲁⲉⲓⲏⲟⲩⲱ])/g, 'v'); // ⲃ -> v before vowels
  text = text.replace(/ⲃ/g, 'b'); // ⲃ -> b elsewhere

  // Gamma (ⲅ) contextual rules
  // ⲅ -> n before another ⲅ (ng)
  text = text.replace(/ⲅ(?=ⲅ)/g, 'n');
  // ⲅ -> g before front vowels
  text = text.replace(/ⲅ(?=[ⲓⲉⲏⲩ])/g, 'g');
  text = text.replace(/ⲅ/g, 'gh'); // ⲅ -> gh elsewhere

  // Chi (ⲭ) contextual rules
  // ⲭ -> sh before front vowels
  text = text.replace(/ⲭ(?=[ⲉⲏⲓⲩ])/g, 'sh');
  text = text.replace(/ⲭ/g, 'kh'); // ⲭ -> kh elsewhere

  // Consonant softening rules (Greek influence)
  // ⲧ -> d after ⲛ (e.g., Pantokrator -> Pandokrator)
  text = text.replace(/(?<=ⲛ)ⲧ/g, 'd');
  // ⲡ -> b after ⲙ (e.g., Ampelon -> Ambelon)
  text = text.replace(/(?<=ⲙ)ⲡ/g, 'b');

  // Multi-character sequences (double consonants)
  text = text.replace(/ⲕⲕ/g, 'kk');
  text = text.replace(/ⲙⲙ/g, 'mm');
  text = text.replace(/ⲛⲛ/g, 'nn');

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

  // 2. Handle the Jinkim (grave accent ̀) before stripping other diacritics.
  // When over a consonant, it adds an 'e' sound before it (e.g., ⲛ̀ -> en).
  t = t.replace(/([ⲃⲅⲇⲍⲑⲕⲗⲙⲛⲝⲡⲣⲥⲧⲫⲭⲯϣϥϧϩϫϭϯ])\u0300/g, 'e$1');

  // 3. Remove any remaining combining diacritics (e.g., supralinear strokes over vowels)
  t = t.replace(COMBINING_MARKS, '');

  // 4. Apply advanced contextual phonetic rules
  let result = applyContextualRules(t);

  // 5. Apply basic character mappings for everything else
  for (const [coptic, latin] of CHAR_MAP) {
    result = result.split(coptic).join(latin);
  }

  // 6. Collect unmapped Coptic characters (Unicode blocks 2C80-2CFF and 03E2-03EF)
  const unmapped = [...new Set([...result].filter(isCopticCodepoint))].join('');

  return { result, unmapped };
}

/** Transliterate Coptic text to Latin script. */
export function translit(text: string | null | undefined): string {
  return translitWithWarnings(text).result;
}
