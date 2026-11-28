#!/usr/bin/env python3
"""Print texts/names.json as a sheet for the church reader: every spelling with a box to tick or a line to correct.

    python3 scripts/names-review.py            # → review/names-review.pdf (gitignored)

Standard library + headless Google Chrome (set $CHROME to its binary if it isn't in the usual place).
When the sheet comes back, set "checked": true on each entry the reader ticked, fix the others, and fill
in the blank ones; only then does the app show a spelling as the church's.
"""

import html
import importlib.util
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "review" / "names-review.pdf"

_spec = importlib.util.spec_from_file_location("coptictranslit", ROOT / "scripts/reference/coptictranslit.py")
ct = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(ct)

# What the 27 Nov 2026 source review (texts/names-review.md) could not settle from a church text.
QUESTIONS = [
    "Marina → Ⲙⲁⲣⲓⲛⲁ, Youstina → Ⲓⲟⲩⲥⲧⲓⲛⲁ, Christina → Ⲭⲣⲓⲥⲧⲓⲛⲁ, Theodora → Ⲑⲉⲟⲇⲱⲣⲁ, Chloe → Ⲭⲗⲟⲏ follow their Greek spellings; no church text was found that names them (the app says “From the Greek”). Right?",
    "Irene: Ⲓⲣⲏⲛⲏ or Ϩⲓⲣⲏⲛⲏ? (Left blank, spelled by sound, until settled.)",
    "Moses → Ⲙⲱⲩⲥⲏⲥ, the prophet's spelling. The Commemoration spells St. Moses the Strong Ⲙⲱⲥⲏ. Should a Moussa named after him get Ⲙⲱⲥⲏ?",
    "Theodore → Ⲑⲉⲱⲇⲟⲣⲟⲥ and Gregory → Ⲅⲣⲓⲅⲟⲣⲓⲟⲥ follow the Psalmody; the liturgy also spells Ⲑⲉⲟⲇⲱⲣⲟⲥ and Ⲅⲣⲏⲅⲟⲣⲓⲟⲥ. Which for a name?",
    "Catherine, Verena, Dolagi, Rewis: how does the church write them? (St. Rewis is Ⲧⲉϫⲓ in the Commemoration, a different name from Rewis.)",
    "Philemon → Ⲫⲩⲗⲓⲙⲱⲛ (as Horner spells it): right for a name?",
    "Theodore → Ⲑⲉⲱⲇⲟⲣⲟⲥ (the Commemoration). Pope Tawadros II is Ⲑⲉⲟⲇⲟⲣⲟⲥ in the Litany of the Fathers: should a Tawadros named after him get that?",
]

