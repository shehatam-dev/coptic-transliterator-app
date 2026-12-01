import { Stack } from 'expo-router';

import { colors } from '@/lib/theme';

// The Library is a stack inside its tab: the books, a book's parts, one part.
// Every page is prerendered (generateStaticParams), so each hymn has its own
// address that search engines and shared links reach directly.
// The Library page is always the stack's root, even when a hymn was opened
// straight from a link: otherwise that hymn becomes the root, and pressing the
// Library tab (which returns to the root) lands on it, not on the Library. The
// cost: each prerendered page carries the hidden Library page's markup too.
export const unstable_settings = { initialRouteName: 'index' };

export default function LibraryLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }} />;
}
