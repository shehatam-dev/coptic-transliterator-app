import { useLocalSearchParams } from 'expo-router';
import Head from 'expo-router/head';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Interlinear } from '@/components/Interlinear';
import { LinkRow } from '@/components/LinkRow';
import { Card, Screen } from '@/components/Screen';
import { SourceCredit } from '@/components/SourceCredit';
import { BOOKS, copticVerseCount, findBook, findPart, neighbours, SEASON_LABEL, type Section, sectionHeading } from '@/lib/coptish';
import { SITE_URL } from '@/lib/site';
import { translit } from '@/lib/translit';
import { CARD_MAX, colors, fonts } from '@/lib/theme';

export function generateStaticParams(): { book: string; part: string }[] {
  return BOOKS.flatMap((b) => b.parts.map((p) => ({ book: b.slug, part: p.slug })));
}

export default function PartScreen() {
  const { book: bookSlug, part: partSlug } = useLocalSearchParams<{ book: string; part: string }>();
  const book = findBook(bookSlug);
  const part = findPart(book, partSlug);

  if (!book || !part) {
    return (
      <Screen
        title="Not in the Library"
        back={book ? { label: book.title, href: { pathname: '/library/[book]', params: { book: book.slug } } } : { label: 'Library', href: '/library' }}>
        <Text style={s.note}>There’s no text at this address.</Text>
      </Screen>
    );
  }

  const { prev, next } = neighbours(book, part);
  // A part said only in English (a litany, a reading's slot) doesn't promise Coptic.
  const hasCoptic = copticVerseCount(part) > 0;
  const bookHref = { pathname: '/library/[book]', params: { book: book.slug } } as const;
  const partHref = (slug: string) => ({ pathname: '/library/[book]/[part]', params: { book: book.slug, part: slug } }) as const;
  return (
    <Screen title={part.title} back={{ label: book.title, href: bookHref }}>
      <Head>
        <title>{hasCoptic ? `${part.title} in Coptic, with transliteration · ${book.title}` : `${part.title} · ${book.title}`}</title>
        <meta
          name="description"
          content={
            hasCoptic
              ? `${part.title} (${book.group ?? book.title}): the Coptic text with an English-letter reading under every word, and the English translation. Free, no account, works offline.`
              : `${part.title} (${book.group ?? book.title}), in English, in its place in the service. Free, no account, works offline.`
          }
        />
        <link rel="canonical" href={`${SITE_URL}/library/${book.slug}/${part.slug}`} />
      </Head>
      {part.season ? <Text style={s.season}>{SEASON_LABEL[part.season]}</Text> : null}
      {part.sections.map((sec, i) => (
        <SectionView key={i} section={sec} />
      ))}
      {prev || next ? (
        <Card>
          {/* replace: reading straight through keeps one hymn page mounted, not every one read */}
          {prev ? <LinkRow href={partHref(prev.slug)} title={prev.title} subtitle="Previous" first replace /> : null}
          {next ? <LinkRow href={partHref(next.slug)} title={next.title} subtitle="Next" first={!prev} replace /> : null}
        </Card>
      ) : null}
      <SourceCredit />
    </Screen>
  );
}

function SectionView({ section }: { section: Section }) {
  if ('note' in section)
    return (
      <Text style={s.note}>
        {section.season ? `${SEASON_LABEL[section.season]}: ` : ''}
        {section.note}
      </Text>
    );
  if ('see' in section) {
    const target = findBook(section.see);
    if (!target) return null;
    return (
      <Card>
        <LinkRow
          href={{ pathname: '/library/[book]', params: { book: target.slug } }}
          title={target.title}
          subtitle="Sung here · open the book"
          first
        />
      </Card>
    );
  }
  return (
    <Card title={sectionHeading(section)}>
      {section.verses.map(([coptic, english], i) => (
        <VerseView key={i} coptic={coptic} english={english} first={i === 0} />
      ))}
    </Card>
  );
}

function VerseView({ coptic, english, first }: { coptic: string; english: string; first: boolean }) {
  const latin = useMemo(() => (coptic ? translit(coptic) : ''), [coptic]);
  return (
    <View style={!first && s.verseGap}>
      {coptic ? <Interlinear source={coptic} latin={latin} /> : null}
      {/* Under Coptic, the English is its translation (Cormorant italic); said on its
          own, it's the text itself, in the plain face. */}
      {english ? <Text style={coptic ? s.english : s.englishOnly}>{english}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  verseGap: { marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: 'rgba(243, 238, 226, 0.06)' },
  english: { fontFamily: fonts.italic, fontStyle: 'italic', fontSize: 16, lineHeight: 22, color: colors.textMid },
  englishOnly: { fontSize: 16, lineHeight: 23, color: colors.textSoft },
  season: { width: '100%', maxWidth: CARD_MAX, fontSize: 11, fontWeight: '700', color: colors.gold, textTransform: 'uppercase', letterSpacing: 2.4, marginTop: -8, marginBottom: 16 },
  note: { width: '100%', maxWidth: CARD_MAX, fontFamily: fonts.italic, fontStyle: 'italic', fontSize: 15, color: colors.textDim, marginBottom: 14, paddingHorizontal: 4 },
});
