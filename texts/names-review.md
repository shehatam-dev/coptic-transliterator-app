# Name list review: 27 November 2026

Every spelling in [names.json](names.json) was checked against the church's own texts before the Names tab shipped, except five saints' names no church text spells, which follow their Greek spelling and are marked `basis: "greek"` (the app says "From the Greek" for them, never "Church spelling"). This file records what was checked, the calls that were made, and why, so the next review starts from here.

## Sources

1. **The Midnight Psalmody's Commemoration of the Saints** (Ⲧⲱⲃϩ ⲙ̀Ⲡ̀ϭⲟⲓⲥ ⲉ̀ϩ̀ⲣⲏⲓ ⲉ̀ϫⲱⲛ), as transcribed in Unicode by the [Coptish Datastore](https://github.com/markrofail/coptish-datastore) (`data/psalmody/09-comemoration.yml`), and the rest of that datastore's Psalmody and liturgy texts. This is the strongest source: the spelling the church sings.
2. **Horner's Bohairic New Testament** (public domain; ebible.org `copbhc`). Each Bible name was located in it and cites a verse.
3. **Wiktionary's Coptic entries** (with Trismegistos references), where they agree.

A spelling counts as a church spelling when at least one of these gives it. Where they disagree, the Psalmody wins, because that is the form people hear in church; where the church's own texts disagree with each other, the call is recorded below.

## Calls

| Name | Spelling | Why |
| --- | --- | --- |
| Isaiah | Ⲏⲥⲁⲏⲁⲥ | Commemoration; Horner has both (Ⲏⲥⲁⲏⲁⲥ in 9 verses, Ⲏⲥⲁⲓⲁⲥ in 13) |
| Jeremiah | Ⲓⲉⲣⲉⲙⲓⲁⲥ | The Psalmody's Seven-Times hymn and Horner (three times). The Commemoration's single Ⲓⲉⲣⲙⲓⲁⲥ reads as a contraction for the meter |
| Nicodemus | Ⲛⲓⲕⲟⲩⲇⲓⲙⲟⲥ | Commemoration; Horner has Ⲛⲓⲕⲟⲇⲏⲙⲟⲥ |
| Apollo | Ⲁⲡⲟⲗⲗⲟ | Commemoration (St. Apollo, companion of St. Abib) |
| Apollos | Ⲁⲡⲟⲗⲗⲱ | Horner, all 8 verses (1 Corinthians 3:5…). A separate entry, so "Apollos" never gets St. Apollo's spelling |
| Theodore | Ⲑⲉⲱⲇⲟⲣⲟⲥ | Commemoration (four times, and in a printed Psalmody). The Short Blessing spells Ⲑⲉⲟⲇⲱⲣⲟⲥ and the Litany of the Fathers Ⲑⲉⲟⲇⲟⲣⲟⲥ |
| Gregory | Ⲅⲣⲓⲅⲟⲣⲓⲟⲥ | Commemoration (and a printed Psalmody). The Liturgy of St. Basil spells Ⲅⲣⲏⲅⲟⲣⲓⲟⲥ |
| Abanoub | Ⲁⲡⲁⲛⲟⲩⲃ | Commemoration writes one word (ⲕⲩⲣⲓ Ⲁⲡⲁⲛⲟⲩⲃ); Wikipedia's Ⲁⲡⲁ Ⲁⲛⲟⲩⲃ was dropped |
| Anthony | Ⲁⲛⲧⲱⲛⲓⲟⲥ | Commemoration (ⲁⲃⲃⲁ Ⲁⲛⲧⲱⲛⲓⲟⲥ); the doxology's Ⲁⲛⲧⲱⲛⲓ is also correct |
| Macarius | Ⲙⲁⲕⲁⲣⲓ | Commemoration (ⲁⲃⲃⲁ Ⲙⲁⲕⲁⲣⲓ, St. Macarius the Great) |
| Moses | Ⲙⲱⲩⲥⲏⲥ | The prophet's spelling (Commemoration and Horner). The Commemoration spells St. Moses the Black Ⲙⲱⲥⲏ; one entry serves both, under the prophet's form |
| Abraam | Ⲁⲃⲣⲁⲁⲙ | Abraham's spelling (Horner, Matthew 1:2), which the Commemoration also gives two saints Abraam (the ascetic and the hegumen; neither is Bishop Abraam of Faiyum, who shares the name). So Abraam is a variant of Abraham |
| Demiana | Ⲇⲩⲙⲓⲁⲛⲏ | Commemoration; Wikipedia's Ⲧⲩⲙⲓⲁⲛⲏ is the outlier |
| Karas | Ⲕⲁⲣⲟⲥ | Commemoration (ⲁⲃⲃⲁ Ⲕⲁⲣⲟⲥ); Wikipedia's Ⲁⲡⲁ Ⲕⲩⲣⲟⲥ was dropped |
| Barsoum | Ⲡⲁⲣⲥⲱⲙⲁ | Commemoration (ⲁⲃⲃⲁ Ⲡⲁⲣⲥⲱⲙⲁ) |
| Barbara, Victor, Sophia | Ⲃⲁⲣⲃⲁⲣⲁ, Ⲃⲓⲕⲧⲱⲣ, Ⲥⲟⲫⲓⲁ | Commemoration |
| Philemon, Elisha, Priscilla | Ⲫⲩⲗⲓⲙⲱⲛ, Ⲉⲗⲓⲥⲉⲟⲥ, Ⲡⲣⲓⲥⲕⲩⲗⲗⲁ | As Horner spells them (Elisha also in the Commemoration) |
| Nicholas | Ⲛⲓⲕⲟⲗⲁⲟⲥ | Horner (Acts 6:5). The same Greek name, Νικόλαος, as St. Nicholas of Myra |

