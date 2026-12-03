// dist/sitemap.xml, written after `expo export` from the pages it actually made, so it can't go stale:
// every prerendered .html under dist, at its clean address (firebase.json has cleanUrls), skipping the
// router's own files: a segment starting "(", "+", "_" or "[" (the (tabs) group's copies, +not-found,
// _sitemap, and the [book] templates). It fails, and with it the deploy, if a book or hymn of texts/coptish/library.json has no page.
// public/robots.txt points search engines here.
//
//     node scripts/sitemap.mjs            # after npx expo export --platform web
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = fileURLToPath(new URL('..', import.meta.url));
const DIST = join(APP, 'dist');
// src/lib/site.ts holds the address; read it from there so the two can't drift (robots.txt names it too).
const SITE_URL = readFileSync(join(APP, 'src/lib/site.ts'), 'utf8').match(/SITE_URL = '([^']+)'/)?.[1];
if (!SITE_URL) {
  console.error('sitemap: no SITE_URL in src/lib/site.ts');
  process.exit(1);
}

const files = readdirSync(DIST, { recursive: true })
  .map(String)
  .filter((f) => f.endsWith('.html'));
const paths = files
  .map((f) => relative(DIST, join(DIST, f)).split(sep))
  .filter((segs) => !segs.some((s) => /^[(+_[]/.test(s)))
  .map((segs) => {
    const last = segs.pop().replace(/\.html$/, '');
    if (last !== 'index') segs.push(last);
    return '/' + segs.join('/');
  })
  .sort();

const library = JSON.parse(readFileSync(join(APP, 'texts/coptish/library.json'), 'utf8'));
const expected = ['/', '/calendar', '/library', ...library.books.flatMap((b) => [`/library/${b.slug}`, ...b.parts.map((p) => `/library/${b.slug}/${p.slug}`)])];
const missing = expected.filter((p) => !paths.includes(p));
if (missing.length) {
  console.error(`sitemap: no page for ${missing.length} address(es), e.g. ${missing.slice(0, 5).join(', ')}`);
  process.exit(1);
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${SITE_URL}${p}</loc></url>`).join('\n')}
</urlset>
`;
writeFileSync(join(DIST, 'sitemap.xml'), xml);
console.log(`sitemap: ${paths.length} pages → dist/sitemap.xml`);
