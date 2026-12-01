#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
coptictranslit — rule-based Coptic to Latin transliteration.

Pure Python (standard library only), following ASCII-only standard
transliteration conventions with Greco-Bohairic contextual phonetic rules.
This package is the canonical engine behind the Coptic Transliteration Tool
(https://ai-coptic-transliterator.streamlit.app).

Usage:
    >>> from coptictranslit import translit
    >>> translit("ⲡⲛⲟⲩⲧⲉ")
    'pnoute'
"""

import re
import unicodedata

__version__ = "2.1.0"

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
        # Streamlined to lowercase only.
        # Note: ⲭ (Chi) is removed from the static map as it is fully handled by regex rules.
        self.char_map = {
            "ⲁ": "a",
            "ⲃ": "b",
            "ⲅ": "g",
            "ⲇ": "d",
            "ⲉ": "e",
            "ⲍ": "z",
            # Standardized to 'e' to match LLM examples (like tekklesia)
            "ⲏ": "e",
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
            "ⲩ": "u",
            "ⲫ": "ph",
            "ⲯ": "ps",
            "ⲱ": "o",   # ASCII representation of Omega
            "ϣ": "sh",
            "ϥ": "f",
            "ϧ": "kh",
            "ϩ": "h",
            "ϫ": "j",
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

        # 2. Handle the Jinkim (grave accent ̀) before stripping other diacritics.
        # When over a consonant, it adds an 'e' sound before it (e.g., ⲛ̀ -> en).
        text = re.sub(r"([ⲃⲅⲇⲍⲑⲕⲗⲙⲛⲝⲡⲣⲥⲧⲫⲭⲯϣϥϧϩϫϭϯ])\u0300", r"e\1", text)

        # 3. Remove any remaining combining diacritics (e.g., supralinear strokes over vowels)
        text = "".join(c for c in text if not unicodedata.combining(c))

        # 4. Apply advanced contextual phonetic rules
        result = self._apply_contextual_rules(text)

        # 5. Apply basic character mappings for everything else
        for coptic_char, latin_char in self.char_map.items():
            result = result.replace(coptic_char, latin_char)

        # 6. Collect unmapped Coptic characters (Unicode blocks 2C80-2CFF and 03E2-03EF)
        unmapped = "".join(dict.fromkeys(c for c in result if (
            0x2C80 <= ord(c) <= 0x2CFF) or (0x03E2 <= ord(c) <= 0x03EF)))

        return result, unmapped

    def _apply_contextual_rules(self, text):
        """
        Apply context-sensitive transliteration rules based on Greco-Bohairic pronunciation
        """
        # Upsilon (ⲩ) contextual rules - must happen before Alpha/Ei mappings
        # ⲩ -> v after ⲁ (a) or ⲉ (e)
        text = re.sub(r"([ⲁⲉ])ⲩ", r"\1v", text)

        # Standardize Ou early
        text = re.sub(r"ⲟⲩ", "ou", text)             # ⲟⲩ -> ou

        # Veeta (ⲃ) contextual rules
        text = re.sub(r"ⲃ(?=[ⲁⲉⲓⲏⲟⲩⲱ])", "v", text)  # ⲃ -> v before vowels
        text = re.sub(r"ⲃ", "b", text)               # ⲃ -> b elsewhere

        # Gamma (ⲅ) contextual rules
        # ⲅ -> n before another ⲅ (ng)
        text = re.sub(r"ⲅ(?=ⲅ)", "n", text)
        # ⲅ -> g before front vowels
        text = re.sub(r"ⲅ(?=[ⲓⲉⲏⲩ])", "g", text)
        text = re.sub(r"ⲅ", "gh", text)              # ⲅ -> gh elsewhere

        # Chi (ⲭ) contextual rules
        # ⲭ -> sh before front vowels
        text = re.sub(r"ⲭ(?=[ⲉⲏⲓⲩ])", "sh", text)
        text = re.sub(r"ⲭ", "kh", text)              # ⲭ -> kh elsewhere

        # Consonant softening rules (Greek influence)
        # ⲧ -> d after ⲛ (e.g., Pantokrator -> Pandokrator)
        text = re.sub(r"(?<=ⲛ)ⲧ", "d", text)
        # ⲡ -> b after ⲙ (e.g., Ampelon -> Ambelon)
        text = re.sub(r"(?<=ⲙ)ⲡ", "b", text)

        # Multi-character sequences (double consonants)
        text = re.sub(r"ⲕⲕ", "kk", text)
        text = re.sub(r"ⲙⲙ", "mm", text)
        text = re.sub(r"ⲛⲛ", "nn", text)

        return text


# Create instance for easy use
transliterator = CopticTransliterator()


def translit(text):
    return transliterator.translit(text)


def translit_with_warnings(text):
    return transliterator.translit_with_warnings(text)
