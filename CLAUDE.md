# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

The Expo (React Native + web) successor to the Streamlit app in the sibling repo `coptic-transliterator-llm`: a **public, offline-first PWA** that transliterates Coptic text to Latin script (Greco-Bohairic conventions) so English speakers can follow along in Coptic Orthodox services. Phase 1 is fully client-side — **no backend, no auth, no database**. Phase 2 will add optional Gemini AI enhancement via Firebase AI Logic + App Check (free tier); Phase 3 may add Firestore for community features. It wears **Nayrouz Studio's look** (Dec 2026; see *The look* below): it is a Nayrouz Studio app, credited as "by Nayrouz Studio", the owner's Coptic brand (the Etsy shop, the live captions).

Four tabs: **Transliterate** (live rule-based engine, on-screen Coptic keyboard, interlinear view), **Names** (a name written in Coptic letters, with a share card), **Library** (liturgical texts from `texts/library.json`, community-maintained), **Guide** (letter-by-letter pronunciation).

## Commands

- `npm install`
- `npm start` — Expo dev server (`npm run ios|android|web`)
- `npm run lint` — `expo lint`
- `npm run typecheck` — `tsc --noEmit`
- `npm test` — vitest over `src/lib` (engine + helpers + golden parity)
- `python3 scripts/gen-golden.py` — regenerate `src/lib/__tests__/golden.json` from the vendored Python engine (`scripts/reference/coptictranslit.py`). No sibling checkout needed; if `../coptic-transliterator-llm` happens to be present, the script warns when the vendored copy has drifted from it.

`lint` + `typecheck` + `test` all run in CI on push/PR; run them before pushing. After a batch of code changes, run `/check` (the three checks + a review of the diff) before reporting the work done — use judgment: skip it for docs- or config-only edits.

## The engine parity contract (the rule that matters most)

[src/lib/translit.ts](src/lib/translit.ts) is a line-for-line port of the canonical Python engine, vendored verbatim at [scripts/reference/coptictranslit.py](scripts/reference/coptictranslit.py) (= `coptictranslit` v2.0.0, also published to PyPI from the sibling repo). **The two engines must stay rule-identical.** Any rule change happens in BOTH engines, then `gen-golden.py` regenerates the golden file and `npm test` must pass. Never "improve" a rule on one side only — the golden suite exists to catch exactly that. The combining-marks stripping differs mechanically (Python `unicodedata.combining`, TS a block-range regex) — the golden corpus guards their equivalence; extend `EDGE_CASES` in gen-golden.py when touching it.

## AI enhancement (Phase 2)

[src/lib/ai.ts](src/lib/ai.ts) — optional Gemini pass via **Firebase AI Logic** (`GoogleAIBackend` = Gemini Developer API), same system instruction / few-shot prompt / temperature / chunking / retry / ASCII validation as the Streamlit app. Rules that matter:

- **On-demand only.** It runs when the user presses "Enhance with AI" — never automatically — so free-tier quota is never spent unasked. The rule-based result is always computed and always displayed alongside.
- **Never fatal.** `aiTransliterate` returns `null` on any failure and the UI keeps the rule-based output. AI can only ever add a second opinion.
- **Model is the rolling alias `gemini-flash-lite-latest`.** The Streamlit app's pinned `gemini-2.5-flash-lite` returns 404 "no longer available to new users" on this (newer) project. Don't pin a dated model here without checking it resolves for this project first.
- **The Gemini API key lives server-side** in the project's AI Logic config (`generativeLanguageConfig`), never in this bundle. Rotate it via the Firebase console or the `firebasevertexai …/locations/global/config` PATCH endpoint.
- **Cost:** Gemini Developer API free tier on the Spark plan. There is no billing account, so quota exhaustion degrades to `null` (rule-based fallback) — it can never produce a charge.
- **App Check** (reCAPTCHA Enterprise, site key in `firebaseConfig.ts`) initializes **lazily inside `getModel()`**, not at startup — it fetches reCAPTCHA from google.com, and the offline-first rule-based path must never depend on the network. Enforcement is set to `ENFORCED` on `firebaseml.googleapis.com` (the only service ID the App Check REST API accepts — it rejects `firebasevertexai.googleapis.com`). ⚠️ **Unconfirmed**: production AI still works with it on, but that is also what a no-op would look like, so it is not proof that this ID governs AI Logic. Confirm in the console (App Check → APIs → Firebase AI Logic should read *Enforced*) and flip it there if not. Note that real enforcement breaks local dev AI until a debug token is registered.

## Names (the reverse direction)

