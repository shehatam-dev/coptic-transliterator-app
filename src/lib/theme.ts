// Nayrouz Studio's look (Dec 2026), the studio site's (nayrouz-studio-site
// assets/studio.css): the indigo and weld gold of Coptic cloth, El Messiri
// titles, a woven border. Coptic reads in ivory and its Latin reading in gold.
// The site opens on plain linen; the app is dark only, a deeper indigo than
// the site's, because it is read in a dim church.
//
// App-specific: the sibling apps' tokens differ (Ledger, Daylight), and the
// shared behaviour components (PressableScale, AnimatedNumber) never read this.
import { Platform } from 'react-native';

export const colors = {
  bg: '#161d45',
  bgTop: '#1c2656',
  bgDeep: '#0f1433',
  tabBar: '#11173b',

  card: 'rgba(248, 247, 242, 0.05)',
  cardBorder: 'rgba(248, 247, 242, 0.13)',
  divider: 'rgba(248, 247, 242, 0.09)',
  inputBg: 'rgba(10, 14, 40, 0.55)',
  inputBorder: 'rgba(248, 247, 242, 0.42)',
  goldLine: 'rgba(240, 200, 104, 0.24)',
  goldBorder: 'rgba(240, 200, 104, 0.5)',
  goldTint: 'rgba(240, 200, 104, 0.13)',
  weave: '#5a68ab',

  // Every text colour clears 4.5:1 on a card over the indigo.
  text: '#f8f7f2',
  textSoft: '#e9e7e0',
  textMid: '#cdd2e6',
  textDim: '#a9b0d0',

  gold: '#f0c868',
  goldDeep: '#e5b44c',
  onGold: '#1a2350',

  green: '#8fd6a8',
  amber: '#f2b65a',
  blue: '#b7c4ff',
} as const;

// Web fonts are declared in +html.tsx (public/fonts, OFL). A native build has
// no such families, so it falls back to the system face.
const web = (stack: string) => (Platform.OS === 'web' ? stack : undefined);

export const fonts = {
  /** Titles and the wordmark: El Messiri, the studio site's (it stops at 700, and 600 is the site's weight). */
  title: web('"El Messiri", Georgia, serif'),
  /** A name's Latin capitals, as the share card prints them: Cinzel. */
  card: web('"NS Cinzel", Georgia, serif'),
  /** Coptic text. The subset has no Latin, so spaces and punctuation fall back to the system face. */
  coptic: web('"NS Coptic", system-ui, sans-serif'),
} as const;

export const CARD_MAX = 640;

/** Corners: the site's are nearly square. */
export const radius = { card: 10, control: 6 } as const;
