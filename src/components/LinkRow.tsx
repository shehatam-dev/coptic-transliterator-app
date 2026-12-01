// One tappable row in a list of pages (the Library's books and parts): a real
// link on the web, so the pages are crawlable and open in a new tab.
import { type Href, Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { colors, fonts } from '@/lib/theme';

interface Props {
  href: Href;
  title: string;
  subtitle?: string;
  /** Right-hand detail, e.g. "42 parts". */
  detail?: string;
  /** Leading number, for a book's parts in order. */
  index?: number;
  first?: boolean;
  /** Replace this page instead of stacking another (Previous/Next through a book). */
  replace?: boolean;
}

export function LinkRow({ href, title, subtitle, detail, index, first, replace }: Props) {
  // One flat style object: Link's asChild passes style through to the DOM
  // element, and a style array there throws when the row renders on the client
  // (a page reached by navigation, not a prerendered load).
  return (
    <Link href={href} replace={replace} asChild>
      <Pressable style={StyleSheet.flatten([s.row, !first && s.divided])}>
        {index !== undefined ? <Text style={s.index}>{index}</Text> : null}
        <View style={s.body}>
          <Text style={s.title}>{title}</Text>
          {subtitle ? <Text style={s.subtitle}>{subtitle}</Text> : null}
        </View>
        {detail ? <Text style={s.detail}>{detail}</Text> : null}
        <Icon name="chevron-right" size={16} color={colors.textDim} />
      </Pressable>
    </Link>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  divided: { borderTopWidth: 1, borderTopColor: colors.cardBorder },
  index: { width: 22, fontSize: 12, fontWeight: '600', color: colors.textDim, textAlign: 'right' },
  body: { flex: 1 },
  title: { fontSize: 16, fontWeight: '600', color: colors.text },
  subtitle: { fontFamily: fonts.italic, fontStyle: 'italic', fontSize: 14, color: colors.textMid, marginTop: 1 },
  detail: { fontSize: 12, color: colors.textDim },
});
