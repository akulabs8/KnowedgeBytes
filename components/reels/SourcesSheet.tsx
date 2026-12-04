import React, { useEffect, useRef } from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { Reel, quoteCount } from '../../lib/reels';

const fmt = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

type Props = {
  reel: Reel | null;
  visible: boolean;
  currentTime: number;
  bottomInset: number;
  onClose: () => void;
  onSeek: (sec: number) => void;
};

/** "Where this comes from": each scene's narration beside the verbatim source quotes, synced to playback. */
export function SourcesSheet({ reel, visible, currentTime, bottomInset, onClose, onSeek }: Props) {
  const scroll = useRef<ScrollView>(null);
  const offsets = useRef<number[]>([]);
  const current = reel ? reel.scenes.findIndex((s) => currentTime >= s.start && currentTime < s.end) : -1;

  useEffect(() => {
    if (visible && current >= 0 && offsets.current[current] != null) {
      scroll.current?.scrollTo({ y: Math.max(0, offsets.current[current] - 8), animated: true });
    }
  }, [current, visible]);

  if (!reel) return null;
  const n = quoteCount(reel);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Close sources" />
      <View style={[styles.sheet, { paddingBottom: 16 + bottomInset }]}>
        <View style={styles.grip} />
        <View style={styles.head}>
          <Text style={styles.h}>Where this comes from</Text>
          <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="Close">
            <FontAwesome name="close" size={20} color="#8D97A8" />
          </Pressable>
        </View>

        <View style={styles.ok}>
          <FontAwesome name="check" size={14} color="#34D399" />
          <Text style={styles.okText}>
            {reel.quotesChecked != null
              ? `${reel.quotesFound} of ${reel.quotesChecked} quotes found word for word in the source`
              : `${n} quotes from the source`}
          </Text>
        </View>

        <ScrollView ref={scroll} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingBottom: 8 }}>
          {reel.scenes.map((s, k) => (
            <Pressable
              key={k}
              onLayout={(e) => (offsets.current[k] = e.nativeEvent.layout.y)}
              onPress={() => onSeek(s.start + 0.05)}
              style={[styles.scene, k === current && { borderColor: reel.accent, backgroundColor: '#141B27' }]}
            >
              <Text style={styles.time}>{fmt(s.start)}</Text>
              <View style={{ flex: 1, gap: 8 }}>
                <Text style={styles.said}>“{s.narration}”</Text>
                {s.quotes?.length ? (
                  s.quotes.map((q, i) => (
                    <View key={i} style={[styles.quote, { borderLeftColor: reel.accent }]}>
                      <Text style={styles.quoteText}>{q}</Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.none}>No factual claim in this scene.</Text>
                )}
              </View>
            </Pressable>
          ))}
        </ScrollView>

        {reel.sourceUrl ? (
          <Pressable onPress={() => Linking.openURL(reel.sourceUrl!)} style={styles.orig}>
            <Text style={[styles.origText, { color: reel.accent }]}>Read the original on {reel.sourceLabel} ↗</Text>
          </Pressable>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, maxHeight: '78%', backgroundColor: '#0F141D', borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingHorizontal: 16, paddingTop: 8, gap: 12, borderWidth: 1, borderColor: '#1D2533' },
  grip: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: '#2A3342' },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  h: { fontFamily: 'Poppins_700Bold', fontSize: 18, color: '#EEF2F8' },
  ok: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: 'rgba(52,211,153,0.1)', borderColor: 'rgba(52,211,153,0.3)', borderWidth: 1, borderRadius: 10, padding: 10 },
  okText: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 13, color: '#CFE9D9' },
  scene: { flexDirection: 'row', gap: 10, padding: 10, borderRadius: 12, borderWidth: 1, borderColor: 'transparent' },
  time: { width: 34, fontFamily: 'Inter_400Regular', fontSize: 12, color: '#8D97A8', paddingTop: 2 },
  said: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20, color: '#C9D1DE' },
  quote: { borderLeftWidth: 3, backgroundColor: 'rgba(255,255,255,0.04)', paddingHorizontal: 10, paddingVertical: 6, borderTopRightRadius: 8, borderBottomRightRadius: 8 },
  quoteText: { fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20, color: '#EEF2F8' },
  none: { fontFamily: 'Inter_400Regular', fontSize: 12, color: '#8D97A8' },
  orig: { paddingVertical: 4 },
  origText: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
});
