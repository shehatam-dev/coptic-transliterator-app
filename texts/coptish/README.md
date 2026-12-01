# Liturgical texts from the Coptish Datastore

`library.json` is built from the [Coptish Datastore](https://github.com/markrofail/coptish-datastore)
(commit recorded in the file's `source.commit`, taken 2026-12-01) by
[`scripts/import-coptish.py`](../../scripts/import-coptish.py): the Sunday Midnight Praises
(Tasbeha), the Doxologies, Matins Raising of Incense and the Divine Liturgy of St. Basil, in
Coptic and English, verse by verse, with who says each part, its season (Great Lent or the
rest of the year) and the rubrics. Arabic and the datastore's own Latin spelling are left out
(the app writes each reading with its own engine); where the datastore points at the day's
readings or the Fractions (English-only there), the page says so in a note.

**Licence.** The datastore is published under the Mozilla Public License 2.0, and this
file is a modified form of it, so it is MPL-2.0 too ([LICENSE](LICENSE)); the rest of
this repository is not affected. This Source Code Form is subject to the terms of the
Mozilla Public License, v. 2.0. If a copy of the MPL was not distributed with this file,
You can obtain one at https://mozilla.org/MPL/2.0/.

**Corrections** to a text or a translation belong upstream, in the datastore. Then rerun:

```sh
git clone https://github.com/markrofail/coptish-datastore /tmp/coptish
python3 scripts/import-coptish.py /tmp/coptish
```

Never hand-edit `library.json`: the next import would undo it. Short everyday responses
that aren't in the datastore go in [`../library.json`](../library.json) instead.