# The sound rules in src/lib/names.ts (RULES and SINGLE), every one of them, as the reader should see them. The
# examples are names NOT on the list (so none can be copied into a blank as if it were the church's spelling), and
# each is pinned by src/lib/__tests__/names.test.ts. Change this table whenever those rules change.
SOUND_RULES = [
    ("sh", "ϣ", "Sherif → Ϣⲉⲣⲓϥ"), ("kh", "ϧ", "Khalil → Ϧⲁⲗⲓⲗ"),
    ("ch before r or l", "ⲭ", "Chris → Ⲭⲣⲓⲥ"), ("ch elsewhere, tch", "ϭ", "Chad → Ϭⲁⲇ, Mitch → Ⲙⲓϭ"),
    ("th", "ⲑ", "Ethan → Ⲉⲑⲁⲛ"), ("ph, f", "ⲫ, ϥ", "Ralph → Ⲣⲁⲗⲫ, Fady → Ϥⲁⲇⲓ"), ("ps", "ⲯ", ""),
    ("g, gh, gg", "ⲅ (one, because ⲅⲅ is read “ng”)", "Ghada → Ⲅⲁⲇⲁ, Maggie → Ⲙⲁⲅⲓⲉ"),
    ("j", "ϫ", "Jessica → Ϫⲉⲥⲥⲓⲕⲁ"), ("ti", "ϯ", "Tina → Ϯⲛⲁ"), ("b, v", "ⲃ", "Olivia → Ⲟⲗⲓⲃⲓⲁ"),
    ("h", "ϩ, but silent at the end after a", "Sameh → Ⲥⲁⲙⲉϩ, Leah → Ⲗⲉⲁ"),
    ("ou, oo, u, w", "ⲟⲩ", "William → Ⲟⲩⲓⲗⲗⲓⲁⲙ"), ("qu", "ⲕⲟⲩ", "Quinn → Ⲕⲟⲩⲓⲛⲛ"),
    ("ee, i, y", "ⲓ", "Fady → Ϥⲁⲇⲓ"), ("c", "ⲥ before e, i, y; else ⲕ", "Cecilia → Ⲥⲉⲥⲓⲗⲓⲁ"),
    ("k, ck, q", "ⲕ", "Jack → Ϫⲁⲕ"), ("x", "ⲝ", "Max → Ⲙⲁⲝ"), ("z", "ⲍ", "Zoe → Ⲍⲟⲉ"),
    ("a d e l m n o p r s t", "ⲁ ⲇ ⲉ ⲗ ⲙ ⲛ ⲟ ⲡ ⲣ ⲥ ⲧ", ""),
    ("doubled letters", "stay doubled (except gg)", "Jessica → Ϫⲉⲥⲥⲓⲕⲁ"),
]


def chrome() -> str:
    for c in (os.environ.get("CHROME", ""), "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
              "google-chrome", "chromium"):
        if c and (Path(c).exists() or shutil.which(c)):
            return c
    sys.exit("Google Chrome not found; set $CHROME to its binary")


def e(s: str) -> str:
    return html.escape(s, quote=False)


def row(i: int, n: dict) -> str:
    also = f'<div class="also">also {e(", ".join(n["also"]))}</div>' if n["also"] else ""
    if n["coptic"]:
        cop = f'<td class="cop">{e(n["coptic"])}</td><td class="reads">{e(ct.translit(n["coptic"]))}</td>'
        mark = ('<td class="tick done">✓ checked</td><td class="fix"></td>' if n["checked"]
                else '<td class="tick">☐</td><td class="fix"></td>')
    else:
        cop = '<td class="cop blank"></td><td class="reads">—</td>'
        mark = '<td class="tick"></td><td class="fix">write the spelling at left</td>'
    return (f'<tr><td class="num">{i}</td><td><b>{e(n["name"])}</b>{also}<div class="for">{e(n["for"])}</div></td>'
            f'{cop}<td class="src">{_coptic(n["source"])}</td>{mark}</tr>')


