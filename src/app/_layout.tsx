import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { PageMeta } from '@/components/PageMeta';
import { APP_DESCRIPTION, APP_TITLE } from '@/lib/site';
import { colors } from '@/lib/theme';

// The defaults, under every page's own. Set here, not in +html.tsx, so a page's
// PageMeta replaces them instead of sitting beside them.

// Public tool — no auth gate; the tabs are the whole app.
export default function RootLayout() {
  return (
    <>
      <PageMeta title={APP_TITLE} description={APP_DESCRIPTION} />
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
