import { StyleSheet, Text, View } from 'react-native';

import { PageMeta } from '@/components/PageMeta';
import { Card, Screen } from '@/components/Screen';
import { ALPHABET, JINKIM } from '@/lib/alphabet';
import { NOMINA_SACRA, translit } from '@/lib/translit';
import { colors, fonts } from '@/lib/theme';

// What each abbreviation the engine writes out stands for (keys as in NOMINA_SACRA).
const MEANING: Record<string, string> = {
  ⲓⲗⲏⲙ: 'Jerusalem',
  ⲡⲭⲥ: 'the Christ',
  ⲓⲏⲥ: 'Jesus',
  ⲡⲟⲥ: 'the Lord',
  ⲉⲑⲩ: 'holy',
  ⲥⲱⲣ: 'Saviour',
  ⲡⲛⲁ: 'Spirit',
  ⲇⲁⲇ: 'David',
  ⲭⲥ: 'Christ',
  ⲟⲥ: 'Lord',
  ⲁⲗ: 'alleluia',
  ⲭⲉ: 'hail (the refrain Ⲭⲉⲣⲉ ⲛⲉ Ⲙⲁⲣⲓⲁ, sung in full)',
  ⲑⲥ: 'God (Greek)',
};

const OVERLINE = String.fromCharCode(0x305);
const overlined = (letters: string) => [...letters].map((c) => c + OVERLINE).join('');

// As the books print them: these three start with a capital the line leaves bare (Ⲡⲭ̅ⲥ̅, Ⲓⲏ̅ⲥ̅, Ⲡⲟ̅ⲥ̅).
const BARE_CAPITAL = new Set(['ⲡⲭⲥ', 'ⲓⲏⲥ', 'ⲡⲟⲥ']);
function printed(key: string) {
  if (!BARE_CAPITAL.has(key)) return overlined(key);
  const [head, ...rest] = [...key];
  return head.toUpperCase() + overlined(rest.join(''));
}

export default function GuideScreen() {
  return (
    <Screen title="Pronunciation Guide">
      <PageMeta
        title="Coptic pronunciation guide · Coptic Transliterator"
        description="How each Coptic letter is read in Greco-Bohairic, as in Coptic Orthodox services, with the letters that change with context. Free, no account, works offline."
        path="/guide"
      />
      <Card title="Letter by letter">
        <Text style={s.caption}>
          Greco-Bohairic, the pronunciation of Coptic Orthodox services, as the Southern US Diocese’s Coptic lessons
          teach it. Letters that change with their neighbours show each sound.
        </Text>
        {[...ALPHABET, JINKIM].map((l) => (
          <View key={l.name} style={s.row}>
            <Text style={s.glyph}>{l.coptic}</Text>
            <View style={s.main}>
              <Text style={s.name}>{l.name}</Text>
              <Text style={s.sounds}>{l.soundsLike}</Text>
            </View>
            <Text style={s.latin}>{l.latin}</Text>
          </View>
        ))}
      </Card>

      <Card title="Abbreviations">
        <Text style={s.caption}>
          The liturgical books write holy names and a few common words short, under a line. The transliteration reads them in full; Ⲫϯ (God)
          reads efnouti even without the line, and an overlined number like {overlined('ⲣⲛ')} reads 150.
        </Text>
        {NOMINA_SACRA.map(([key, full]) => (
          <View key={key} style={s.row}>
            <Text style={s.abbr}>{printed(key)}</Text>
            <View style={s.main}>
              <Text style={s.name}>{MEANING[key] ?? ''}</Text>
              <Text style={s.full}>{full}</Text>
            </View>
            <Text style={s.latin}>{translit(full)}</Text>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  caption: { fontSize: 12.5, color: colors.textDim, lineHeight: 18, marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.cardBorder, gap: 12 },
  glyph: { width: 38, fontFamily: fonts.coptic, fontSize: 24, color: colors.text, textAlign: 'center' },
  main: { flex: 1 },
  name: { fontSize: 14, fontWeight: '600', color: colors.textSoft },
  sounds: { fontSize: 12, color: colors.textDim, marginTop: 1 },
  latin: { fontSize: 14, fontWeight: '700', color: colors.gold, fontVariant: ['tabular-nums'] },
  abbr: { minWidth: 52, fontFamily: fonts.coptic, fontSize: 21, color: colors.text, textAlign: 'center' },
  full: { fontFamily: fonts.coptic, fontSize: 14, color: colors.textDim, marginTop: 1 },
});
