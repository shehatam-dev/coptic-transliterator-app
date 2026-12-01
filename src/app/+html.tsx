// Custom HTML shell for web (static export + dev). viewport-fit=cover makes
// iOS expose env(safe-area-inset-*) values, which the tab bar uses to clear
// the home indicator in home-screen (standalone) mode.
import { ScrollViewStyleReset } from 'expo-router/html';
import { type PropsWithChildren } from 'react';

import { ASSET_VERSION } from '@/lib/assets';
import { listReviewed } from '@/lib/names';
import { colors } from '@/lib/theme';

// Search snippets and link previews mention names only once the Names tab is in the published app.
const DESCRIPTION = listReviewed()
  ? 'Transliterate Coptic text to Latin script — follow along with Coptic Orthodox services — and see your name in Coptic letters. Works offline.'
  : 'Transliterate Coptic text to Latin script — follow along with Coptic Orthodox services. Works offline.';

// Nayrouz Studio's faces (public/fonts, OFL, subset WOFF2): Cinzel for titles,
// Cormorant italic for the byline, Noto Sans Coptic so Coptic reads the same on
// every device. swap: the system face shows until each arrives, never blank
// text. The share card loads the same files under the same URLs. Focus rings
// are the gold, not the browser's blue.
const v = `?v=${ASSET_VERSION}`;
const FONT_FACES = `
@font-face { font-family: "NS Cinzel"; src: url(/fonts/Cinzel.woff2${v}) format("woff2"); font-weight: 400 900; font-display: swap; }
@font-face { font-family: "NS Cormorant"; src: url(/fonts/Cormorant-Italic.woff2${v}) format("woff2"); font-weight: 300 700; font-style: italic; font-display: swap; }
@font-face { font-family: "NS Coptic"; src: url(/fonts/NotoSansCoptic.woff2${v}) format("woff2"); font-display: swap; }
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
        <meta
          name="description"
          content={DESCRIPTION}
        />
        {/* Served from public/ (copied into dist by expo export). The
            apple-touch-icon is what gives the iOS home-screen shortcut a real
            icon instead of a page screenshot. */}
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="preload" href={`/fonts/Cinzel.woff2${v}`} as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href={`/fonts/NotoSansCoptic.woff2${v}`} as="font" type="font/woff2" crossOrigin="anonymous" />
        <style dangerouslySetInnerHTML={{ __html: FONT_FACES }} />
        <ScrollViewStyleReset />
        {/* Offline: register the service worker (public/sw.js). Skipped on
            localhost so the dev server's bundles never get cached. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "if ('serviceWorker' in navigator && location.hostname !== 'localhost') { window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js'); }); }",
          }}
        />
      </head>
      <body style={{ backgroundColor: colors.bg }}>{children}</body>
    </html>
  );
}