def main() -> None:
    names = json.loads((ROOT / "texts/names.json").read_text(encoding="utf-8"))
    spelled = [n for n in names if n["coptic"]]
    blank = [n for n in names if not n["coptic"]]
    head = ('<tr><th>#</th><th>Name</th><th>Coptic</th><th>Reads as</th><th>Source</th>'
            '<th>Correct</th><th>If not, the right spelling</th></tr>')
    font = (ROOT / "public/fonts/NotoSansCoptic.woff2").as_uri()
    doc = f"""<!doctype html><html><head><meta charset="utf-8"><style>
@font-face {{ font-family: Coptic; src: url('{font}'); }}
@page {{ size: letter; margin: 0.5in 0.45in; }}
body {{ font: 10.5px/1.35 -apple-system, Helvetica, Arial, sans-serif; color: #1d1d1f; }}
h1 {{ font-size: 18px; margin: 0 0 4px; }} h2 {{ font-size: 14px; margin: 18px 0 6px; break-after: avoid; }}
p {{ margin: 0 0 8px; }}
table {{ width: 100%; border-collapse: collapse; }}
th {{ text-align: left; font-size: 9px; text-transform: uppercase; letter-spacing: .5px; color: #5b5b63; border-bottom: 1.5px solid #1d1d1f; padding: 4px; }}
td {{ border-bottom: 1px solid #d6d6db; padding: 5px 4px; vertical-align: middle; }}
tr {{ break-inside: avoid; }}
.num {{ color: #8a8a90; width: 18px; }}
.also, .for {{ font-size: 9px; color: #5b5b63; }}
.cop {{ font-family: Coptic; font-size: 20px; white-space: nowrap; }}
.blank {{ border: 1.5px dashed #9b2335; min-width: 120px; }}
.reads {{ font-style: italic; color: #5b5b63; }}
.src {{ font-size: 8.5px; color: #5b5b63; max-width: 150px; }}
.tick {{ font-size: 16px; text-align: center; width: 44px; }} .done {{ font-size: 9px; color: #2f7d4f; }}
.src .c {{ font-family: Coptic; font-size: 11px; }}
.fix {{ width: 150px; font-size: 8.5px; color: #9b2335; border-bottom: 1px solid #1d1d1f; }}
ol li {{ margin-bottom: 7px; }} .q {{ font-family: -apple-system, Helvetica, Arial, sans-serif; }}
.q .c, .rules .c {{ font-family: Coptic; font-size: 14px; }}
.rules td {{ padding: 3px 4px; }}
</style></head><body>
<h1>Coptic names: spelling check</h1>
<p>Each spelling below will be shown in the free Coptic Transliterator app as “the church's spelling” and printed on
keepsakes. Please tick <b>Correct</b>, or write the right spelling. “Reads as” is the app's own reading of the Coptic,
for checking only. Sources: Horner's Bohairic New Testament (public domain) and Wikipedia.</p>
<p>Under each name, the app also accepts the spellings listed after “also”. <b>Cross out any that is really a different
name</b> (for example a girl's name listed under a saint).</p>
<h2>Names with a spelling ({len(spelled)})</h2>
<table>{head}{"".join(row(i + 1, n) for i, n in enumerate(spelled))}</table>
<h2>Names that need a spelling ({len(blank)})</h2>
<p>Popular names no source gave a spelling for. Please write each one in the dashed box.</p>
<table>{head}{"".join(row(len(spelled) + i + 1, n) for i, n in enumerate(blank))}</table>
<h2>Questions</h2>
<ol class="q">{"".join(f"<li>{_coptic(q)}</li>" for q in QUESTIONS)}</ol>
<h2>Names not on the list are spelled by sound</h2>
<p>Letter by letter, with these rules. Are they right? Cross out any that are wrong and write the right letter.</p>
<table class="rules"><tr><th>English letters</th><th>Coptic</th><th>Example</th></tr>
{"".join(f"<tr><td>{e(a)}</td><td>{_coptic(b)}</td><td>{_coptic(x)}</td></tr>" for a, b, x in SOUND_RULES)}</table>
</body></html>"""
    OUT.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        src = Path(tmp) / "sheet.html"
        src.write_text(doc, encoding="utf-8")
        subprocess.run([chrome(), "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                        "--allow-file-access-from-files", f"--print-to-pdf={OUT}", src.as_uri()],
                       check=True, capture_output=True)
    print(f"{OUT} ({len(spelled)} spellings, {len(blank)} blanks, {len(QUESTIONS)} questions)")


def _coptic(s: str) -> str:
    """Escape, setting each Coptic run in the Coptic face."""
    out, run = [], []
    for ch in s:
        if "Ⲁ" <= ch <= "⳿" or "Ϣ" <= ch <= "ϯ" or "̀" <= ch <= "ͯ":
            run.append(ch)
            continue
        if run:
            out.append(f'<span class="c">{e("".join(run))}</span>')
            run = []
        out.append(e(ch))
    if run:
        out.append(f'<span class="c">{e("".join(run))}</span>')
    return "".join(out)


if __name__ == "__main__":
    main()
