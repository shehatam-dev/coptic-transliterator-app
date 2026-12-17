// Any address the app has no page for. The export writes it as +not-found.html,
// and scripts/sitemap.mjs writes it, without the app's scripts, to dist/404.html, which Firebase Hosting
// serves with a real 404 status (firebase.json has no catch-all rewrite: every
// page is prerendered, so an unknown path is genuinely not found). Before, the
// rewrite served the Transliterate page with a 200 for any typo, which Search
// Console counts as a soft 404.
import Head from 'expo-router/head';
import { StyleSheet, Text } from 'react-native';

import { LinkRow } from '@/components/LinkRow';
import { PageMeta } from '@/components/PageMeta';
import { Card, Screen } from '@/components/Screen';
import { colors, fonts } from '@/lib/theme';

export default function NotFoundScreen() {
  return (
    <Screen title="Page not found">
      {/* No path: a missing page has no canonical address. */}
      <PageMeta title="Page not found · Coptic Transliterator" description="There’s no page at this address." />
      <Head>
        <meta name="robots" content="noindex" />
      </Head>
      <Text style={s.lede}>There’s no page at this address. The link may have a typo, or the page may have moved.</Text>
      <Card>
        <LinkRow href="/" title="Transliterate" subtitle="Coptic text in English letters" first />
        <LinkRow href="/library" title="Text Library" subtitle="Hymns and the Liturgy, with transliteration" />
        <LinkRow href="/calendar" title="Calendar" subtitle="The Church’s feasts and fasts" />
        <LinkRow href="/guide" title="Pronunciation Guide" subtitle="Letter by letter" />
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  lede: { width: '100%', maxWidth: 640, fontFamily: fonts.italic, fontStyle: 'italic', fontSize: 17, color: colors.textMid, marginTop: -8, marginBottom: 16 },
});
