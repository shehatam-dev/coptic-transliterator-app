// Custom HTML shell for web (static export + dev). viewport-fit=cover makes
// iOS expose env(safe-area-inset-*) values, which the tab bar uses to clear
// the home indicator in home-screen (standalone) mode.
import { ScrollViewStyleReset } from 'expo-router/html';
import { type PropsWithChildren } from 'react';

import { ASSET_VERSION } from '@/lib/assets';
import { SITE_URL } from '@/lib/site';
import { colors } from '@/lib/theme';

// Nayrouz Studio's faces (public/fonts, OFL, subset WOFF2): El Messiri for
// titles, Noto Sans Coptic so Coptic reads the same on every device, Cinzel for
// a name's Latin capitals. swap: the system face shows until each arrives,
// never blank text. The share card draws with Cinzel and Cormorant, which it
// loads itself under the same URLs. Focus rings are the gold, not the browser's
// blue, and color-scheme keeps a computer's scrollbars dark (they were white).
const v = `?v=${ASSET_VERSION}`;
// Each face's address, once: FONT_FACES and the offline list both read them (the card's Cormorant too, so a card can
// be made offline).
const FONTS = {
  messiri: `/fonts/ElMessiri.woff2${v}`,
  cinzel: `/fonts/Cinzel.woff2${v}`,
  cormorant: `/fonts/Cormorant-Italic.woff2${v}`,
  coptic: `/fonts/NotoSansCoptic.woff2${v}`,
};
// Register the service worker, then hand it this first visit's files (the page,
// the bundle, the fonts), which loaded before it could see them, so one visit is
// enough to work offline in church. See public/sw.js.
const REGISTER_SW = `if ('serviceWorker' in navigator && location.hostname !== 'localhost') {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js');
    navigator.serviceWorker.ready.then(function (reg) {
      var urls = [location.origin + location.pathname].concat(${JSON.stringify(Object.values(FONTS))});
      performance.getEntriesByType('resource').forEach(function (e) {
        if (e.name.indexOf(location.origin + '/') === 0) urls.push(e.name);
      });
      if (reg.active) reg.active.postMessage({ type: 'cache', urls: urls });
    });
  });
}`;

const FONT_FACES = `
:root { color-scheme: dark; }
@font-face { font-family: "El Messiri"; src: url(${FONTS.messiri}) format("woff2"); font-weight: 500 700; font-display: swap; }
@font-face { font-family: "NS Cinzel"; src: url(${FONTS.cinzel}) format("woff2"); font-weight: 400 900; font-display: swap; }
@font-face { font-family: "NS Coptic"; src: url(${FONTS.coptic}) format("woff2"); font-display: swap; }
:focus-visible { outline: 2px solid ${colors.gold}; outline-offset: 2px; }
`;

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover"
        />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Coptic" />
        <meta name="theme-color" content={colors.bg} />
        <meta name="color-scheme" content="dark" />
        {/* The title, description, og:title/description/url and canonical are each
            page's own (PageMeta). These are the same on every page: the card a
            shared link shows (public/share/og.png, scripts/make-icons.py). */}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Nayrouz Studio" />
        <meta property="og:image" content={`${SITE_URL}/share/og.png${v}`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="Coptic Transliterator by Nayrouz Studio: the Coptic words Shere ne Maria with their reading in English letters beneath, next to a gold Coptic cross." />
        <meta name="twitter:card" content="summary_large_image" />
        {/* Served from public/ (copied into dist by expo export). The
            apple-touch-icon is what gives the iOS home-screen shortcut a real
            icon instead of a page screenshot. The ?v= here and in manifest.json
            is bumped whenever scripts/make-icons.py replaces the icons. */}
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2" />
        <link rel="preload" href={`/fonts/ElMessiri.woff2${v}`} as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href={`/fonts/NotoSansCoptic.woff2${v}`} as="font" type="font/woff2" crossOrigin="anonymous" />
        <style dangerouslySetInnerHTML={{ __html: FONT_FACES }} />
        <ScrollViewStyleReset />
        {/* Offline: register the service worker (public/sw.js). Skipped on
            localhost so the dev server's bundles never get cached. */}
        <script dangerouslySetInnerHTML={{ __html: REGISTER_SW }} />
      </head>
      <body style={{ backgroundColor: colors.bg }}>{children}</body>
    </html>
  );
}