[src/lib/names.ts](src/lib/names.ts) writes a name in Coptic letters: the church's spelling from [texts/names.json](texts/names.json) when the list has the name, else `soundSpell` letter by letter. Nayrouz Studio's printed name keepsakes (the owner's shop) use this same list through the Python twin below, which applies `checked` exactly as names.ts does; a print can only call a spelling the church's when its entry is checked and not `basis: "greek"`.

- **`checked` is the gate.** An entry counts only once its spelling has been checked against the church's texts (the review of 27 Nov 2026 is recorded in [texts/names-review.md](texts/names-review.md): the Psalmody's Commemoration of the Saints first, then Horner's Bohairic NT, then Wiktionary; a church reader's correction overrides all three). Until then `lookup` treats it as absent and the app spells that name by sound, never presenting an unchecked spelling as the church's (dev builds show them, badged "not yet checked"; `__DEV__` is false in the export). Tests pin it on a synthetic list (`indexOf`), since the shipped list is all checked. `basis: "greek"` marks a saint's name no church text spells, written from its Greek: the app badges it "From the Greek", never "Church spelling".
- **The list stays reviewed.** `listReviewed()` (every entry that has a spelling is checked) gates the tab and the meta description (the README line is static text), and a test pins it to true, so an entry added with `checked: false` fails CI instead of silently taking the live tab away. Add new spellings with a source, check them against the sources above, and record the call in names-review.md.
- **Every spelling carries its source.** Don't add a spelling from memory, and never from an LLM (both local Gemma 4 models got every Coptic name wrong when tried). `coptic: null` is a popular name no church text spells: the app spells it by sound.
- **The review sheet**: `python3 scripts/names-review.py` → `review/names-review.pdf` (gitignored) prints every spelling for a church reader to tick or correct. Apply their corrections, keep `checked: true`, and record them in names-review.md.
- **Sound rules** (`RULES`/`SINGLE`) pick the letter the engine reads back as that sound (one ⲅ for gg, since ⲅⲅ reads "ng"; the final h is silent only after a, since Sameh's is said). Where the read-back can't give the name: ⲃ before a vowel reads v (Bella), ⲅ before a back vowel reads gh (Logan), ⲧ after ⲛ reads d (Hunter), ⲡ after ⲙ reads b, u/w read ou (William), and the ee/i vowels. The rules table on the review sheet is kept by hand beside them, its examples pinned by the tests: change both together.
- **The Python twin** ([scripts/reference/coptic_names.py](scripts/reference/coptic_names.py)) is what the shop prints keepsakes with, so it must stay rule-identical with names.ts, the same contract as the transliteration engine: after changing a rule in both, or names.json, run `python3 scripts/gen-names-golden.py`, and `names-parity.test.ts` must pass (every spelling on the list, everyday names, a name per sound rule and fold, and odd characters). Both split words after NFKC, so full-width letters and the like read as plain letters. The twin's own `checked` gate has no test of its own (every spelled entry is checked); names.ts's has one on a made-up list.
- **Variants**: `looseKey` folds case, accents, and ph/f, ou/oo/u, ee/y/i. It does NOT fold doubled letters: that made Menna (a different name) land on St. Mina. So common single/double spellings (Kerolos, Mathew, Isaak) must be listed in `also`. A test fails if one spelling leads to two entries; the reader strikes variants that are really different names. `names.ts` loads on every route (the tabs layout imports it), so its Unicode-property regexes must keep parsing everywhere (check Hermes if a native build ever ships).
- **Share card** ([src/lib/shareCard.ts](src/lib/shareCard.ts)): web only, a 1080×1920 canvas with its own fonts in `public/fonts/` (WOFF2 subsets of OFL fonts, licences beside them) and the shop's cross in `public/share/cross.svg`, in the cross's own colours. Long names break across lines (`fitLines`); a name with any word spelled by sound says "spelled by sound" on the card. Its fonts are the app's own (declared and preloaded in `+html.tsx` under the same URLs); `prepareShareCard` makes sure of them and loads the cross as soon as a name is typed or picked, because Safari lets `navigator.share` run only shortly after the tap; where sharing files isn't offered (or the permission ran out) the PNG downloads, and the button says "Download my card". They're cached cache-first by the service worker under versioned URLs: **replacing one means bumping `ASSET_VERSION`**. The card links to `/names`, which `cleanUrls` in firebase.json serves as its own prerendered page.
- **`ORDER_URL`** is the one quiet link to the shop: its Coptic Name Keepsakes section on the shop's own address (`nayrouzstudio.etsy.com`, so Etsy's Share & Save counts it). `null` hides the link. On web it opens a new tab: `Linking.openURL` would replace the installed app with Etsy.

## The look (Nayrouz Studio)

The navy, ivory and gold of church-live-captions' big screen (`captions/static/screen.css`), chosen by the owner on 1 Dec 2026 to put the Coptic products under one brand. Tokens live in [src/lib/theme.ts](src/lib/theme.ts); dark only, like the screen.

