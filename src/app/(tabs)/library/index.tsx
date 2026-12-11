import { Link, useLocalSearchParams, useNavigation } from 'expo-router';
import { Fragment, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Interlinear } from '@/components/Interlinear';
import { LinkRow } from '@/components/LinkRow';
import { PageMeta } from '@/components/PageMeta';
import { Card, Screen } from '@/components/Screen';
import { SourceCredit } from '@/components/SourceCredit';
import { BOOKS } from '@/lib/coptish';
import { LIBRARY } from '@/lib/library';
import { translit } from '@/lib/translit';
import { colors, fonts } from '@/lib/theme';

export default function LibraryScreen() {
  // As the stack's root under a hymn opened from a link, this page inherits that
  // hymn's params, which would show as /library?book=…&part=… once it's reached.
  // navigation.setParams clears this screen's own; router.setParams would clear
  // the focused hymn's and break its address.
  const navigation = useNavigation();
  const { book, part } = useLocalSearchParams<{ book?: string; part?: string }>();
  useEffect(() => {
    if (book || part) navigation.setParams({ book: undefined, part: undefined } as never);
  }, [navigation, book, part]);

  return (
    <Screen title="Text Library">
      <PageMeta
        title="Coptic hymns with transliteration · Coptic Transliterator"
        description="The Midnight Praises (Tasbeha), the Doxologies and the Liturgy of St. Basil in Coptic, with an English-letter reading under every word and the English translation. Free, no account, works offline."
        path="/library"
      />
      <Card title="The books">
        {BOOKS.map((b, i) => {
          const groupStarts = b.group && b.group !== BOOKS[i - 1]?.group;
          return (
            <Fragment key={b.slug}>
              {groupStarts ? <Text style={[s.group, i > 0 && s.groupGap]}>{b.group}</Text> : null}
              <LinkRow
                href={{ pathname: '/library/[book]', params: { book: b.slug } }}
                title={b.title}
                subtitle={b.subtitle}
                detail={`${b.parts.length} parts`}
                first={i === 0 || !!groupStarts}
              />
            </Fragment>
          );
        })}
      </Card>
      <SourceCredit />

      <Card title="Everyday responses">
        {LIBRARY.map((t, i) => (
          <View key={t.title} style={i > 0 && s.divided}>
            <View style={s.header}>
              <Text style={s.title}>{t.title}</Text>
              <View style={s.occasion}>
                <Text style={s.occasionText}>{t.occasion}</Text>
              </View>
            </View>
            <Text style={s.meaning}>“{t.meaning}”</Text>
            <Interlinear source={t.coptic} latin={translit(t.coptic)} />
          </View>
        ))}
      </Card>

      <Text style={s.contribute}>
        Missing an everyday response, or found a mistake in one? Write to{' '}
        <Link href="mailto:hello@nayrouzstudio.com?subject=Coptic%20Transliterator" style={s.contributeLink}>
          hello@nayrouzstudio.com
        </Link>
        .
      </Text>
    </Screen>
  );
}

const s = StyleSheet.create({
  group: { fontFamily: fonts.title, fontSize: 13, fontWeight: '700', color: colors.textMid, letterSpacing: 1.2, paddingBottom: 2 },
  groupGap: { marginTop: 18 },
  divided: { borderTopWidth: 1, borderTopColor: 'rgba(243, 238, 226, 0.08)', marginTop: 8, paddingTop: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 4 },
  title: { flex: 1, fontFamily: fonts.title, fontSize: 16, fontWeight: '700', color: colors.text, letterSpacing: 0.3 },
  occasion: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(227, 182, 92, 0.4)', paddingVertical: 3, paddingHorizontal: 10 },
  occasionText: { fontSize: 11, fontWeight: '600', color: colors.gold },
  meaning: { fontFamily: fonts.italic, fontSize: 16, color: colors.textMid, fontStyle: 'italic', marginTop: 4, marginBottom: 16, lineHeight: 21 },
  contributeLink: { color: colors.gold, textDecorationLine: 'underline' },
  contribute: { fontSize: 12, color: colors.textDim, textAlign: 'center', maxWidth: 480, lineHeight: 18 },
});
