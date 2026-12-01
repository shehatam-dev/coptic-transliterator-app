#!/usr/bin/env python3
"""Build texts/coptish/library.json from a checkout of the Coptish Datastore.

    git clone https://github.com/markrofail/coptish-datastore <dir>
    python3 scripts/import-coptish.py <dir>

The datastore (MPL-2.0) holds the Sunday Tasbeha (Psalmody), the Doxologies, the
Liturgy of St. Basil (and the Fractions, in English only) in Coptic and English,
verse by verse. This takes every part with verses, in the books' own order, and keeps:

  - each verse as [coptic, english] (english-only verses, such as the priest's
    prayers said aloud in English, as ["", english]; a part said only in English
    stays too, so reading straight through misses nothing);
  - who says it (people / priest / deacon / reader), and whether inaudibly;
  - the season a part or section belongs to (Great Lent, or the rest of the year),
    so Lenten verses never read as part of the ordinary sequence;
  - the English rubrics ("The people chant the last sentence…") as notes;
  - "the day's Gospel is read here" and "the Fraction is prayed here" as notes,
    where the datastore points at readings or the (English-only) Fractions;
  - "the Doxologies are sung here" as a link to that book.

Arabic, and the datastore's own Latin spelling, are left out: the app writes
the reading with its own engine, so every page reads the same way.

The output is a modified form of MPL-2.0 files, so it stays MPL-2.0: it lives in
its own folder with the licence and the source commit beside it. Rerun this to
take a newer commit; never hand-edit the JSON (send corrections upstream).
"""
import glob
import json
import os
import re
import subprocess
import sys

import yaml

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(HERE, "..", "texts", "coptish")

# (source folder, slug, title, subtitle, group). Order is the Library's order.
# The datastore files Matins Raising of Incense under the Liturgy of St. Basil;
# it's its own service, and the Offering and the Word are common to all three
# liturgies (only the anaphora is St. Basil's), hence these groups and subtitles.
BOOKS = [
    ("psalmody", "midnight-praises", "Midnight Praises", "The Sunday Tasbeha (Psalmody)", None),
    ("doxologies", "doxologies", "Doxologies", None, None),
    ("liturgy-st-basil/00-matins-raising-of-incense", "raising-of-incense", "Raising of Incense", "Matins", None),
    ("liturgy-st-basil/01-offering-of-the-lamb", "offering-of-the-lamb", "Offering of the Lamb", None, "The Divine Liturgy"),
    ("liturgy-st-basil/02-liturgy-of-the-word", "liturgy-of-the-word", "Liturgy of the Word", None, "The Divine Liturgy"),
    ("liturgy-st-basil/03-liturgy-of-the-believers", "liturgy-of-the-believers", "Liturgy of the Believers", "The anaphora of St. Basil", "The Divine Liturgy"),
    ("liturgy-st-basil/04-the-distribution-of-the-holy-mysteries", "distribution", "Distribution of the Holy Mysteries", None, "The Divine Liturgy"),
    # The Fractions are English-only in the datastore, so they aren't a book here;
    # the liturgy's slot for them becomes a note (NOTE_FOR_PATH).
]
SEE = {folder.split("/")[-1]: slug for folder, slug, *_ in BOOKS}
NOTE_FOR_PATH = {"fractions": "The Fraction is prayed here."}
SEASONS = {"great-lent", "annual"}
# Where the datastore points at the day's readings (which have no Coptic there).
READINGS = {
    "vespers-psalm": "Psalm", "vespers-gospel": "Gospel", "matins-psalm": "Psalm", "matins-gospel": "Gospel",
    "matins-prophecies": "Prophecies", "pauline-epistle": "Pauline Epistle", "catholic-epistle": "Catholic Epistle",
    "acts-of-the-apostles": "reading from the Acts (the Praxis)", "liturgy-psalm": "Psalm", "liturgy-gospel": "Gospel",
    "synaxarium": "Synaxarium",
}
# Typos in the datastore's file names, which would otherwise become URLs.
SLUG_FIXES = {
    "comemoration": "commemoration",
    "litany-of-the-obilations": "litany-of-the-oblations",
    "litany-fo-the-assemblies": "litany-of-the-assemblies",
    "litany-of-the-seeds-and-the-hebs": "litany-of-the-seeds-and-the-herbs",
    "catholic-epistile": "catholic-epistle",
}
SPEAKERS = {"people", "priest", "deacon", "reader"}


def clean(s):
    """One verse's text: trimmed, inner blank lines dropped, spaces collapsed."""
    if not isinstance(s, str):
        return ""
    lines = [re.sub(r"[ \t]+", " ", line).strip() for line in s.strip().split("\n")]
    return "\n".join(line for line in lines if line)


