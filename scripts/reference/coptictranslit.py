#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
coptictranslit — rule-based Coptic to Latin transliteration.

Pure Python (standard library only): plain ASCII letters that read the way the
Coptic Orthodox Church says the words, in its Greco-Bohairic pronunciation. The
rules are the Southern US Diocese's (Fr. Kyrillos Makar, "The Coptic Language",
the diocese's lecture notes), checked against 796 verses that the Coptish
Datastore gives in Coptic and in a church reader's own English letters; see
docs/pronunciation.md for each rule, its source and what was rejected.
This package is the canonical engine behind the Coptic Transliteration Tool
(https://ai-coptic-transliterator.streamlit.app).

Usage:
    >>> from coptictranslit import translit
    >>> translit("Ⲕⲩⲣⲓⲉ ⲉ̀ⲗⲉⲏ̀ⲥⲟⲛ")
    'kyrie eleison'
"""

import re
import unicodedata

__version__ = "3.0.0"

__all__ = ["CopticTransliterator", "translit", "translit_with_warnings"]


# Overline marks: the supralinear stroke, the macron, the double overline and
# the half marks (U+FE24-FE26) that some fonts and keyboards use instead.
OVERLINES = "\u0304\u0305\u033f\ufe24\ufe25\ufe26"

# A word: Coptic letters with their combining marks.
WORD = re.compile(r"[\u2c80-\u2cff\u03e2-\u03ef\u0300-\u036f\ufe20-\ufe2f]+")

# Nomina sacra: the overlined abbreviations of the liturgical books, written
# out in full so the ordinary rules read them (Ⲡⲭ̅ⲥ̅ is read "Pikhristos",
# never "pkhs"). Keys are the abbreviation's letters, lowercase, marks removed.
# A key matches at the END of a word, so an article or prefix stays in front
# (ⲡⲉⲛⲟ̅ⲥ̅ -> ⲡⲉⲛϭⲟⲓⲥ, ⲙ̀Ⲡⲟ̅ⲥ̅ -> ⲙ̀Ⲡ̀ϭⲟⲓⲥ), and only when every overlined
# letter of the word lies inside the match: a stroke over other letters (as in
# Sahidic ⲡ̅ⲛ̅ⲟⲩⲧⲉ) is left alone. The match needs at least two overlined
# letters, so one stray stroke on an ordinary word's last letter (ⲛⲟⲙⲟⲥ̅) can't
# turn it into an abbreviation. Longer keys are tried first.
NOMINA_SACRA = [
    ("ⲓⲗⲏⲙ", "ⲓⲉⲣⲟⲩⲥⲁⲗⲏⲙ"),       # Jerusalem
    ("ⲡⲭⲥ", "ⲡⲓⲭⲣⲓⲥⲧⲟⲥ"),         # the Christ
    ("ⲓⲏⲥ", "ⲓⲏⲥⲟⲩⲥ"),            # Jesus
    ("ⲡⲟⲥ", "ⲡ\u0300ϭⲟⲓⲥ"),        # the Lord
    ("ⲉⲑⲩ", "ⲉⲑⲟⲩⲁⲃ"),            # holy
    ("ⲥⲱⲣ", "ⲥⲱⲧⲏⲣ"),             # Saviour
    ("ⲡⲛⲁ", "ⲡ\u0300ⲛⲉⲩⲙⲁ"),       # Spirit
    ("ⲇⲁⲇ", "ⲇⲁⲩⲓⲇ"),             # David
    ("ⲭⲥ", "ⲭⲣⲓⲥⲧⲟⲥ"),            # Christ
    ("ⲟⲥ", "ϭⲟⲓⲥ"),               # Lord
    ("ⲁⲗ", "ⲁⲗⲗⲏⲗⲟⲩⲓⲁ"),          # alleluia
    ("ⲭⲉ", "ⲭⲉⲣⲉ"),               # hail (the refrain)
    ("ⲑⲥ", "ⲑⲉⲟⲥ"),               # God (Greek)
]

# Ⲫϯ (God) is written short with no overline at all, alone or after a one-letter
# preposition (ⲙ̀Ⲫϯ, ⲉ̀Ⲫϯ, ⲛ̀Ⲫϯ), and is read Ⲫ̀ⲛⲟⲩϯ.
PHNOUTI = "ⲫ\u0300ⲛⲟⲩϯ"
PHNOUTI_PREFIXES = "ⲙⲛⲉ"

# Letters as numbers, when a whole word is overlined: (ⲅ̅) is 3, ⲣ̅ⲛ̅ is 150. A
# double overline (U+033F) means thousands, which this doesn't read: such a word
# stays letters.
NUMERALS = {
    "ⲁ": 1, "ⲃ": 2, "ⲅ": 3, "ⲇ": 4, "ⲉ": 5, "ⲋ": 6, "ⲍ": 7, "ⲏ": 8, "ⲑ": 9,
    "ⲓ": 10, "ⲕ": 20, "ⲗ": 30, "ⲙ": 40, "ⲛ": 50, "ⲝ": 60, "ⲟ": 70, "ⲡ": 80, "ϥ": 90,
    "ⲣ": 100, "ⲥ": 200, "ⲧ": 300, "ⲩ": 400, "ⲫ": 500, "ⲭ": 600, "ⲯ": 700, "ⲱ": 800, "ⳁ": 900,
}


# ⲭ is "k" in words of Coptic origin, and "sh" or "kh" in Greek ones (see
# _apply_contextual_rules). A program can't see a word's origin, so the Coptic
# ones are listed by stem: ⲭⲁ and ⲭⲱ (to put, to forgive), ⲭⲏ (to be, lying),
# ⲭⲏⲙⲓ (Egypt), ⲭⲁⲙⲉ/ⲭⲁⲙⲏ (black), ⲭⲁⲕⲓ (darkness), ⲉⲛⲭⲁⲓ (thing), ⲭⲱⲗⲉⲙ (to
# hasten), ⲭ̀ⲗⲟⲙ (crown), ⲭ̀ⲣⲱⲙ (fire), ⲭ̀ⲣⲟϥ (guile), ⲭ̀ⲃⲟⲃ (cool), ⲃⲉⲭⲉ (wages), and
# the pronoun "you" that begins a verb (ⲭ̀ⲟⲩⲁⲃ, ⲭ̀ⲟⲩⲱϣ, ⲭ̀ⲛⲁ-). Each alternative
# is matched inside one word, its letters only (a jinkim may follow any letter).
_L = "\u2c80-\u2ce4\u03e2-\u03ef"          # a Coptic letter (inside a class)
_END = "(?!\u0300?[" + _L + "])"            # no letter follows: the word, or this part of it, ends here
NATIVE_CHI = re.compile(
    "ⲭ(?=\u0300?(?:"
    # ⲭⲁ, alone or with the ending that says whom (ⲭⲁⲩ, ⲭⲁϥ, ⲭⲁⲥ, ⲭⲁⲛ…), ⲉⲛⲭⲁⲓ; ⲭⲁⲣⲱ-, ⲭⲁⲛⲟⲃⲓ, ⲭⲁⲕⲓ, ⲭⲁⲙⲏ, ⲭⲁⲙⲉ
    "ⲁ(?:(?:ⲩ|ϥ|ⲥ|ⲛ|ⲧ|ⲕ|ⲓ|ⲧⲟⲩ|ⲧⲉⲛ)?" + _END + "|ⲣⲱ|ⲛⲟⲃⲓ|ⲕⲓ|ⲙⲏ" + _END + "|ⲙⲉ)"
    # ⲭⲱ alone, ⲭⲱⲗⲉⲙ; ⲭⲏⲙⲓ, ⲭ̀ⲗⲟⲙ, ⲭ̀ⲣⲱⲙ, ⲭ̀ⲣⲟϥ, ⲭ̀ⲃⲟⲃ
    "|ⲱ(?:" + _END + "|ⲗⲉⲙ)|ⲏⲙⲓ|ⲗⲟⲙ|ⲣⲱⲙ|ⲣⲟϥ|ⲃⲟⲃ))"
    # ⲭⲏ at a word's end, but not the Greek nouns: -ⲣⲭⲏ, -ⲟⲭⲏ, and -ⲩⲭⲏ unless that ⲩ is ⲟⲩ
    "|(?<![ⲣⲟ])(?<!(?<!ⲟ)ⲩ)ⲭ(?=ⲏ" + _END + ")"
    # ⲃⲉⲭⲉ; and "you", a word's first letter, written with its jinkim
    "|(?<=ⲃⲉ)ⲭ(?=ⲉ" + _END + ")"
    "|(?<![" + _L + "\u0300-\u036f])ⲭ(?=\u0300[ⲟⲛ])"
)

# ⲃ is "b" before a consonant, but the diocese's notes list these as "v" all
# the same: ⲁⲃⲃⲁ (Avva, said of a saint or bishop), ⲧⲱⲃϩ (pray), ⲉⲃϣⲓ (slumber),
# ⲧⲉⲃⲧ (fish).
V_WORDS = re.compile("ⲃ(?=ⲃ)|(?<=ⲃ)ⲃ|(?<=ⲧⲱ)ⲃ(?=ϩ)|(?<=ⲉ)ⲃ(?=ϣⲓ)|(?<=ⲧⲉ)ⲃ(?=ⲧ)")


def _is_mark(c):
    """The combining marks of a WORD (the same ranges as its pattern)."""
    return "\u0300" <= c <= "\u036f" or "\ufe20" <= c <= "\ufe2f"


def _numeral(letters):
    """The number an all-overlined word writes, or None when it isn't one: at
    most one letter per place, hundreds then tens then units. A lone ⲙ\u0305 or ⲛ\u0305 is
    Sahidic's overlined preposition, not 40 or 50."""
    if letters in ("ⲙ", "ⲛ"):
        return None
    total, last_place = 0, 3
    for c in letters:
        value = NUMERALS.get(c)
        if value is None:
            return None
        place = 0 if value < 10 else 1 if value < 100 else 2
        if place >= last_place:
            return None
        total += value
        last_place = place
    return total


def _expand_word(match):
    """One word with its abbreviation written out, or unchanged."""
    word = match.group(0)
    letters, starts, over = [], [], []
    for i, c in enumerate(word):
        if _is_mark(c):
            if c in OVERLINES and over:
                over[-1] = True
        else:
            letters.append(c)
            starts.append(i)
            over.append(False)
    s = "".join(letters)

    if s.endswith("ⲫϯ") and (len(s) == 2 or (len(s) == 3 and s[0] in PHNOUTI_PREFIXES)):
        return word[:starts[-2]] + PHNOUTI

    if True not in over:
        return word
    first = over.index(True)
    for key, full in NOMINA_SACRA:
        k = len(s) - len(key)
        if k >= 0 and first >= k and over[k:].count(True) >= 2 and s.endswith(key):
            return word[:starts[k]] + full

    if False not in over and "\u033f" not in word:
        number = _numeral(s)
        if number is not None:
            return str(number)
    return word


class CopticTransliterator:
    def __init__(self):
        # Streamlined to lowercase only. What _apply_contextual_rules settles
        # (ⲃ ⲅ ⲑ ⲭ ϫ in context) has gone by the time these apply.
        self.char_map = {
            "ⲁ": "a",
            "ⲃ": "b",
            "ⲅ": "g",
            "ⲇ": "d",
            "ⲉ": "e",
            "ⲍ": "z",
            "ⲏ": "i",   # "ee as in meet": ⲧⲏⲣⲟⲩ tirou, ⲉ̀ⲗⲉⲏ̀ⲥⲟⲛ eleison
            "ⲑ": "th",
            "ⲓ": "i",
            "ⲕ": "k",
            "ⲗ": "l",
            "ⲙ": "m",
            "ⲛ": "n",
            "ⲝ": "x",
            "ⲟ": "o",
            "ⲡ": "p",
            "ⲣ": "r",
            "ⲥ": "s",
            "ⲧ": "t",
            "ⲩ": "y",   # said "ee" when alone, spelled as English spells it in Greek words: kyrie, martyros, hymnos
            "ⲫ": "f",
            "ⲯ": "ps",
            "ⲱ": "o",   # ASCII representation of Omega
            "ϣ": "sh",
            "ϥ": "f",
            "ϧ": "kh",
            "ϩ": "h",
            "ϫ": "g",   # "j" before ⲉ ⲓ ⲏ (a contextual rule)
            "ϭ": "ch",  # Shima is standardly mapped to ch (as in church)
            "ϯ": "ti",
            "ⲋ": "6",   # Soou is the number 6, not 'f'
        }

    def translit(self, text):
        """
        Transliterate Coptic text to Latin script
        """
        result, _ = self.translit_with_warnings(text)
        return result

    def translit_with_warnings(self, text):
        """
        Transliterate Coptic text to Latin script.

        Returns (result, unmapped) where unmapped is a string of distinct
        Coptic characters that had no mapping and passed through unchanged —
        callers (e.g. the UI) decide how to surface them.
        """
        if not text:
            return "", ""

        # 1. Normalize input to decompose combining characters and lowercase immediately
        text = unicodedata.normalize("NFKD", text).lower()

        # 1b. Write out the abbreviations: nomina sacra, Ⲫϯ, overlined numerals.
        text = WORD.sub(_expand_word, text)

        # 1c. ⲭ in words of Coptic origin is "k". Before the jinkim becomes a
        # letter, since the pronoun "you" is known by it.
        text = NATIVE_CHI.sub("ⲕ", text)

        # 2. Handle the Jinkim (grave accent ̀) before stripping other diacritics.
        # When over a consonant, it adds an 'e' sound before it (e.g., ⲛ̀ -> en).
        text = re.sub(r"([ⲃⲅⲇⲍⲑⲕⲗⲙⲛⲝⲡⲣⲥⲧⲫⲭⲯϣϥϧϩϫϭϯ])\u0300", r"e\1", text)

        # ...and over a vowel it starts a new syllable: kept as a mark of its own
        # (U+E000, a private-use character), so that vowel and the one before it aren't read as a pair.
        text = re.sub(r"([ⲁⲉⲏⲓⲟⲩⲱ])\u0300", "\ue000\\1", text)

        # 3. Remove any remaining combining diacritics (e.g., supralinear strokes over vowels)
        text = "".join(c for c in text if not unicodedata.combining(c))

        # 4. Apply advanced contextual phonetic rules
        result = self._apply_contextual_rules(text)

        # 5. Apply basic character mappings for everything else
        for coptic_char, latin_char in self.char_map.items():
            result = result.replace(coptic_char, latin_char)
        result = result.replace("\ue000", "")

        # 6. Collect unmapped Coptic characters (Unicode blocks 2C80-2CFF and 03E2-03EF)
        unmapped = "".join(dict.fromkeys(c for c in result if (
            0x2C80 <= ord(c) <= 0x2CFF) or (0x03E2 <= ord(c) <= 0x03EF)))

        return result, unmapped

    def _apply_contextual_rules(self, text):
        """
        Apply context-sensitive transliteration rules based on Greco-Bohairic pronunciation
        """
        # Alleluia keeps the form most service books print (Amen follows the ⲏ rule: amin)
        text = re.sub(r"\ue000?ⲁⲗⲗⲏⲗⲟⲩ\ue000?ⲓ\ue000?ⲁ", "alleluia", text)

        # Veeta (ⲃ): v before a vowel and in a few listed words, b elsewhere
        text = V_WORDS.sub("v", text)
        text = re.sub(r"ⲃ(?=\ue000?[ⲁⲉⲓⲏⲟⲩⲱ])", "v", text)
        text = re.sub(r"ⲃ", "b", text)

        # Gamma (ⲅ): n before ⲅ ⲕ ⲝ ⲭ (and the second of two is a plain g), g before ⲉ ⲏ ⲓ ⲩ, gh elsewhere
        text = re.sub(r"ⲅⲅ", "ng", text)
        text = re.sub(r"ⲅ(?=[ⲕⲝⲭ])", "n", text)
        text = re.sub(r"ⲅ(?=\ue000?[ⲓⲉⲏⲩ])", "g", text)
        text = re.sub(r"ⲅ", "gh", text)

        # Janja (ϫ): j before ⲉ ⲓ ⲏ, g elsewhere (the character map's)
        text = re.sub(r"ϫ(?=\ue000?[ⲉⲓⲏ])", "j", text)

        # Chi (ⲭ), in Greek words (the Coptic ones are "k" already): sh before ⲉ ⲏ ⲓ ⲩ, kh elsewhere
        text = re.sub(r"ⲭ(?=\ue000?[ⲉⲏⲓⲩ])", "sh", text)
        text = re.sub(r"ⲭ", "kh", text)

        # Theta (ⲑ): t after ⲥ or ϣ, th elsewhere
        text = re.sub(r"(?<=[ⲥϣ])ⲑ", "t", text)

        # Upsilon (ⲩ): ou after ⲟ, v after ⲁ or ⲉ, "ee" (written y) elsewhere
        text = re.sub(r"ⲟⲩ", "ou", text)
        text = re.sub(r"([ⲁⲉ])ⲩ", r"\1v", text)

        # Iota (ⲓ): y at a word's start before a vowel (ⲓⲱⲧ yot, ⲓⲁⲕⲱⲃ yakob) and after another ⲓ (ⲡⲓⲓⲱⲧ piyot).
        text = re.sub(r"(?<![a-z\ue000\u2c80-\u2ce4\u03e2-\u03ef])ⲓ(?=[ⲁⲉⲟⲱo])", "y", text)
        text = re.sub(r"(?<=ⲓ)ⲓ(?=[ⲁⲉⲟⲱo])", "y", text)

        # Eta (ⲏ) beside ⲓ is one "ee", not two: ⲉ̀ϩ̀ⲣⲏⲓ ehri, ⲙ̀ⲙⲏⲓ emmi, ⲧⲁⲓⲏⲟⲩⲧ taiout. Only the names in -ⲓⲏⲗ
        # (Ⲅⲁⲃⲣⲓⲏⲗ, Ⲇⲁⲛⲓⲏⲗ) say both, written "ie" as English writes them.
        text = re.sub(r"ⲓⲏ(?=ⲗ)", "ⲓe", text)
        text = re.sub(r"ⲓⲏ|ⲏⲓ", "ⲓ", text)

        return text


# Create instance for easy use
transliterator = CopticTransliterator()


def translit(text):
    return transliterator.translit(text)


def translit_with_warnings(text):
    return transliterator.translit_with_warnings(text)
