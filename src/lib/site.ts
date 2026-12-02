import { listReviewed } from '@/lib/names';

// The app's public address: Nayrouz Studio's own domain (Cloudflare DNS, CNAME to
// Firebase Hosting, DNS only — never proxied, or Firebase can't renew its
// certificate). The old coptic-transliterator-app.web.app keeps serving the same
// site, so links and share cards made before Dec 2026 still work; canonical links
// point here so search engines count both as one.
export const SITE_URL = 'https://coptic.nayrouzstudio.com';

export const APP_TITLE = 'Coptic Transliterator · Nayrouz Studio';
// Search snippets and link previews mention names only once the Names tab is in
// the published app.
export const APP_DESCRIPTION = listReviewed()
  ? 'Transliterate Coptic text to Latin script — follow along with Coptic Orthodox services — and see your name in Coptic letters. Works offline.'
  : 'Transliterate Coptic text to Latin script — follow along with Coptic Orthodox services. Works offline.';