**From the Greek** (`basis: "greek"`; the app badges them "From the Greek"): Marina Ⲙⲁⲣⲓⲛⲁ (only Wikipedia gives it), Youstina Ⲓⲟⲩⲥⲧⲓⲛⲁ (as Ⲓⲟⲩⲥⲧⲟⲥ), Christina Ⲭⲣⲓⲥⲧⲓⲛⲁ (as Ⲭⲣⲓⲥⲧⲟⲥ), Theodora Ⲑⲉⲟⲇⲱⲣⲁ (from Θεοδώρα), Chloe Ⲭⲗⲟⲏ (Horner has only ⲛⲁⲭⲗⲟⲏⲥ). These are the least certain spellings on the list; a church reader's correction wins.

**Irene** is left blank: the saint's name could be Ⲓⲣⲏⲛⲏ (the liturgy's Greek "peace") or Ϩⲓⲣⲏⲛⲏ (the Bohairic noun), and no church text settles it.

**Added from the Commemoration**: Basil Ⲃⲁⲥⲓⲗⲓⲟⲥ, Gregory Ⲅⲣⲓⲅⲟⲣⲓⲟⲥ, Severus (Sawiris) Ⲥⲉⲩⲏⲣⲟⲥ, Dioscorus Ⲇⲓⲟⲥⲕⲟⲣⲟⲥ, Arsenius (Arsany) Ⲁⲣⲥⲉⲛⲓⲟⲥ, Joachim Ⲓⲱⲁⲕⲓⲙ, Job (Ayoub) Ⲓⲱⲃ, Wissa Ⲃⲏⲥⲁ, Juliana Ⲓⲟⲩⲗⲓⲁⲛⲏ, Helena Ⲏⲗⲁⲛⲏ, Simeon Ⲥⲩⲙⲉⲱⲛ.

**Left blank** (spelled by sound, and the app says so): Irene, Catherine, Verena, Dolagi and Rewis. No church text found spells them. St. Rewis's own Coptic name in the Commemoration is Ⲧⲉϫⲓ (Teji), a different name from "Rewis", so it was not used for it.

## Not used

Large language models. Both local Gemma 4 models were asked for these spellings on 27 November 2026 and got every one wrong (Mina as ⲙⲓⲛⲟⲩ, Shenouda and Mariam in Syriac script, and byte garbage from the larger model). Spellings come from the sources above, and the five Greek-derived ones from their Greek.

A fresh-eyes reviewer re-checked every Horner citation against its verse and the Psalmody calls against a separately printed Psalmody (St. Bishoy, Rites Psalmody Annual Sundays) before this shipped.

## Next review

Print `scripts/names-review.py`'s sheet for a church reader. Their corrections override anything here; record them in a new section of this file.
