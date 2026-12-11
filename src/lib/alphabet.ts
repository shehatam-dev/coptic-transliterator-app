// Alphabet palette + pronunciation guide: Greco-Bohairic, as the Coptic Orthodox
// Church reads it. `latin` is what the engine writes and `soundsLike` how to say
// it; both follow docs/pronunciation.md, so change them with the engine.

export interface CopticLetter {
  coptic: string;
  name: string;
  latin: string;
  soundsLike: string;
}

export const ALPHABET: CopticLetter[] = [
  { coptic: 'ⲁ', name: 'Alpha', latin: 'a', soundsLike: '[ɑː] as in “mark”' },
  { coptic: 'ⲃ', name: 'Vita', latin: 'v / b', soundsLike: '“v” before a vowel, “b” elsewhere (but ⲁⲃⲃⲁ is avva, ⲧⲱⲃϩ tovh)' },
  { coptic: 'ⲅ', name: 'Gamma', latin: 'g / gh / n', soundsLike: '“g” before ⲉ ⲏ ⲓ ⲩ, “n” before ⲅ ⲕ ⲝ ⲭ, “gh” (Arabic غ) elsewhere' },
  { coptic: 'ⲇ', name: 'Delta', latin: 'd', soundsLike: '“th” as in “then”; [d] as in “day” in names' },
  { coptic: 'ⲉ', name: 'Eie', latin: 'e', soundsLike: '[ɛ] as in “send”' },
  { coptic: 'ⲋ', name: 'Soou', latin: '6', soundsLike: 'the numeral six' },
  { coptic: 'ⲍ', name: 'Zeta', latin: 'z', soundsLike: '[z] as in “zoo”' },
  { coptic: 'ⲏ', name: 'Eta', latin: 'i', soundsLike: '[iː] “ee” as in “meet”' },
  { coptic: 'ⲑ', name: 'Theta', latin: 'th / t', soundsLike: '[θ] as in “thanks”, “t” after ⲥ or ϣ' },
  { coptic: 'ⲓ', name: 'Iota', latin: 'i / y', soundsLike: '[i] as in “eat”, “y” before a vowel at the start of a word or after another ⲓ (ⲓⲱⲧ yot)' },
  { coptic: 'ⲕ', name: 'Kappa', latin: 'k', soundsLike: '[k] as in “key”' },
  { coptic: 'ⲗ', name: 'Laula', latin: 'l', soundsLike: '[l] as in “lion”' },
  { coptic: 'ⲙ', name: 'Mey', latin: 'm', soundsLike: '[m] as in “may”' },
  { coptic: 'ⲛ', name: 'Ney', latin: 'n', soundsLike: '[n] as in “no”' },
  { coptic: 'ⲝ', name: 'Eksi', latin: 'x', soundsLike: '[ks] as in “taxi”' },
  { coptic: 'ⲟ', name: 'O', latin: 'o', soundsLike: '[oʊ] as in “code”' },
  { coptic: 'ⲡ', name: 'Pi', latin: 'p', soundsLike: '[p] as in “pizza”' },
  { coptic: 'ⲣ', name: 'Ro', latin: 'r', soundsLike: '[r] as in “rope”' },
  { coptic: 'ⲥ', name: 'Sima', latin: 's', soundsLike: '[s] as in “see”' },
  { coptic: 'ⲧ', name: 'Tav', latin: 't', soundsLike: '[t] as in “time”' },
  { coptic: 'ⲩ', name: 'Epsilon', latin: 'y / v / ou', soundsLike: '“ee” on its own, “v” after ⲁ or ⲉ, “oo” in ⲟⲩ' },
  { coptic: 'ⲫ', name: 'Phi', latin: 'f', soundsLike: '[f] as in “Phil”' },
  { coptic: 'ⲭ', name: 'Khi', latin: 'k / sh / kh', soundsLike: '“k” in the common Coptic words (ⲭⲱ, ⲭⲏⲙⲓ); in Greek ones “sh” before ⲉ ⲏ ⲓ ⲩ, “kh” elsewhere' },
  { coptic: 'ⲯ', name: 'Epsi', latin: 'ps', soundsLike: '[ps] as in “wraps”' },
  { coptic: 'ⲱ', name: 'Omega', latin: 'o', soundsLike: '[oʊ] as in “code”' },
  { coptic: 'ϣ', name: 'Shai', latin: 'sh', soundsLike: '[ʃ] as in “she”' },
  { coptic: 'ϥ', name: 'Fai', latin: 'f', soundsLike: '[f] as in “fun”' },
  { coptic: 'ϧ', name: 'Khai', latin: 'kh', soundsLike: '[x], guttural “kh”' },
  { coptic: 'ϩ', name: 'Hori', latin: 'h', soundsLike: '[h] as in “happy”' },
  { coptic: 'ϫ', name: 'Janja', latin: 'j / g', soundsLike: '“j” before ⲉ ⲏ ⲓ, “g” as in “go” elsewhere' },
  { coptic: 'ϭ', name: 'Chima', latin: 'ch', soundsLike: '[tʃ] as in “church”' },
  { coptic: 'ϯ', name: 'Ti', latin: 'ti', soundsLike: '[ti] as in “tea”' },
];

/** The jinkim isn't a letter, but belongs in the pronunciation guide. */
export const JINKIM: CopticLetter = {
  coptic: '◌̀',
  name: 'Jinkim',
  latin: 'e',
  soundsLike: 'adds an “e” sound before the consonant it sits on; over a vowel, makes it a syllable of its own',
};
