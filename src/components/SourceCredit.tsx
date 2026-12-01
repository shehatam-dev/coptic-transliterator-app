// The Library's credit for the Coptish Datastore (MPL-2.0), on every page that
// shows its texts: the source, the licence, and where the form we ship (our
// modified extract, texts/coptish/) can be had, as MPL-2.0 section 3.2 asks.
import { Link } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { SOURCE } from '@/lib/coptish';
import { colors } from '@/lib/theme';

const EXTRACT_URL = 'https://github.com/shehatam-dev/coptic-transliterator-app/tree/main/texts/coptish';

export function SourceCredit() {
  return (
    <Text style={s.credit}>
      The books’ Coptic texts and English translations are from the{' '}
      <Link href={SOURCE.url as `https://${string}`} target="_blank" rel="noopener" style={s.link}>
        {SOURCE.name}
      </Link>
      , under the{' '}
      <Link href="https://mozilla.org/MPL/2.0/" target="_blank" rel="noopener" style={s.link}>
        {SOURCE.license}
      </Link>{' '}
      licence; corrections are welcome there. The extract used here:{' '}
      <Link href={EXTRACT_URL} target="_blank" rel="noopener" style={s.link}>
        texts/coptish
      </Link>
      .
    </Text>
  );
}

const s = StyleSheet.create({
  credit: { fontSize: 12, color: colors.textDim, textAlign: 'center', maxWidth: 480, lineHeight: 18, marginBottom: 6 },
  link: { color: colors.gold, textDecorationLine: 'underline' },
});
