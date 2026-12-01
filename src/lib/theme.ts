// Nayrouz Studio's look (Dec 2026): the deep navy, ivory and gold of the
// live-captions big screen (church-live-captions/captions/static/screen.css),
// with its gold Coptic cross. Coptic reads in ivory and its Latin reading in
// gold, as the captions put the spoken Arabic in ivory and its English in
// gold. Dark only, like the screen: the app is read in a dim church.
//
// App-specific: the sibling apps' tokens differ (Ledger, Daylight), and the
// shared behaviour components (PressableScale, AnimatedNumber) never read this.
import { Platform } from 'react-native';

export const colors = {
  bg: '#151a2c',
  bgTop: '#1d2238',
  bgDeep: '#0e111d',
  tabBar: '#10142a',

  card: 'rgba(243, 238, 226, 0.045)',
  cardBorder: 'rgba(243, 238, 226, 0.10)',
  inputBg: 'rgba(14, 17, 29, 0.55)',
  inputBorder: 'rgba(243, 238, 226, 0.16)',
  goldLine: 'rgba(217, 166, 74, 0.22)',

  // Every text colour clears 4.5:1 on a card over the navy.
  text: '#f3eee2',
  textSoft: '#e4dfd2',
  textMid: '#c4c6d2',
  textDim: '#a7abbd',

  gold: '#e3b65c',
  goldDeep: '#d9a64a',
  onGold: '#151a2c',

  green: '#8fd6a8',
  amber: '#f2b65a',
  blue: '#b7c4ff',
} as const;

// Web fonts are declared in +html.tsx (public/fonts, OFL). A native build has
// no such families, so it falls back to the system face.
const web = (stack: string) => (Platform.OS === 'web' ? stack : undefined);

export const fonts = {
  /** Titles and the wordmark: Cinzel, the share card's and the shop's capitals. */
  title: web('"NS Cinzel", Georgia, serif'),
  /** Quiet italics (a text's meaning, the byline). */
  italic: web('"NS Cormorant", Georgia, serif'),
  /** Coptic text. The subset has no Latin, so spaces and punctuation fall back to the system face. */
  coptic: web('"NS Coptic", system-ui, sans-serif'),
} as const;

export const CARD_MAX = 640;
