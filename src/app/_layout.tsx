import { Stack } from 'expo-router';
import Head from 'expo-router/head';
import { StatusBar } from 'expo-status-bar';

import { listReviewed } from '@/lib/names';
import { colors } from '@/lib/theme';

// Search snippets and link previews mention names only once the Names tab is in
// the published app. Set here, not in +html.tsx, so a page's own description
// (the Library's books and hymns) replaces it instead of appearing beside it.
const DESCRIPTION = listReviewed()
  ? 'Transliterate Coptic text to Latin script — follow along with Coptic Orthodox services — and see your name in Coptic letters. Works offline.'
  : 'Transliterate Coptic text to Latin script — follow along with Coptic Orthodox services. Works offline.';

// Public tool — no auth gate; the tabs are the whole app.
export default function RootLayout() {
  return (
    <>
      <Head>
        <title>Coptic Transliterator · Nayrouz Studio</title>
        <meta name="description" content={DESCRIPTION} />
      </Head>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
        }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}
