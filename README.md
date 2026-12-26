# 🔤 Coptic Transliterator

> An offline-first web & mobile app that transliterates Coptic text to Latin script (Greco-Bohairic conventions), so English speakers can follow along with Coptic Orthodox services. The successor to the [Streamlit tool](https://github.com/shehatam-dev/coptic-transliterator-llm), rebuilt as an Expo PWA.

**👉 Use it at <https://coptic.nayrouzstudio.com>** — free, no sign-up, installable on your phone.

## ✨ Features

- **⚡ Instant, offline transliteration** — the rule engine runs entirely on your device; nothing is sent anywhere and it works with no connection (pew-proof).
- **📖 Interlinear view** — each Latin word rendered directly under its Coptic word.
- **⌨️ On-screen Coptic keyboard** — type Coptic with no special keyboard installed, including the jinkim.
- **📚 Text Library** — the Sunday Midnight Praises (Tasbeha), the Doxologies, Matins Raising of Incense and the Divine Liturgy (St. Basil's), verse by verse in Coptic with the reading under every word and the English translation, each hymn on its own page. The texts come from the [Coptish Datastore](https://github.com/markrofail/coptish-datastore) (MPL-2.0; see [`texts/coptish/`](texts/coptish/)); short everyday responses are community-maintained in [`texts/library.json`](texts/library.json) (PRs welcome — it's a flat JSON array).
- **🗣️ Pronunciation guide** — letter-by-letter Greco-Bohairic reference with context-sensitive variants, and the abbreviations the books write under a line.
- **✍️ Names** — any name written in Coptic letters: saints' and Bible names as the church's own books spell them (the Midnight Psalmody's Commemoration of the Saints and the Coptic New Testament, each with its source; see [texts/names-review.md](texts/names-review.md)); a few saints' names no church text spells follow their Greek spelling and say so; every other name is spelled by sound. On the web, a share card for Stories.
- **🏠 Installable PWA** — add to home screen for an app-like experience.

- **✨ Optional AI enhancement** — one tap sends the text to Gemini (via Firebase AI Logic) for a second opinion, shown alongside the rule-based result. Entirely opt-in; the app never calls it on its own, and it always falls back silently if the AI is unavailable.

## The engine

[`src/lib/translit.ts`](src/lib/translit.ts) is a line-for-line TypeScript port of the canonical Python engine `coptictranslit` v3.0.0, kept here at [`scripts/reference/coptictranslit.py`](scripts/reference/coptictranslit.py) (v2.0.0 is on [PyPI](https://pypi.org/project/coptictranslit/)). Since v3.0.0 it reads Coptic as the Coptic Orthodox Church does, rule by rule in [`docs/pronunciation.md`](docs/pronunciation.md), and it reads the abbreviations of the liturgical books in full: the overlined holy names (Ⲡⲭ̅ⲥ̅ → pikhristos, ⲡⲉⲛⲟ̅ⲥ̅ → penchois, ⲉ̅ⲑ̅ⲩ̅ → ethouab), Ⲫϯ (efnouti), and overlined numerals (ⲣ̅ⲛ̅ → 150). The two are pinned **byte-identical** by a golden parity suite: [`scripts/gen-golden.py`](scripts/gen-golden.py) runs the Python engine over the text library + edge cases and the vitest suite replays the results against the TS port. Rule changes must land in both engines together.

## Development

```bash
npm install
npm start          # Expo dev server (npm run web|ios|android)
npm run lint
npm test           # engine + helpers + golden parity
```

Requires Node 24 (`.nvmrc`; direnv sets it up automatically in this workspace).

## Citation

The original tool (v1 and v2) is described in the paper below. Since v3.0.0 the rules follow the Greco-Bohairic
pronunciation as the Southern US Diocese teaches it; the sources are in [docs/pronunciation.md](docs/pronunciation.md).

To cite the original tool:

> [Coptic Transliteration Tool](https://github.com/shehatam-dev/coptic-transliterator/blob/master/Coptic%20Transliteration%20Tool.pdf), May 2020, Michael Shehata, Montclair State University of New Jersey, U.S.

## License

MIT — see the sibling repos — except:

- `public/fonts/` — El Messiri, Cinzel, Cormorant Garamond and Noto Sans Coptic, subset to WOFF2, under the SIL Open Font License 1.1 (each licence beside its font).
- `public/share/cross.svg` — the cross artwork of Nayrouz Studio, all rights reserved.
- `texts/coptish/` — liturgical texts extracted from the [Coptish Datastore](https://github.com/markrofail/coptish-datastore), under the Mozilla Public License 2.0 (licence and source commit beside them). The rest of the app is unaffected (MPL-2.0 is file-level).
