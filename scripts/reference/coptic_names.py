#!/usr/bin/env python3
"""coptic_names: a name in Coptic letters. The Python twin of src/lib/names.ts.

The shop's order job uses this to print exactly what the free app previews, so the two must stay
rule-identical: scripts/gen-names-golden.py runs this over a corpus of names and writes
src/lib/__tests__/names-golden.json, and the TS tests fail if names.ts answers any of them differently.
Change a rule in BOTH files, regenerate, and run the tests.

Only checked spellings are used (texts/names.json, checked: true); everything else is spelled by sound. A checked
entry with basis "greek" follows its Greek spelling, not a church text: never label it a church spelling.
Standard library only.
"""

import json
import re
import unicodedata
from pathlib import Path

NAMES_JSON = Path(__file__).resolve().parents[2] / "texts" / "names.json"


def _strip_marks(s: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFKD", s) if not unicodedata.combining(c))


def loose_key(s: str) -> str:
    s = re.sub(r"[^a-z]", "", _strip_marks(s).lower())
    s = s.replace("ph", "f")
    s = re.sub(r"ou|oo", "u", s)
    return re.sub(r"ee|y", "i", s)


def load(path: Path = NAMES_JSON) -> list[dict]:
    return json.loads(path.read_text(encoding="utf-8"))


def index(names: list[dict], include_unchecked: bool = False) -> dict[str, dict]:
    out: dict[str, dict] = {}
    for e in names:
        if e["coptic"] is None or (not e["checked"] and not include_unchecked):
            continue
        for n in [e["name"], *e["also"]]:
            out[loose_key(n)] = e
    return out


RULES: list[tuple[str, str]] = [
    (r"ch(?=[rl])", "ⲭ"), (r"tch", "ϭ"), (r"sh", "ϣ"), (r"ch", "ϭ"), (r"kh", "ϧ"), (r"th", "ⲑ"), (r"ph", "ⲫ"),
    (r"ps", "ⲯ"), (r"gh", "ⲅ"), (r"gg", "ⲅ"), (r"ck", "ⲕ"), (r"qu", "ⲕⲟⲩ"), (r"ou|oo", "ⲟⲩ"), (r"ee", "ⲓ"),
    (r"ti", "ϯ"), (r"c(?=[eiy])", "ⲥ"), (r"[uw]", "ⲟⲩ"), (r"x", "ⲝ"),
]
_RULES = [(re.compile(p), c) for p, c in RULES]
_LATIN, _COPTIC = "abcdefghijklmnopqrstvyz", "ⲁⲃⲕⲇⲉϥⲅϩⲓϫⲕⲗⲙⲛⲟⲡⲕⲣⲥⲧⲃⲓⲍ"
assert len(_LATIN) == len(_COPTIC), "SINGLE's two alphabets must line up letter for letter"
SINGLE = dict(zip(_LATIN, _COPTIC, strict=True))
FOLD = {"ø": "o", "ł": "l", "ß": "ss", "æ": "ae", "œ": "oe", "đ": "d", "þ": "th", "ı": "i"}


def sound_spell(word: str) -> str:
    rest = _strip_marks(word).lower()
    rest = re.sub(r"[øłßæœđþı]", lambda m: FOLD[m.group(0)], rest)
    rest = re.sub(r"[^a-z]", "", rest)
    out = ""
    while rest:
        if rest == "h" and out.endswith("ⲁ"):
            break
        for rule, coptic in _RULES:
            m = rule.match(rest)
            if m:
                out += coptic
                rest = rest[m.end():]
                break
        else:
            out += SINGLE.get(rest[0], "")
            rest = rest[1:]
    return out[:1].upper() + out[1:]


_APOSTROPHES = "'’ʼʻ"


def _latin_or_mark(c: str) -> bool:
    if c in _APOSTROPHES or unicodedata.category(c).startswith("M"):
        return True
    return unicodedata.category(c).startswith("L") and unicodedata.name(c, "").startswith("LATIN")


def words_of(text: str) -> list[str]:
    words, cur = [], ""
    for c in unicodedata.normalize("NFKC", text):  # as names.ts: full-width letters, ª, Ⅲ become plain letters
        if _latin_or_mark(c):
            cur += c
        else:
            words.append(cur)
            cur = ""
    words.append(cur)
    return [w for w in words if loose_key(w)]


def name_in_coptic(text: str, names: list[dict] | None = None, include_unchecked: bool = False) -> list[dict]:
    """Each word: {"input", "coptic", "entry"} (entry is the list entry, or None when spelled by sound)."""
    idx = index(names if names is not None else load(), include_unchecked)
    parts = []
    for w in words_of(text):
        e = idx.get(loose_key(w))
        parts.append({"input": w, "coptic": e["coptic"] if e else sound_spell(w), "entry": e})
    return parts


if __name__ == "__main__":
    import sys
    for p in name_in_coptic(" ".join(sys.argv[1:])):
        print(p["input"], p["coptic"], (p["entry"] or {}).get("for", "(by sound)"))
