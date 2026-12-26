// One quiet line above the Transliterate screen's first card: the Church's season now (or the next one), which
// opens the Calendar tab. Prerendered, and wherever no season is near, it reads as a plain link to the calendar,
// so the line keeps its height when the browser fills it in. Never a shop link.
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { CHURCH_YEAR, seasonOn, tableEnded } from '@/lib/churchYear';
import { CARD_MAX, colors, radius } from '@/lib/theme';
import { useToday } from '@/lib/useToday';

export function SeasonLine() {
  const today = useToday();
  const now = today && !tableEnded(today) ? seasonOn(today) : null;
  const label = now
    ? now.state === 'now'
      ? `This season: ${now.season.name}`
      : `Coming up: ${now.season.name}, ${now.season.when}`
    : `Coptic feasts and fasts of ${CHURCH_YEAR.year}`;
  return (
    <View style={s.wrap}>
      <Link href="/calendar" asChild>
        <Pressable style={s.row} accessibilityLabel={`${label}. Open the calendar`}>
          <Icon name="calendar" size={15} color={colors.gold} />
          <Text style={s.text} numberOfLines={1}>{label}</Text>
          <Icon name="chevron-right" size={15} color={colors.textDim} />
        </Pressable>
      </Link>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { width: '100%', maxWidth: CARD_MAX, marginTop: -6, marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', maxWidth: '100%', paddingVertical: 13, paddingHorizontal: 14, minHeight: 44, borderRadius: radius.control, borderWidth: 1, borderColor: colors.goldBorder },
  text: { flexShrink: 1, fontSize: 13, fontWeight: '600', color: colors.textSoft },
});
