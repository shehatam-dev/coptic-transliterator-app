import { useLocalSearchParams } from 'expo-router';
import Head from 'expo-router/head';
import { StyleSheet, Text } from 'react-native';

import { LinkRow } from '@/components/LinkRow';
import { Card, Screen } from '@/components/Screen';
import { SourceCredit } from '@/components/SourceCredit';
import { BOOKS, copticVerseCount, findBook, SEASON_LABEL } from '@/lib/coptish';
import { SITE_URL } from '@/lib/site';
import { colors, fonts } from '@/lib/theme';

export function generateStaticParams(): { book: string }[] {
  return BOOKS.map((b) => ({ book: b.slug }));
}

export default function BookScreen() {
  const { book: slug } = useLocalSearchParams<{ book: string }>();
  const book = findBook(slug);
  const back = { label: 'Library', href: '/library' as const };

  if (!book) {
    return (
      <Screen title="Not in the Library" back={back}>
        <Text style={s.lede}>There’s no book at this address.</Text>
      </Screen>
    );
  }

  const name = book.group ? `${book.title} (${book.group})` : book.title;
  return (
    <Screen title={book.title} back={back}>
      <Head>
        <title>{`${name} in Coptic, with transliteration · Coptic Transliterator`}</title>
        <meta
          name="description"
          content={`The ${name} in Coptic, with an English-letter reading under each word and the English translation. Free, no account, works offline.`}
        />
        <link rel="canonical" href={`${SITE_URL}/library/${book.slug}`} />
      </Head>
      {book.subtitle || book.group ? <Text style={s.lede}>{book.subtitle ?? book.group}</Text> : null}
      <Card>
        {book.parts.map((p, i) => {
          const n = copticVerseCount(p);
          const said = p.sections.some((sec) => 'verses' in sec);
          return (
            <LinkRow
              key={p.slug}
              href={{ pathname: '/library/[book]/[part]', params: { book: book.slug, part: p.slug } }}
              title={p.title}
              subtitle={p.season ? SEASON_LABEL[p.season] : undefined}
              detail={n ? `${n} ${n === 1 ? 'verse' : 'verses'}` : said ? 'English' : undefined}
              index={i + 1}
              first={i === 0}
            />
          );
        })}
      </Card>
      <SourceCredit />
    </Screen>
  );
}

const s = StyleSheet.create({
  lede: { width: '100%', maxWidth: 640, fontFamily: fonts.italic, fontStyle: 'italic', fontSize: 17, color: colors.textMid, marginTop: -8, marginBottom: 16 },
});
