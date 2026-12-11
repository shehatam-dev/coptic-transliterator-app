# How the app reads Coptic, and why

The engine (v3.0.0, December 2026) writes Coptic in plain English letters, the way the Coptic Orthodox Church says it in
its services: the **Greco-Bohairic** pronunciation. Change a rule in both engines (CLAUDE.md, *the engine parity
contract*), and change this page, the Guide (`src/lib/alphabet.ts`) and the AI button's instruction (`src/lib/ai.ts`) with it.

## Where the rules come from

1. **MK**: Fr. Kyrillos Makar, *The Coptic Language*, the Coptic Orthodox Diocese of the Southern United States' lecture
   notes ([PDF](https://cdn.suscopts.org/files/deacons/coptic/FT-Coptic%20Language-Lectures.pdf)): "the traditional
   pronunciation that is used by the Church". The fullest statement found, letter by letter with examples.
2. **HO**: the diocese's Sunday-school Coptic curriculum (2010, 2017 and 2021 versions), by other authors. Nayrouz
   Studio's printed *My Coptic Alphabet* cards follow it, so the app and the cards now agree.
3. **The readings**: the Coptish Datastore (the Library's own source, commit `ac09005`) gives 796 verses in Coptic beside a
   church reader's English letters (`coptic_english`), and 680 beside Arabic letters. Aligned letter by letter, they are
   the count in the table below. They come from several hands with their own habits (an Arabic speaker's b for p,
   *sh* for ϭ), so they settle which sound a letter has, not how to spell it.
4. Wikipedia's *Coptic script* table has a Greco-Bohairic column, but cites MK, so it is not a separate witness.
5. **tasbeha.org**'s hymn library prints each word of about 190 hymns in Coptic beside its English letters. 319 different
   words from 40 of them (the Lord's Prayer, the Trisagion, Thok te tigom, the Hoos, the Resurrection hymns) were
   collected as a second, separate test.

Measured on those 796 verses, spelling habits folded away, the engine's letter error fell from 10.7% (v2.1.0) to 6.6%;
what remains is the transcribers' habits (o for ou, e for i), no sound the engine gets wrong as a rule.
On the tasbeha.org words it fell from 6.1% to 1.5%, and no word reads worse than before. What differs there is ϭ
(tasbeha writes *sh*, the diocese's lessons *ch*), ⲟⲩ before a vowel (tasbeha *o*), ⲛⲟⲩϯ (*noti*), and ⲇ in Greek
words (tasbeha *th*: *Thoksa*), the last one of the open calls below.

## The rules

| Letter | Written | When | Source |
| --- | --- | --- | --- |
| ⲏ | i | always "ee": ⲧⲏⲣⲟⲩ tirou, ⲉ̀ⲗⲉⲏ̀ⲥⲟⲛ eleison. One "i" with a ⲓ beside it (ⲉ̀ϩ̀ⲣⲏⲓ eehri, Ⲓⲏⲥⲟⲩⲥ isous), but *ie* in names in -ⲓⲏⲗ (Ⲅⲁⲃⲣⲓⲏⲗ) | MK "EE as in meet", HO; readings about 1,080 *i/ee* to 210 *e*, the *e* mostly Alleluia, Amen and Ⲓⲏⲥⲟⲩⲥ |
| ⲩ | y / v / ou | alone "ee", written y as English writes it in Greek words (kyrie, martyros, hymnos); v after ⲁ ⲉ; ⲟⲩ ou | MK; readings |
| ϫ | j / g | j before ⲉ ⲓ ⲏ; g as in "go" everywhere else: ϫⲟⲙ gom, ⲉ̀ϫⲱⲛ egon | MK, HO; readings 290 of 303 and 211 of 238 |
| ⲭ | k / sh / kh | k in Coptic words (ⲭⲏⲙⲓ, ⲭⲁ, ⲭⲱ); in Greek ones sh before ⲉ ⲏ ⲓ ⲩ, kh elsewhere | MK |
| ⲃ | v / b | v before a vowel; b elsewhere; v all the same in ⲁⲃⲃⲁ, ⲧⲱⲃϩ, ⲉⲃϣⲓ, ⲧⲉⲃⲧ | MK, which lists those four; readings *tovh* 82 to 1 |
| ⲅ | n / g / gh | n before ⲅ ⲕ ⲝ ⲭ; g before ⲉ ⲏ ⲓ ⲩ; gh elsewhere | MK, HO 2021 |
| ⲑ | th / t | t after ⲥ or ϣ | MK, HO 2017; readings 23 of 28 after ⲥ |
| ⲧ, ⲡ | t, p | always: ⲛ̀ⲧⲉ ente, ϭⲣⲟⲙⲡⲓ chrompi, ⲡⲁⲛⲧⲟⲕⲣⲁⲧⲱⲣ pantokrator | MK, HO; readings 463 of 471 *t* after ⲛ |
| ⲫ | f | always | MK; readings 10 to 1 over *ph* |
| ⲇ | d | said "th" as in "then", d in names. Written d in both: *th* would be read as in "think", and English books print *doxa* | MK, HO |
| ⲓ | i / y | y at a word's start before a vowel (ⲓⲱⲧ yot) and after another ⲓ | MK; readings *yoannis*, *yakob* |
| jinkim | e- | over a consonant, an e before it; over a vowel, a syllable of its own, so that vowel pairs with nothing before it (Ⲙⲱⲩ̀ⲥⲏⲥ moysis) | MK, HO |

Alleluia keeps the form most service books print (the Coptish readings 78 times in 80, St-Takla). Amen follows the ⲏ rule
and reads *amin*: tasbeha.org prints *ameen* every time, Holy Cross Austin *Amin*, and the Coptish readings are split
(6 *amen*, 4 *ameen*).

**ⲭ needs a list**, because no rule of spelling tells a Coptic word from a Greek one: `NATIVE_CHI` holds the Coptic stems
that occur in the Library (its comment says what each means). ⲭⲏ at the end of a word is the Coptic "to be" unless it is
-ⲣⲭⲏ, -ⲟⲭⲏ or -ⲩⲭⲏ. ⲉⲩⲭⲏ and ⲯⲩⲭⲏ are Greek, so *evshi* and *psyshi*; MK gives them both ways (*evkee*, "sometimes evshee").

## What v2.1.0 did, and why it was wrong

It read ⲏ as e ("to match LLM examples", its comment said), lone ⲩ as u, every ϫ as j and every ⲭ as Greek; it turned ⲛⲧ to
*nd* and ⲙⲡ to *mb*, so the commonest word in the prayers, ⲛ̀ⲧⲉ, came out *ende*; and it read ⲃ before ⲟⲩ as b, because ⲟⲩ had
already become Latin letters by then. Kyrie eleison read *kurie eleeson* and Holy Week's Ⲑⲱⲕ ⲧⲉ ϯϫⲟⲙ *thok te tijom*.

## Considered and left out

- **ⲥ as z before ⲙ** in Greek words (MK, one source, no example): the readings all have *kosmos*, *pirasmos*.
- **ⲟⲩ before a vowel as w** (MK "owwa"; the readings have both *owoh* and *ouoh*): *ou* already says it, and *w* would
  misread the article (ⲟⲩⲁⲅⲅⲉⲗⲟⲥ, "an angel").
- **ⲑ as t after ⲧ, ⲙ or ⲩ** (HO 2010 and 2021 only; MK and HO 2017 list ⲥ ⲭ ϣ instead): the readings have *emtho*.
- **ⲩ after ⲁ ⲉ as f** before k, p, t (Modern Greek): no church source says it.
- **Old Bohairic** (the revival some parishes teach) reads many letters differently. Never mix the two.
- **The scholars' romanization** (ALA-LC: ⲏ ē, ϫ č, ϭ ky) is for catalogues; nobody in church reads it.

The engine marks a jinkim over a vowel with the private-use character U+E000 while it works, and removes every U+E000
before it answers, so one typed in the input (some legacy Coptic fonts use that range) is dropped too.

## Not settled

A Coptic teacher has not checked this yet. The four calls to put to one: ⲭ̀ⲟⲩⲁⲃ ("You are holy") as *ekouab*, MK's rule,
where the readings have *khouab*; -ⲩⲭⲏ as *shi*; ⲇ written d; and ⲭ after ⲥ before ⲩ, as in the Trisagion's Ⲓⲥⲭⲩⲣⲟⲥ (*isshyros* by the rule; no church reading of it was found).
