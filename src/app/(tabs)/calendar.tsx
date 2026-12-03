// The Church's year: the season now (or the next one), today's feast or fast, and every listed day by month with
// its Coptic date. From Nayrouz Studio's checked table (src/lib/churchYear.ts); it all ships in the bundle, so it
// works offline. No shop links here: the app is a tool for following the Church, not a storefront.
import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { PageMeta } from '@/components/PageMeta';
import { Card, Screen } from '@/components/Screen';
import { byMonth, CHURCH_YEAR, type ChurchDay, dayOn, fromToday, nextDay, seasonOn, shortDate, tableEnded } from '@/lib/churchYear';
import { colors, fonts } from '@/lib/theme';
import { useToday } from '@/lib/useToday';

const { year } = CHURCH_YEAR;
const MONTHS = byMonth();
const STUDIO_CALENDAR = 'https://nayrouzstudio.com/coptic-calendar/';

function NowCard({ today }: { today: string | null }) {
  // Prerendered (today is null): the page's plain introduction. In the browser, the season and the day.
  const now = today ? seasonOn(today) : null;
  const todays = today ? dayOn(today) : null;
  const next = today ? nextDay(today) : null;
  if (today && tableEnded(today)) {
    return (
      <Card title="The Church's year">
        <Text style={s.line}>These are {year}’s feasts and fasts. Next year’s are on their way in an update.</Text>
      </Card>
    );
  }
  return (
    <Card title={now ? (now.state === 'now' ? 'This season' : 'Coming up') : "The Church's year"}>
      {now ? (
        <>
          <Text style={s.seasonName}>{now.season.name}</Text>
          <Text style={s.seasonWhen}>{now.season.when}</Text>
          <Text style={s.line}>{now.season.line}</Text>
        </>
      ) : (
        <Text style={s.line}>The major and minor feasts and the fasts of {year}, each with its Coptic date. It all works offline.</Text>
      )}
      {todays ? (
        <View style={s.todayRow}>
          <Text style={s.todayLabel}>TODAY</Text>
          <Text style={s.todayName}>{todays.name}</Text>
          <Text style={s.todayCoptic}>{todays.coptic}</Text>
        </View>
      ) : null}
      {today && next ? (
        <Text style={s.next}>
          Next: <Text style={s.nextName}>{next.name}</Text>, {shortDate(next.date)} ({fromToday(today, next.date)})
        </Text>
      ) : null}
    </Card>
  );
}

function DayRow({ day, today, first }: { day: ChurchDay; today: string | null; first: boolean }) {
  // A past day steps its colours down instead of fading: every text colour still clears 4.5:1 (theme.ts).
  const past = today !== null && day.date < today;
  const isToday = day.date === today;
  const major = day.kind === 'Major feast';
  const nameStyle = past ? s.namePast : major ? s.nameMajor : s.name;
  return (
    <View style={StyleSheet.flatten([s.row, !first && s.divided, isToday && s.rowToday])}>
      <View style={s.when}>
        <Text style={past ? s.datePast : s.date}>{shortDate(day.date)}</Text>
        <Text style={past ? s.copticPast : s.coptic}>{day.coptic}</Text>
      </View>
      <View style={s.main}>
        <Text style={nameStyle}>{day.name}</Text>
        <Text style={s.meta}>
          <Text style={s.kind}>{day.kind.toUpperCase()}</Text>
          {day.note ? `  ${day.note}` : ''}
        </Text>
      </View>
    </View>
  );
}

export default function CalendarScreen() {
  const today = useToday();
  return (
    <Screen title="Feasts & Fasts">
      <PageMeta
        title={`Coptic feasts and fasts ${year} · Coptic Transliterator`}
        description={`The Coptic Orthodox feasts and fasts of ${year}, each with its Coptic date, and the season the Church is in today. Free, no account, works offline.`}
        path="/calendar"
      />
      <NowCard today={today} />
      {MONTHS.map((m) => (
        <Card key={m.key} title={m.title} heading>
          {m.days.map((day, i) => (
            <DayRow key={day.date} day={day} today={today} first={i === 0} />
          ))}
        </Card>
      ))}
      <Card title="Through the year">
        <Text style={s.line}>
          Wednesdays and Fridays are fast days all year, except in the Holy Fifty Days from Pascha to Pentecost and
          when the Nativity or Theophany falls on one. Your parish’s own schedule comes first, and your father of confession can
          tell you how to keep each fast.
        </Text>
        <Text style={s.source}>
          Dates from Nayrouz Studio’s{' '}
          <Link href={STUDIO_CALENDAR} target="_blank" rel="noopener" style={s.link}>
            Coptic calendar
          </Link>
          , checked against {CHURCH_YEAR.checked}.
        </Text>
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  seasonName: { fontFamily: fonts.title, fontSize: 21, fontWeight: '700', color: colors.text, letterSpacing: 0.4 },
  seasonWhen: { fontFamily: fonts.italic, fontStyle: 'italic', fontSize: 17, color: colors.gold, marginTop: 2, marginBottom: 8 },
  line: { fontSize: 14, color: colors.textMid, lineHeight: 21 },
  todayRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 8, marginTop: 14, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.goldLine },
  todayLabel: { fontSize: 11, fontWeight: '700', color: colors.gold, letterSpacing: 2 },
  todayName: { fontSize: 15, fontWeight: '700', color: colors.text },
  todayCoptic: { fontFamily: fonts.italic, fontStyle: 'italic', fontSize: 16, color: colors.textMid },
  next: { fontSize: 13.5, color: colors.textDim, marginTop: 12, lineHeight: 20 },
  nextName: { color: colors.textSoft, fontWeight: '600' },

  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 11 },
  divided: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.cardBorder },
  rowToday: { borderLeftWidth: 2, borderLeftColor: colors.gold, paddingLeft: 10, marginLeft: -12 },
  // The date over its Coptic date, so the day's name gets the rest of a phone's width.
  when: { width: 82, paddingTop: 1 },
  date: { fontSize: 13, color: colors.textMid, fontVariant: ['tabular-nums'] },
  datePast: { fontSize: 13, color: colors.textDim, fontVariant: ['tabular-nums'] },
  coptic: { fontFamily: fonts.italic, fontStyle: 'italic', fontSize: 15.5, color: colors.textMid, marginTop: 1 },
  copticPast: { fontFamily: fonts.italic, fontStyle: 'italic', fontSize: 15.5, color: colors.textDim, marginTop: 1 },
  main: { flex: 1 },
  name: { fontSize: 15, fontWeight: '600', color: colors.text },
  nameMajor: { fontSize: 15, fontWeight: '700', color: colors.gold },
  namePast: { fontSize: 15, fontWeight: '600', color: colors.textMid },
  meta: { fontSize: 12.5, color: colors.textDim, marginTop: 2, lineHeight: 18 },
  kind: { fontSize: 10.5, fontWeight: '700', letterSpacing: 1.2, color: colors.textDim },

  source: { fontSize: 12.5, color: colors.textDim, lineHeight: 18, marginTop: 12 },
  link: { color: colors.gold, textDecorationLine: 'underline' },
});
