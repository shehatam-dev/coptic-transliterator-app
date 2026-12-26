import * as Linking from 'expo-linking';
import { useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { PageMeta } from '@/components/PageMeta';
import { PressableScale } from '@/components/PressableScale';
import { Card, Screen } from '@/components/Screen';
import { ORDER_URL, hasOtherScript, lettersOf, nameInCoptic, soundNotes, type NameEntry } from '@/lib/names';
import { canShareCard, canShareFiles, prepareShareCard, shareNameCard, type BySound, type ShareOutcome } from '@/lib/shareCard';
import { colors, fonts, radius } from '@/lib/theme';

// In development the list's unchecked spellings show too, marked as unchecked,
// so they can be looked at before they are checked against the church's texts. The
// published build never shows one (and hides this tab until the list is
// reviewed: see listReviewed and the tabs layout).
const SHOW_UNCHECKED = __DEV__;

const EXAMPLES = ['Mina', 'Demiana', 'Kirollos', 'Mariam', 'Olivia'];

const SHARE_TEXT: Record<ShareOutcome, string> = {
  shared: 'Shared.',
  downloaded: 'Your card is ready as a download.',
  cancelled: '',
  failed: 'Couldn’t make the card. Check your connection and try again.',
};

function warmUp() {
  // Fonts and the cross start loading as soon as there is a name, so Share has nothing left to fetch.
  if (Platform.OS === 'web') prepareShareCard()?.catch(() => {});
}

function openOrder(url: string) {
  // On web, Linking.openURL replaces the page itself, which would take the installed app away to Etsy.
  if (Platform.OS === 'web') window.open(url, '_blank', 'noopener');
  else Linking.openURL(url);
}

export default function NamesScreen() {
  const [input, setInput] = useState('');
  const type = (text: string) => {
    setInput(text);
    if (text.trim()) warmUp();
  };
  const parts = useMemo(() => nameInCoptic(input, SHOW_UNCHECKED), [input]);
  const coptic = parts.map((p) => p.coptic).join(' ');
  const latin = parts.map((p) => p.input).join(' ');
  const soundCount = parts.filter((p) => !p.entry).length;
  const bySound: BySound = soundCount === 0 ? 'none' : soundCount === parts.length ? 'all' : 'some';
  const otherScript = hasOtherScript(input);

  // The share result belongs to the name it was made for; typing clears it by derivation.
  const [shared, setShared] = useState<{ outcome: ShareOutcome | 'working'; forName: string } | null>(null);
  const shareState = shared && shared.forName === latin ? shared.outcome : null;
  const showShare = Platform.OS === 'web' && canShareCard();
  const shareLabel = shareState === 'working' ? 'Making the card…' : canShareFiles() ? 'Share my name' : 'Download my card';

  const share = async () => {
    const forName = latin;
    setShared({ outcome: 'working', forName });
    const outcome = await shareNameCard(coptic, latin, bySound);
    setShared((cur) => (cur?.forName === forName ? { outcome, forName } : cur));
  };

  const single = parts.length === 1 ? parts[0] : null;
  const notes = soundNotes(parts.filter((p) => !p.entry).map((p) => p.coptic).join(' '));
  const sources = [...new Set(parts.map((p) => p.entry).filter((e): e is NameEntry => e !== null))];

  return (
    <Screen title="Names">
      <PageMeta
        title="Your name in Coptic letters · Coptic Transliterator"
        description="Type a name and see it written in Coptic letters, with the names on the church’s list spelled as church texts write them. Share it as a card. Free, no account."
        path="/names"
      />
      <Card title="Your name">
        <TextInput
          style={s.input}
          value={input}
          onChangeText={type}
          placeholder="Type a name in English letters"
          placeholderTextColor={colors.textDim}
          autoCorrect={false}
          autoCapitalize="words"
          maxLength={40}
          accessibilityLabel="Name to write in Coptic"
        />
        {otherScript && (
          <Text style={s.hint}>Only English letters can be spelled here. Type the name the way you write it in English.</Text>
        )}
        {parts.length === 0 && !otherScript && (
          <View style={s.examples}>
            {EXAMPLES.map((n) => (
              <PressableScale key={n} onPress={() => type(n)} style={s.chip}>
                <Text style={s.chipLabel}>{n}</Text>
              </PressableScale>
            ))}
          </View>
        )}
      </Card>

      {parts.length > 0 && (
        <Card>
          <Text style={s.coptic} selectable accessibilityLabel={`${latin} in Coptic letters`}>
            {coptic}
          </Text>
          <Text style={s.latin}>{latin.toUpperCase()}</Text>

          <View style={s.badges}>
            {parts.map((p, i) => {
              const who = single ? '' : `${p.input}: `;
              if (!p.entry) {
                return (
                  <View key={i} style={[s.badge, s.badgeSound]}>
                    <Text style={[s.badgeText, { color: colors.amber }]}>{who}Spelled by sound</Text>
                  </View>
                );
              }
              if (p.entry.checked && p.entry.basis === 'greek') {
                return (
                  <View key={i} style={[s.badge, s.badgeGreek]}>
                    <Text style={[s.badgeText, { color: colors.blue }]}>
                      {who}From the Greek · {p.entry.for}
                    </Text>
                  </View>
                );
              }
              return p.entry.checked ? (
                <View key={i} style={[s.badge, s.badgeChurch]}>
                  <Text style={[s.badgeText, { color: colors.green }]}>
                    ✓ {who}Church spelling · {p.entry.for}
                  </Text>
                </View>
              ) : (
                <View key={i} style={[s.badge, s.badgeSound]}>
                  <Text style={[s.badgeText, { color: colors.amber }]}>
                    {who}From the list, not yet checked · {p.entry.for}
                  </Text>
                </View>
              );
            })}
          </View>

          <Text style={s.subLabel}>Letter by letter</Text>
          <View style={s.letters}>
            {lettersOf(coptic).map((l, i) => (
              <View key={i} style={s.letter}>
                <Text style={s.letterGlyph}>{l.letter}</Text>
                <Text style={s.letterName}>{l.name}</Text>
              </View>
            ))}
          </View>

          {notes.map((n) => (
            <Text key={n} style={s.note}>
              {n}
            </Text>
          ))}
          {sources.map((e) => (
            <Text key={e.name} style={s.source}>
              {e.name}: {e.source}
            </Text>
          ))}

          {(showShare || ORDER_URL) && (
            <View style={s.actions}>
              {showShare && (
                <PressableScale
                  onPress={share}
                  disabled={shareState === 'working'}
                  style={s.shareButton}
                  accessibilityLabel={shareLabel}>
                  <Icon name="share" size={16} color={colors.onGold} />
                  <Text style={s.shareLabel}>{shareLabel}</Text>
                </PressableScale>
              )}
              {ORDER_URL && (
                <Pressable
                  onPress={() => openOrder(ORDER_URL!)}
                  accessibilityRole="link"
                  accessibilityLabel="Order it printed, opens Nayrouz Studio on Etsy"
                  style={s.orderLink}>
                  <Text style={s.orderLabel}>Order it printed on Etsy ›</Text>
                </Pressable>
              )}
            </View>
          )}
          {shareState && shareState !== 'working' && SHARE_TEXT[shareState] ? (
            <Text style={[s.note, shareState === 'failed' && { color: colors.amber }]}>{SHARE_TEXT[shareState]}</Text>
          ) : null}
        </Card>
      )}

      <Card title="About these spellings">
        <Text style={s.about}>
          A saint’s or Bible name is written the way the church’s own books spell it: the Midnight Psalmody’s
          Commemoration of the Saints and the Coptic New Testament. A few names no church text spells follow their Greek
          spelling, and say so. Any other name is spelled by sound, letter by letter, and says so.
        </Text>
        <Text style={[s.about, { marginTop: 8 }]}>The Names tab and its share card are made by Nayrouz Studio.</Text>
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  input: { width: '100%', backgroundColor: colors.inputBg, color: colors.text, paddingHorizontal: 14, paddingVertical: 12, borderRadius: radius.control, borderWidth: 1, borderColor: colors.inputBorder, fontSize: 18 },
  hint: { fontSize: 12.5, color: colors.amber, marginTop: 10, lineHeight: 18 },
  examples: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  chip: { paddingVertical: 6, paddingHorizontal: 13, borderRadius: radius.control, borderWidth: 1, borderColor: colors.inputBorder },
  chipLabel: { fontSize: 12.5, fontWeight: '600', color: colors.textMid },

  coptic: { fontFamily: fonts.coptic, fontSize: 64, lineHeight: 84, color: colors.text, textAlign: 'center', width: '100%' },
  latin: { fontFamily: fonts.card, fontSize: 16, fontWeight: '700', letterSpacing: 6, color: colors.gold, textAlign: 'center', width: '100%', marginTop: 2, marginBottom: 16 },

  badges: { alignItems: 'center', gap: 6, marginBottom: 18, width: '100%' },
  badge: { borderRadius: radius.control, paddingVertical: 6, paddingHorizontal: 12, borderWidth: 1 },
  badgeChurch: { backgroundColor: 'rgba(143, 214, 168, 0.10)', borderColor: 'rgba(143, 214, 168, 0.40)' },
  badgeSound: { backgroundColor: 'rgba(242, 182, 90, 0.10)', borderColor: 'rgba(242, 182, 90, 0.40)' },
  badgeGreek: { backgroundColor: 'rgba(183, 196, 255, 0.10)', borderColor: 'rgba(183, 196, 255, 0.40)' },
  badgeText: { fontSize: 12.5, fontWeight: '600', textAlign: 'center' },

  subLabel: { fontSize: 14, fontWeight: '600', color: colors.gold, marginBottom: 10, textAlign: 'center', width: '100%' },
  letters: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center', width: '100%' },
  letter: { minWidth: 46, alignItems: 'center', paddingVertical: 7, paddingHorizontal: 4, borderRadius: radius.control, backgroundColor: colors.inputBg, borderWidth: 1, borderColor: colors.cardBorder },
  letterGlyph: { fontFamily: fonts.coptic, fontSize: 23, color: colors.text },
  letterName: { fontSize: 10, color: colors.textDim, marginTop: 1 },

  note: { fontSize: 12.5, color: colors.textMid, textAlign: 'center', marginTop: 12, lineHeight: 18, width: '100%' },
  source: { fontSize: 11, color: colors.textDim, textAlign: 'center', marginTop: 8, width: '100%' },

  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 14, marginTop: 20, width: '100%' },
  shareButton: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 22, borderRadius: radius.control, backgroundColor: colors.gold },
  shareLabel: { fontSize: 15, fontWeight: '700', color: colors.onGold },
  orderLink: { paddingVertical: 8, paddingHorizontal: 4 },
  orderLabel: { fontSize: 13, fontWeight: '600', color: colors.textMid, textDecorationLine: 'underline' },

  about: { fontSize: 13, color: colors.textMid, lineHeight: 19 },
});