- **Coptic in ivory, its Latin reading in gold**, as the captions put the spoken Arabic in ivory and its English in gold. Section labels are gold tracked capitals; titles and the wordmark are Cinzel; quiet italics (a text's meaning, the byline) are Cormorant; Coptic is Noto Sans Coptic. The three are the share card's WOFF2 files in `public/fonts`, declared once in `+html.tsx` under `ASSET_VERSION` ([src/lib/assets.ts](src/lib/assets.ts)), so the card and the screens share one cached copy. A native build has no such families and falls back to the system face (`fonts.*` is `undefined` off the web).
- **The cross** ([src/components/Cross.tsx](src/components/Cross.tsx)) is the shop's, drawn from the same geometry as `public/share/cross.svg`, decorative only.
- **The brand stays quiet.** "by Nayrouz Studio" under the wordmark and an unlinked NAYROUZ STUDIO credit at each screen's foot; the one link to the shop is still the Names tab's `ORDER_URL`. The app is a free tool for following the liturgy, and it must not read as a storefront.
- **Nothing animates in.** On the web a reanimated `entering` writes `visibility:hidden` into the prerendered HTML, and only the CSS animation's `animationstart`, after hydration, shows the content again. When it didn't come, the Transliterate cards stayed invisible on an iPhone's cold start of the installed PWA, and with iOS Reduce Motion on they never showed (tabs hide with `visibility`, so a round trip doesn't remount). Every route is prerendered (the share card links `/names`), so this holds for every screen: no `entering`/`layout` animations on content, and no blur. [no-entering.test.ts](src/lib/__tests__/no-entering.test.ts) fails if one comes back.
- The share card keeps its own slightly different navy and gold (the cross artwork's colours), as already printed.

## Key hygiene

Two Google API keys exist for this project; know which is which:

- **Browser key** — the `apiKey` in [src/lib/firebaseConfig.ts](src/lib/firebaseConfig.ts). Public by design, ships in the bundle, safe to commit. GitHub secret scanning flags its `AIza…` shape; that alert is the expected false positive and rotating it accomplishes nothing. It is hardened via an API allowlist + HTTP referrer restrictions (Hosting domains + localhost). If you ever add a domain, add it to the key's referrer list or the app breaks there.
- **Gemini key** (`gemini-ai-logic`) — restricted to `generativelanguage.googleapis.com`, stored **server-side** in the AI Logic config. It must never appear in this repo. If it ever leaks, rotate it via the API Keys API and re-PATCH `generativeLanguageConfig`.

## Architecture

- No auth gate, no store/provider — screens are pure functions of local state. Don't add Firebase for its own sake (see the phase plan above).
- [src/lib/textUtils.ts](src/lib/textUtils.ts) — `interlinearLines` (word-pairing for the interlinear view) and `containsCoptic`. The LLM chunk/clean helpers from the Python repo intentionally NOT ported yet (Phase 2).
- [texts/library.json](texts/library.json) — same schema as the Streamlit repo's; it's the community contribution surface, keep it a flat array.
- Shared components: only the behaviour pair `PressableScale`/`AnimatedNumber` is byte-identical with the sibling apps (run `~/dev_personal/bin/sync-lumen.sh --check` before editing, edit in one app, `--from <that-app>`, commit everywhere). This app left the Lumen glass in Dec 2026 and deleted `GlassCard`/`AppBackground`; the script fails if either grows back. The behaviour components must never read `theme.ts`, which is this app's own. `Icon.tsx`, `Screen.tsx` and `Cross.tsx` are app-specific.
- Render purity: `eslint-config-expo` enables React-Compiler hooks rules — no `Date.now()` in render (the `copied` timeout in index.tsx lives in an event handler, which is fine).
- PWA: [src/app/+html.tsx](src/app/+html.tsx) + [public/](public/) manifest/icons, same pattern as the siblings. Icons are the Coptic Ϯ glyph in the gold (`#e3b65c`) on the navy (`#151a2c`, lighter at the top), generated by PIL from NotoSansCoptic (regenerate at any size with the same recipe).
- **Offline**: [public/sw.js](public/sw.js) — network-first navigations, cache-first hashed assets, cached shell as offline fallback. Registration lives in `+html.tsx` and is **skipped on `localhost`** so dev bundles are never cached (test against `127.0.0.1` serving `dist/`, which passes the guard). Caching is runtime (first visit fills the cache within a few seconds); bump the `CACHE` name in sw.js if its logic ever changes incompatibly.

## CI & hosting

- [.github/workflows/ci.yml](.github/workflows/ci.yml) — `lint` + `typecheck` + `test` on every push to `main` and every PR. Identical across the four sibling Expo apps; keep it that way. Also `workflow_dispatch`, so a run can be re-fired for a commit whose push webhook was dropped — a GitHub Actions incident silently created no runs at all twice in Aug 2026, and nothing backfills them.
- **Live app:** <https://coptic-transliterator-app.web.app> — Firebase Hosting, dedicated project `coptic-transliterator-app` on the **Spark (no-cost) plan**; keep it on Spark, there is nothing here that needs billing.
- [.github/workflows/deploy.yml](.github/workflows/deploy.yml) — on every push to `main`, exports the web build (`npx expo export --platform web` → `dist/`) and deploys using the `FIREBASE_SERVICE_ACCOUNT` secret (service account `github-action-deploy@coptic-transliterator-app.iam.gserviceaccount.com`, scoped to hosting-admin on this project only). **Push = production deploy** — confirm with the user before pushing.
- `dist/` is generated; never hand-edit or commit it.
