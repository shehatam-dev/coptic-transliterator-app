// dist/sitemap.xml, written after `expo export` from the pages it actually made, so it can't go stale:
// every prerendered .html under dist, at its clean address (firebase.json has cleanUrls), skipping the
// router's own files: a segment starting "(", "+", "_" or "[" (the (tabs) group's copies, +not-found,
// _sitemap, and the [book] templates), and every .html that came from public/ as it is rather than from
// the router (google8dad249e5de990fa.html, Search Console's ownership file: listed, Google crawled it as a
// page and flagged it a soft 404; it stays served, only out of the sitemap). It fails, and with it the deploy,
// if a book or hymn of texts/coptish/library.json has no page.
// public/robots.txt points search engines here.
//
// It also writes the router's not-found page (+not-found.html) to dist/404.html, which Firebase Hosting
// serves, with a 404 status, for any address that has no file (firebase.json has no catch-all rewrite).
//
//     node scripts/sitemap.mjs            # after npx expo export --platform web
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = fileURLToPath(new URL('..', import.meta.url));
const DIST = join(APP, 'dist');
const PUBLIC = join(APP, 'public');
// src/lib/site.ts holds the address; read it from there so the two can't drift (robots.txt names it too).
const SITE_URL = readFileSync(join(APP, 'src/lib/site.ts'), 'utf8').match(/SITE_URL = '([^']+)'/)?.[1];
if (!SITE_URL) {
  console.error('sitemap: no SITE_URL in src/lib/site.ts');
  process.exit(1);
}

const files = readdirSync(DIST, { recursive: true })
  .map(String)
  .filter((f) => f.endsWith('.html'))
  .filter((f) => f !== '404.html' && !existsSync(join(PUBLIC, f)));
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

const NOT_FOUND = join(DIST, '+not-found.html');
if (!existsSync(NOT_FOUND)) {
  console.error('sitemap: the export made no +not-found.html, so there is no 404 page');
  process.exit(1);
}
// Served for every unknown address, but the client router would match some of them to a route
// (/library/<anything> is the [book] page) and its render wouldn't match this markup (React #418). The page
// is only words and plain links, so it goes out without the app's bundle and is never hydrated.
const BUNDLE = /<script src="\/_expo\/static\/js\/[^"]+"[^>]*><\/script>/g;
const notFound = readFileSync(NOT_FOUND, 'utf8');
const bundles = notFound.match(BUNDLE)?.length ?? 0;
if (!bundles) {
  console.error('404: found no app bundle <script> in +not-found.html; the export changed, check the pattern');
  process.exit(1);
}
const page404 = notFound.replace(BUNDLE, '').replace('globalThis.__EXPO_ROUTER_HYDRATE__=true;', '');
if (/<script[^>]+src=/.test(page404)) {
  console.error('404: a <script src> is left in the 404 page, so it would hydrate; the export changed, check the pattern');
  process.exit(1);
}
writeFileSync(join(DIST, '404.html'), page404);
console.log(`404: dist/+not-found.html → dist/404.html, without its ${bundles} bundle script(s)`);
