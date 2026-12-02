// Custom HTML shell for web (static export + dev). viewport-fit=cover makes
// iOS expose env(safe-area-inset-*) values, which the tab bar uses to clear
// the home indicator in home-screen (standalone) mode.
import { ScrollViewStyleReset } from 'expo-router/html';
import { type PropsWithChildren } from 'react';

import { ASSET_VERSION } from '@/lib/assets';
import { colors } from '@/lib/theme';

// Nayrouz Studio's faces (public/fonts, OFL, subset WOFF2): Cinzel for titles,
// Cormorant italic for the byline, Noto Sans Coptic so Coptic reads the same on
// every device. swap: the system face shows until each arrives, never blank
// text. The share card loads the same files under the same URLs. Focus rings
// are the gold, not the browser's blue.
const v = `?v=${ASSET_VERSION}`;
// The three faces, declared once: FONT_FACES and the offline list both read them.
const FONTS = {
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
@font-face { font-family: "NS Cinzel"; src: url(${FONTS.cinzel}) format("woff2"); font-weight: 400 900; font-display: swap; }
@font-face { font-family: "NS Cormorant"; src: url(${FONTS.cormorant}) format("woff2"); font-weight: 300 700; font-style: italic; font-display: swap; }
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
        {/* The page description is set in _layout.tsx (Head), so a Library page's own replaces it. */}
        {/* Served from public/ (copied into dist by expo export). The
            apple-touch-icon is what gives the iOS home-screen shortcut a real
            icon instead of a page screenshot. The ?v= here and in manifest.json
            is bumped whenever scripts/make-icons.py replaces the icons. */}
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2" />
        <link rel="preload" href={`/fonts/Cinzel.woff2${v}`} as="font" type="font/woff2" crossOrigin="anonymous" />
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
