#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Regenerate the golden parity file from the canonical Python engine.

The TypeScript engine in src/lib/translit.ts must produce byte-identical
output to `coptictranslit` — the Python package originally published from the
sibling repo coptic-transliterator-llm. This script runs the Python engine
over the text library plus a set of edge cases and writes the expected
outputs to src/lib/__tests__/golden.json, which vitest replays against the
TS port.

The engine is VENDORED at scripts/reference/coptictranslit.py, and since
v2.1.0 (Dec 2026: nomina sacra, Ⲫϯ and overlined numerals; v3.0.0, the Church's readings) the vendored copy
IS the canonical engine: the sibling repo is archived at v2.0.0, which is also
what PyPI has. When the sibling repo is present next to this one, a warning
is printed if it holds a newer or equal version that differs, or one it can't
read. (A change there made without a version bump can't be told apart from
the old 2.0.0, which is why the sibling stays archived.)

Run whenever either engine's rules change:
    python3 scripts/gen-golden.py
"""

import filecmp
import importlib.util
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VENDORED = os.path.join(ROOT, "scripts", "reference", "coptictranslit.py")
UPSTREAM = os.path.join(
    os.path.dirname(ROOT), "coptic-transliterator-llm", "coptictranslit", "__init__.py"
)


def version_of(path):
    """The __version__ a copy of the engine declares, as a tuple of ints."""
    with open(path, encoding="utf-8") as f:
        m = re.search(r'^__version__ = "([0-9.]+)"', f.read(), re.M)
    return tuple(int(x) for x in m.group(1).split(".")) if m else ()


def load_engine():
    """Import the vendored engine, warning if upstream holds a change it lacks."""
    if os.path.exists(UPSTREAM) and not filecmp.cmp(VENDORED, UPSTREAM, shallow=False):
        ours, theirs = version_of(VENDORED), version_of(UPSTREAM)
        if not theirs or theirs >= ours:
            print(
                "WARNING: ../coptic-transliterator-llm holds engine "
                f"{'.'.join(map(str, theirs))}, not older than the vendored "
                f"{'.'.join(map(str, ours))}, and they differ.\n"
                "         Bring its change into the vendored copy (and translit.ts), then rerun.",
                file=sys.stderr,
            )
    spec = importlib.util.spec_from_file_location("coptictranslit_ref", VENDORED)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.translit_with_warnings


EDGE_CASES = [
    # Contextual rules
    "ⲉⲩⲁⲅⲅⲉⲗⲓⲟⲛ",
    "ⲡⲁⲛⲧⲟⲕⲣⲁⲧⲱⲣ",
    "ⲁⲙⲡⲉⲗⲟⲛ",
    "ⲭⲉⲣⲉ",
    "ⲭⲣⲓⲥⲧⲟⲥ",
    "ⲛ̀ⲑⲟⲕ",
    # v3.0.0: the Church's readings (docs/pronunciation.md), one line a rule
    "Ⲕⲩⲣⲓⲉ ⲉ̀ⲗⲉⲏ̀ⲥⲟⲛ Ⲑⲱⲕ ⲧⲉ ϯϫⲟⲙ ⲛⲉⲙ ⲡⲓⲱ̀ⲟⲩ ϣⲁ ⲉ̀ⲛⲉϩ ⲁ̀ⲙⲏⲛ ⲁⲙⲏⲛ ⲛⲁⲙⲏⲛ ⲁⲗⲗⲏⲗⲟⲩⲓⲁ ⲁ̀ⲗⲗⲏⲗⲟⲩⲓ̀ⲁ",
    "ⲧⲏⲣⲟⲩ ⲙ̀ⲙⲏⲓ ⲉ̀ϩ̀ⲣⲏⲓ ⲉⲧⲧⲁⲓⲏⲟⲩⲧ Ⲓⲏⲥⲟⲩⲥ Ⲅⲁⲃⲣⲓⲏⲗ ⲡⲓⲏ̀ⲓ ⲡ̀ⲏⲓ",
    "ⲙⲁⲣⲧⲩⲣⲟⲥ ⲩ̀ⲡⲉⲣ Ⲙⲱⲩ̀ⲥⲏⲥ ⲁⲩ̀ ⲉ̀ⲩⲭⲏ Ⲇⲁⲩⲓⲇ ⲉⲑⲟⲩⲁⲃ ⲟⲩⲟϩ ⲟⲩⲱ̀ⲟⲩ",
    "ϫⲉ ⲥⲁϫⲓ ϫⲏⲕ ϫⲓ̀ ϫⲟⲙ ⲉ̀ϫⲱⲛ ⲟⲩϫⲁⲓ ⲧⲁϫⲣⲟ ϩⲗⲟϫ ⲁ̀ⲣⲉϫ̀ⲫⲟ",
    "ⲭⲏⲙⲓ ⲭⲁ ⲁϥⲭⲁⲩ ⲛ̀ⲧⲉϥⲭⲁ ⲭⲁⲣⲱⲟⲩ ⲭⲁⲛⲁⲁⲛ ⲭⲁⲙⲏ ⲡⲓⲭⲱ ⲭⲱ̀ⲣⲁ ⲭⲱⲣⲓⲥ ⲭⲱⲗⲉⲙ ⲉⲧⲭⲏ ⲑⲏⲉ̀ⲧⲟⲩⲭⲏ ⲁⲣⲭⲏ ⲇⲓⲁⲇⲟⲭⲏ",
    "ⲡⲓⲭ̀ⲣⲱⲙ ⲡⲓⲭ̀ⲗⲟⲙ ⲭ̀ⲣⲟϥ ⲭ̀ⲟⲩⲁⲃ ⲭ̀ⲛⲁⲭⲁ ⲃⲉⲭⲉ ⲉⲛⲭⲁⲓ ⲯⲩⲭⲏ ⲉ̀ⲧⲁⲯ̀ⲩⲭⲏ ⲉⲩⲭⲏ Ⲙⲓⲭⲁⲏⲗ ⲓⲥⲭⲩⲣⲟⲥ ⲭ̀ⲣⲓⲥⲧⲟⲥ",
    "ⲉⲃⲟⲗ ⲫⲟⲃⲟⲩ ⲁⲃⲃⲁ ⲧⲱⲃϩ ⲉⲃϣⲓ ⲧⲉⲃⲧ ⲛⲟⲩⲃ ⲁⲃⲣⲁⲁⲙ ⲥⲁⲃⲃⲁⲧⲟⲛ ⲃⲓ̀",
    "ⲥⲁⲗⲡⲓⲅⲅⲟⲥ ⲁⲛⲁⲅⲕⲏ ⲥⲫⲓⲅⲝ ⲁⲅⲓⲟⲥ ⲅⲁⲣ ⲅ̀ⲣⲁⲫⲏ ⲁⲅⲓ̀",
    "ⲙⲁⲧⲁⲥⲑⲟ ⲡⲓⲥ̀ⲑⲟⲓ ⲙ̀ⲡⲉⲕⲙ̀ⲑⲟ ⲛ̀ⲧⲉ ϯϭⲣⲟⲙⲡⲓ ⲓⲱⲧ Ⲓⲟⲩⲇⲁ ⲡⲓⲓⲱⲧ ⲓ̀ⲁ ⲓⲥϫⲉⲛ",
    "ⲛ̀ⲟⲩⲭ̀ⲃⲟⲃ ⲭⲁⲙⲉ ⲭⲁⲧⲟⲩ ⲭⲁⲧⲉⲛ ⲛ̀ⲭⲁⲛⲟⲃⲓ ⲁⲅⲭ ⲅⲩⲙⲛⲁⲥⲓⲟⲛ ⲡⲁϣⲑⲉ ϣⲑⲟⲣⲧⲉⲣ ⲭⲉ̀ ⲁⲙⲏⲛⲁ",
    # Basics
    "ⲡⲛⲟⲩⲧⲉ",
    "ⲧⲉⲕⲕⲗⲏⲥⲓⲁ",
    "ⲙⲁⲣⲓⲁ",
    "ϣⲉⲣⲉ",
    "ϯ",
    # Case, punctuation, structure
    "Ⲙⲁⲣⲓⲁ",
    "ⲡⲛⲟⲩⲧⲉ, ⲙⲁⲣⲓⲁ!",
    "ⲙⲁⲣⲓⲁ\nⲙⲁⲣⲓⲁ",
    # Diacritics beyond the jinkim (supralinear stroke)
    "ⲡ̅ⲛ̅ⲟⲩⲧⲉ",
    # Unmapped characters
    "ⲡⲛⲟⲩⲧⲉ ⳁ",
    "ⳁ ⳁ ⳁ",
    # Mixed script
    "Amen ⲁⲙⲏⲛ amen",
    # Nomina sacra, as the liturgical books write them (coptish-datastore)
    "Ϧⲉⲛ Ⲡⲭ̅ⲥ̅ Ⲓⲏ̅ⲥ̅ ⲡⲉⲛⲟ̅ⲥ̅. Ⲁⲙⲏⲛ ⲁ̅ⲗ̅",
    "ⲙ̀Ⲡⲟ̅ⲥ̅ Ⲡ̀ⲟ̅ⲥ̅ ⲛⲁⲟ̅ⲥ̅ ⲧⲉⲛⲟ̅ⲥ̅ ⲉ̀Ⲡⲟ̅ⲥ̅",
    "ⲛⲏⲉ̅ⲑ̅ⲩ̅ ⲉ̅ⲑ̅ⲩ ⲉ̀̅ⲑ̅ⲩ̅ ⲑⲏⲉ̅ⲑ̅ⲩ̅ ⲙ̀Ⲡⲭ̅ⲥ̅",
    "ⲡⲉⲛⲥ̅ⲱ̅ⲣ̅ ⲡⲓⲡ̅ⲛ̅ⲁ̅ ⲭ̅ⲉ̅ ⲓ̅ⲗ̅ⲏ̅ⲙ̅ ⲇ̅ⲁ̅ⲇ̅ ⲑ̅ⲥ̅",
    # Not in the table (no source for these forms): read letter by letter
    "ⲡⲓⲥ̅ⲣ̅ⲟ̅ⲥ̅ ⲓ̅ⲥ̅ⲗ̅",
    # A double overline (thousands) is never read as a number
    "ⲁ\u033f ⲃ\u033fⲣ\u033f",
    "Ⲭⲉⲣⲉ ⲛⲉ Ⲙⲁⲣⲓⲁ: ⲡ̀ⲥⲱϯ ⲛ̀Ⲁ̀ⲇⲁⲙ ⲡⲉⲛⲓⲱⲧ: ⲭ̅ⲉ̅: Ⲑ̀ⲙⲁⲩ ⲙ̀Ⲡⲓⲙⲁⲙ̀ⲫⲱⲧ",
    # The half marks (U+FE24-FE26) that stand in for the overline
    "ⲭ︤ⲥ︥ ⲓ︦ⲏ︦ⲥ︦",
    # Ⲫϯ, written short with no overline
    "ⲛ̀ⲧⲉ Ⲫϯ, ⲙ̀Ⲫϯ Ⲫ̀ϯ ⲉ̀Ⲫϯ: ⲫ̅ϯ̅ ⲛ̀Ⲫϯ",
    # ... but only alone or after a one-letter preposition (bound forms stay letters)
    "ⲁⲫϯ ⲡⲉⲛⲫϯ",
    # Overlined numerals
    "(ⲅ̅) (ⲕ̅ⲇ̅) Ⲯⲁⲗⲙⲟⲥ ⲣ̅ⲙ̅ⲑ̅ ⲣ̅ⲛ̅ (Ⲑⲉⲟ̀ⲇⲟⲣⲟⲥ ⲃ̅) ⳁ̅ⲝ̅ⲋ̅ ⲓ̅",
    # ... and what is not one: Sahidic's lone ⲛ̅ ⲙ̅, ascending letters, a partial stroke
    "ⲛ̅ ⲙ̅ ⲁ̅ⲃ̅ ⲡ̅ⲛ̅ⲟⲩⲧⲉ ⲥ̅ⲛ̅ⲧⲉ",
    # No overline, no expansion
    "ⲟⲥ ⲡⲉⲛⲟⲥ ⲭⲥ ⲁⲗ",
    # An overline outside the key, one stray stroke, a numeral not all overlined
    "ⲙ̅ⲡⲉⲭ︤ⲥ︥ ⲛⲟⲙⲟⲥ̅ ⲁⲅⲓⲟⲥ̅ ⲣ̅ⲛ",
    # The Coptic block's own combining marks (U+2CEF-2CF1), stripped like the rest
    "ϩ\u2cefⲁ\u2cf0ⲣ\u2cf1",
]


def main():
    translit_with_warnings = load_engine()

    with open(os.path.join(ROOT, "texts", "library.json"), encoding="utf-8") as f:
        library = json.load(f)

    inputs = EDGE_CASES + [t["coptic"] for t in library]

    cases = []
    for text in inputs:
        result, unmapped = translit_with_warnings(text)
        cases.append({"input": text, "result": result, "unmapped": unmapped})

    out_path = os.path.join(ROOT, "src", "lib", "__tests__", "golden.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(cases, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"wrote {len(cases)} golden cases -> {out_path}")


if __name__ == "__main__":
    main()