def title_of(title):
    """A part's English title, tidied: a bare file slug ("khen-efran", "eshleel-2")
    becomes words, and "St.Mary" gets its space. Only a single-digit suffix is a
    duplicate's counter; "psalm-150" keeps its number."""
    if re.fullmatch(r"[a-z0-9-]+", title):
        title = re.sub(r"-\d$", "", title).replace("-", " ").capitalize()
    return re.sub(r"\bSt\.(?=\S)", "St. ", title)


def slug_of(path):
    name = re.sub(r"^\d+-", "", os.path.splitext(os.path.basename(path))[0])
    return SLUG_FIXES.get(name, name)


def season(obj, out):
    if obj.get("occasion") in SEASONS:
        out["season"] = obj["occasion"]
    return out


def part_of(path):
    doc = yaml.safe_load(open(path, encoding="utf-8")) or {}
    title = title_of(clean(((doc.get("title") or {}).get("english")) or ""))
    sections, has_verses = [], False
    for sec in doc.get("sections") or []:
        kind = sec.get("type")
        if kind == "verses":
            v = sec.get("verses") or {}
            coptic, english = v.get("coptic") or [], v.get("english") or []
            verses = []
            for i in range(max(len(coptic), len(english))):
                c = clean(coptic[i]) if i < len(coptic) else ""
                e = clean(english[i]) if i < len(english) else ""
                if c or e:
                    verses.append([c, e])
            if verses:
                has_verses = True
                out = {"verses": verses}
                if sec.get("speaker") in SPEAKERS:
                    out["speaker"] = sec["speaker"]
                if sec.get("inaudible") is True:
                    out["inaudible"] = True
                sections.append(season(sec, out))
        elif kind == "info":
            note = clean(((sec.get("text") or {}).get("english")) or "")
            if note:
                sections.append(season(sec, {"note": note}))
        elif kind == "reading":
            label = READINGS.get(sec.get("readingType"), "reading")
            sections.append(season(sec, {"note": f"The day's {label} is read here."}))
        elif kind == "compound-prayer":
            name = str(sec.get("path", "")).strip("/").split("/")[-1]
            if name in SEE:
                sections.append(season(sec, {"see": SEE[name]}))
            elif name in NOTE_FOR_PATH:
                sections.append(season(sec, {"note": NOTE_FOR_PATH[name]}))
    return title, sections, has_verses, doc.get("occasion")


def main(src):
    commit = subprocess.run(["git", "-C", src, "rev-parse", "HEAD"], capture_output=True, text=True, check=True).stdout.strip()
    books = []
    for folder, slug, title, subtitle, group in BOOKS:
        parts, seen = [], set()
        for path in sorted(glob.glob(os.path.join(src, "data", folder, "*.yml"))):
            if os.path.basename(path) == "index.yml":
                continue
            ptitle, sections, has_verses, occasion = part_of(path)
            # A part with only a signpost (the liturgy's Doxologies or Fraction slot,
            # the Synaxarium) stays, so reading straight through shows where it falls.
            if not sections:
                continue
            pslug, n = slug_of(path), 2
            while pslug in seen:
                pslug = f"{slug_of(path)}-{n}"
                n += 1
            seen.add(pslug)
            part = {"slug": pslug, "title": ptitle or title_of(slug_of(path)), "sections": sections}
            if occasion in SEASONS:
                part["season"] = occasion
            parts.append(part)
        # A title said more than once in a book ("Our Father") says where, so pages,
        # tabs and Previous/Next never read "Our Father → Our Father".
        seen_titles = set()
        for i, part in enumerate(parts):
            if part["title"] in seen_titles and i > 0:
                part["title"] = f"{part['title']}, after {parts[i - 1]['title']}"
            seen_titles.add(part["title"].split(", after ")[0])
        if not any(v[0] for p in parts for s in p["sections"] for v in s.get("verses", [])):
            sys.exit(f"{folder}: no Coptic at all; has the datastore changed shape?")
        book = {"slug": slug, "title": title, "parts": parts}
        if subtitle:
            book["subtitle"] = subtitle
        if group:
            book["group"] = group
        books.append(book)

    data = {
        "source": {
            "name": "Coptish Datastore",
            "url": "https://github.com/markrofail/coptish-datastore",
            "commit": commit,
            "license": "MPL-2.0",
        },
        "books": books,
    }
    os.makedirs(OUT_DIR, exist_ok=True)
    out = os.path.join(OUT_DIR, "library.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        f.write("\n")

    n_parts = sum(len(b["parts"]) for b in books)
    n_verses = sum(len(s.get("verses", [])) for b in books for p in b["parts"] for s in p["sections"])
    print(f"{len(books)} books, {n_parts} parts, {n_verses} verses, {os.path.getsize(out):,} bytes -> {os.path.relpath(out)}")
    for b in books:
        print(f"  {b['slug']}: {len(b['parts'])} parts")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
