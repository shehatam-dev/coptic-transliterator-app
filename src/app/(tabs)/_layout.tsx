import { Tabs } from 'expo-router';
import { ColorValue } from 'react-native';

import { Icon, type IconName } from '@/components/Icon';
import { listReviewed } from '@/lib/names';
import { colors } from '@/lib/theme';

// The Names tab stays out of the published app unless its name list is fully
// reviewed (a test pins that it is; dev builds always show it).
const SHOW_NAMES = __DEV__ || listReviewed();

const icon = (name: IconName) =>
  function TabIcon({ focused, color }: { focused: boolean; color: ColorValue }) {
    // The navigator's tint colors are set below as plain strings.
    return <Icon name={name} size={21} color={color as string} strokeWidth={focused ? 2.4 : 2} />;
  };

export default function TabsLayout() {
  // Safe-area handling is the navigator's: with viewport-fit=cover exposing
  // env(safe-area-inset-bottom) (see +html.tsx), the tab bar pads itself on
  // every platform. Don't add the inset manually — it double-counts and
  // squeezes the labels out of view.
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // A solid deep-indigo bar under a gold hairline (no blur: see Screen.tsx).
        tabBarStyle: { backgroundColor: colors.tabBar, borderTopColor: colors.goldLine },
        // The tab item is a fixed-height flex column (icon + label). Icon + label
        // + padding just exceed it, so the label (flex-shrink:1) collapses below
        // its line box and overflow:hidden clips the glyph bottoms — visible on
        // iOS Safari (standalone PWA). flexShrink:0 keeps the full line box.
        //
        // Five tabs: "Transliterate" needs ~65px, and a 360px phone gives each tab 72, but the tab button pads
        // itself 5px a side and the label's max-width is the rest (62), which clipped it to "Translitera…".
        // maxWidth 120% lets the centred label run into that padding: it fits down to a 330px screen.
        tabBarLabelStyle: { fontSize: 10.5, lineHeight: 14, flexShrink: 0, maxWidth: '120%' },
        tabBarActiveTintColor: colors.gold,
        tabBarInactiveTintColor: colors.textDim,
      }}>
      <Tabs.Screen name="index" options={{ title: 'Transliterate', tabBarIcon: icon('type') }} />
      <Tabs.Screen name="names" options={{ title: 'Names', tabBarIcon: icon('user'), href: SHOW_NAMES ? undefined : null }} />
      <Tabs.Screen name="library" options={{ title: 'Library', tabBarIcon: icon('book-open') }} />
      <Tabs.Screen name="calendar" options={{ title: 'Calendar', tabBarIcon: icon('calendar') }} />
      <Tabs.Screen name="guide" options={{ title: 'Guide', tabBarIcon: icon('volume-2') }} />
    </Tabs>
  );
}
