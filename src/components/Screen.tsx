// Shared screen chrome in Nayrouz Studio's look: the indigo backdrop, the
// cross-and-wordmark header, a title over a strip of woven border, flat cards,
// and the studio's credit at the foot, with a link to its home page under it.
//
// Nothing here animates in. On the web a reanimated `entering` writes
// `visibility:hidden` into the prerendered HTML, and only the CSS animation's
// `animationstart` (after hydration) shows the content again. When that never
// came, the Transliterate cards stayed invisible on an iPhone's cold start
// (always, with Reduce Motion on). Every route is prerendered, so this holds
// for every screen; a test (no-entering.test.ts) keeps it so.
import { type Href, Link } from 'expo-router';
import { type ReactNode, useId } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Cross } from '@/components/Cross';
import { Icon } from '@/components/Icon';
import { Weave } from '@/components/Weave';
import { CARD_MAX, colors, fonts, radius } from '@/lib/theme';

/** The studio's home (nayrouz-studio-site): the shop, this app and the Church's calendar. Never the shop itself. */
const STUDIO_URL = 'https://nayrouzstudio.com/';

/** The indigo: lighter at the top centre, deepening to the foot. */
function Backdrop() {
  // Each tab mounts its own backdrop, so the gradient's id must be unique per page.
  const id = `indigo-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    // explicit 100% size: on web an unsized <svg> defaults to 300x150
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
      <Defs>
        <RadialGradient id={id} cx="50%" cy="0%" r="100%" fx="50%" fy="0%">
          <Stop offset="0" stopColor={colors.bgTop} />
          <Stop offset="0.55" stopColor={colors.bg} />
          <Stop offset="1" stopColor={colors.bgDeep} />
        </RadialGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

export function Screen({
  title,
  back,
  children,
}: {
  title: string;
  /** A link up a level (a Library page back to its book), shown above the title. */
  back?: { label: string; href: Href };
  children: ReactNode;
}) {
  // Clear the status bar in full-screen web mode; 40 was tuned for browser
  // tabs (insets 0) and stays the floor.
  const insets = useSafeAreaInsets();
  return (
    <View style={s.root}>
      <Backdrop />
      <ScrollView style={s.main} contentContainerStyle={[s.scroll, { paddingTop: Math.max(40, insets.top + 12) }]}>
        <View style={s.topBar}>
          <Cross size={26} color={colors.goldDeep} strokeWidth={7} />
          <View>
            <Text style={s.wordmark}>Coptic Transliterator</Text>
            <Text style={s.byline}>by Nayrouz Studio</Text>
          </View>
        </View>
        {back ? (
          <View style={s.backRow}>
            {/* dismissTo: back down the Library's stack when the page is in it,
                a fresh push when the page was opened from a link. */}
            <Link href={back.href} dismissTo asChild>
              <Pressable style={s.back}>
                <Icon name="chevron-left" size={15} color={colors.gold} />
                <Text style={s.backText}>{back.label}</Text>
              </Pressable>
            </Link>
          </View>
        ) : null}
        <Text style={s.screenTitle} accessibilityRole="header">
          {title}
        </Text>
        <View style={s.ruleRow}>
          <Weave />
        </View>
        {children}
        <View style={s.credit}>
          <View style={s.creditMark}>
            <Cross size={16} color={colors.textDim} strokeWidth={8} />
            <Text style={s.creditText}>Nayrouz Studio</Text>
          </View>
          {/* The sign-off is a quiet mark; the address under it is the link, gold and underlined like the app's
              other links, because the grey name alone never read as something to tap (there's no hover on a phone).
              A plain Link, not asChild: only Link's own anchor carries target/rel on the web (asChild hands them
              to the child, which drops them), and a new tab keeps the installed app where it was. */}
          <Link href={STUDIO_URL} target="_blank" rel="noopener" style={s.creditLink}
            accessibilityLabel="nayrouzstudio.com, Nayrouz Studio's website, opens in a new tab">
            nayrouzstudio.com
          </Link>
        </View>
      </ScrollView>
    </View>
  );
}

// A card title that is a section heading (an <h2> on the web, under the screen's title), for screens where a
// screen-reader user jumps between sections (the Calendar's months). React Native's types don't list aria-level,
// which react-native-web reads, hence the spread.
const H2 = { role: 'heading', 'aria-level': 2 } as Record<string, unknown>;

export function Card({ title, heading, children }: { title?: string; heading?: boolean; children: ReactNode }) {
  return (
    <View style={s.card}>
      {title ? <Text style={s.sectionHeader} {...(heading ? H2 : {})}>{title}</Text> : null}
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  main: { flex: 1 },
  scroll: { alignItems: 'center', padding: 20, paddingTop: 40, paddingBottom: 36 },

  topBar: { width: '100%', maxWidth: CARD_MAX, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 22 },
  wordmark: { fontFamily: fonts.title, color: colors.text, fontSize: 18, lineHeight: 22, fontWeight: '600' },
  byline: { color: colors.textDim, fontSize: 13 },

  backRow: { width: '100%', maxWidth: CARD_MAX, marginTop: -8, marginBottom: 8 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingVertical: 6, paddingRight: 8 },
  backText: { fontSize: 13, fontWeight: '600', color: colors.gold },

  screenTitle: { width: '100%', maxWidth: CARD_MAX, fontFamily: fonts.title, fontSize: 34, lineHeight: 40, fontWeight: '600', color: colors.text },
  ruleRow: { width: '100%', maxWidth: CARD_MAX, marginTop: 12, marginBottom: 20 },

  card: { width: '100%', maxWidth: CARD_MAX, borderRadius: radius.card, borderWidth: 1, borderColor: colors.cardBorder, backgroundColor: colors.card, padding: 20, marginBottom: 18 },
  sectionHeader: { fontFamily: fonts.title, fontSize: 20, lineHeight: 25, fontWeight: '600', color: colors.gold, marginBottom: 10 },

  credit: { alignItems: 'center', marginTop: 16 },
  creditMark: { flexDirection: 'row', alignItems: 'center', gap: 8, opacity: 0.85 },
  creditText: { fontFamily: fonts.title, color: colors.textDim, fontSize: 16, fontWeight: '600' },
  // The vertical padding makes the line a 44pt-tall tap target.
  creditLink: { color: colors.gold, fontSize: 13.5, fontWeight: '600', textDecorationLine: 'underline', paddingVertical: 14, paddingHorizontal: 8 },
});
