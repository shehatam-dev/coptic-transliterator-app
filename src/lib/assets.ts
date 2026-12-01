// The files in public/fonts and public/share are served cache-first by the
// service worker under their URL, so replacing one means bumping this, or
// returning visitors keep the old file. The app's @font-face rules (+html.tsx)
// and the share card (shareCard.ts) both load them under this version.
export const ASSET_VERSION = '1';
