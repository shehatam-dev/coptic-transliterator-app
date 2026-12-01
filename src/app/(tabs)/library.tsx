import { StyleSheet, Text, View } from 'react-native';

import { Interlinear } from '@/components/Interlinear';
import { Card, Screen } from '@/components/Screen';
import { LIBRARY } from '@/lib/library';
import { translit } from '@/lib/translit';
import { colors, fonts } from '@/lib/theme';

export default function LibraryScreen() {
  return (
    <Screen title="Text Library">
      {LIBRARY.map((t) => (
        <Card key={t.title}>
          <View style={s.header}>
            <Text style={s.title}>{t.title}</Text>
            <View style={s.occasion}>
              <Text style={s.occasionText}>{t.occasion}</Text>
            </View>
          </View>
          <Text style={s.meaning}>“{t.meaning}”</Text>
          <Interlinear source={t.coptic} latin={translit(t.coptic)} />
        </Card>
      ))}
      <Text style={s.contribute}>
        Missing a hymn or response? The library is community-maintained — add it in
        texts/library.json on GitHub.
      </Text>
    </Screen>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 4 },
  title: { flex: 1, fontFamily: fonts.title, fontSize: 16, fontWeight: '700', color: colors.text, letterSpacing: 0.3 },
  occasion: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(227, 182, 92, 0.4)', paddingVertical: 3, paddingHorizontal: 10 },
  occasionText: { fontSize: 11, fontWeight: '600', color: colors.gold },
  meaning: { fontFamily: fonts.italic, fontSize: 16, color: colors.textMid, fontStyle: 'italic', marginTop: 4, marginBottom: 16, lineHeight: 21 },
  contribute: { fontSize: 12, color: colors.textDim, textAlign: 'center', maxWidth: 480, lineHeight: 18 },
});
