// texts/church-year.json: the Calendar tab's feasts and fasts, copied from Nayrouz Studio's site, where the table
// is written and checked (nayrouz-studio-site: scripts/church_year.py → coptic-calendar/church-year.json, served
// at https://nayrouzstudio.com/coptic-calendar/church-year.json). Never edit the copy here: change the table
// there, run its script, then this. src/lib/__tests__/churchYear.test.ts re-checks every Coptic date on its own.
//
//     node scripts/sync-church-year.mjs           # copy the site's file over texts/church-year.json
//     node scripts/sync-church-year.mjs --check   # fail if the copy differs from the site's
//
// It reads the sibling checkout's working tree (../nayrouz-studio-site), or the live file when that isn't there:
// so with the sibling present, --check says whether the copy matches what the site will deploy next, not what
// it serves now. Push the site first, then the app.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = fileURLToPath(new URL('..', import.meta.url));
const COPY = join(APP, 'texts', 'church-year.json');
const SIBLING = join(APP, '..', 'nayrouz-studio-site', 'coptic-calendar', 'church-year.json');
const LIVE = 'https://nayrouzstudio.com/coptic-calendar/church-year.json';

let source = SIBLING;
let text;
if (existsSync(SIBLING)) {
  text = readFileSync(SIBLING, 'utf8');
} else {
  source = LIVE;
  try {
    const res = await fetch(LIVE);
    if (!res.ok) throw new Error(`answered ${res.status}`);
    text = await res.text();
  } catch (err) {
    console.error(`church year: couldn't read ${LIVE} (${err.message}); nothing changed`);
    process.exit(1);
  }
}
let data;
try {
  data = JSON.parse(text);
} catch {
  console.error(`church year: ${source} is not JSON; nothing changed`);
  process.exit(1);
}
if (data.version !== 1) {
  console.error(`church year: ${source} is version ${data.version}; src/lib/churchYear.ts reads version 1`);
  process.exit(1);
}

if (process.argv.includes('--check')) {
  const have = existsSync(COPY) ? readFileSync(COPY, 'utf8') : '';
  if (have !== text) {
    console.error(`church year: texts/church-year.json differs from ${source} (run node scripts/sync-church-year.mjs)`);
    process.exit(1);
  }
  console.log(`church year: texts/church-year.json matches ${source}`);
} else {
  writeFileSync(COPY, text);
  console.log(`church year: ${data.days.length} days, ${data.seasons.length} seasons from ${source}`);
}
