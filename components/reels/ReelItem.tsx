import React, { useEffect, useState } from 'react';
import { Linking, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { useEventListener } from 'expo';
import { useVideoPlayer, VideoPlayer, VideoView } from 'expo-video';
import { Image } from 'expo-image';
import { FontAwesome } from '@expo/vector-icons';
import { Reel, quoteCount } from '../../lib/reels';

type Props = {
  reel: Reel;
  height: number;
  active: boolean; // the page on screen, while the Reels tab is focused
  liked: boolean;
  saved: boolean;
  bottomInset: number;
  onToggle: (key: 'liked' | 'saved') => void;
  onOpenSources: () => void;
  onActivePlayer: (player: VideoPlayer) => void;
  onTime: (sec: number) => void;
  onNextPart?: () => void; // set when the next part of this reel's series is in the feed
};

export function ReelItem({ reel, height, active, liked, saved, bottomInset, onToggle, onOpenSources, onActivePlayer, onTime, onNextPart }: Props) {
  const player = useVideoPlayer(reel.videoUrl, (p) => {
    p.loop = true;
    p.timeUpdateEventInterval = 0.25;
  });
  const [progress, setProgress] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  // Show the poster frame until the video can play, so a swipe never lands on a black screen.
  const [ready, setReady] = useState(player.status === 'readyToPlay');
  useEventListener(player, 'statusChange', ({ status }) => {
    if (status === 'readyToPlay') setReady(true);
  });

  // Only the page on screen plays; neighbours stay loaded and paused so a swipe starts instantly.
  useEffect(() => {
    if (active && !userPaused) player.play();
    else player.pause();
  }, [active, userPaused, player]);

  useEffect(() => {
    if (!active) {
      setUserPaused(false);
      player.currentTime = 0;
      setProgress(0);
    }
    if (active) onActivePlayer(player);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, player]);

  useEventListener(player, 'timeUpdate', ({ currentTime }) => {
    if (!active) return;
    const d = player.duration || reel.duration || 1;
    setProgress(Math.min(1, currentTime / d));
    onTime(currentTime);
  });

  const share = () =>
    Share.share({ message: `${reel.title}\n${reel.sourceUrl ?? ''}`.trim() }).catch(() => {});

  return (
    <View style={[styles.page, { height }]}>
      <VideoView
        player={player}
        style={[styles.video, { height }]}
        contentFit="cover"
        nativeControls={false}
        surfaceType="textureView"
        allowsPictureInPicture={false}
      />
      {!ready && reel.posterUrl ? (
        <Image source={{ uri: reel.posterUrl }} style={[styles.video, { height }]} contentFit="cover" transition={150} />
      ) : null}

      {/* Tap anywhere on the video to pause or resume. */}
      <Pressable style={StyleSheet.absoluteFill} onPress={() => setUserPaused((p) => !p)} accessibilityLabel={userPaused ? 'Play' : 'Pause'}>
        {userPaused ? (
          <View style={styles.pausedWrap}>
            <View style={styles.pausedBadge}>
              <FontAwesome name="play" size={30} color="#fff" style={{ marginLeft: 6 }} />
            </View>
          </View>
        ) : null}
      </Pressable>

      <View pointerEvents="none" style={styles.shade} />

      <View style={[styles.meta, { bottom: 18 + bottomInset }]}>
        {reel.series ? (
          <View style={styles.seriesRow}>
            <View style={[styles.partChip, { backgroundColor: reel.accent }]}>
              <Text style={styles.partText}>
                PART {reel.series.part}/{reel.series.total}
              </Text>
            </View>
            <Text style={styles.seriesTitle} numberOfLines={1}>
              {reel.series.title}
            </Text>
          </View>
        ) : reel.topic ? (
          <View style={[styles.topic, { backgroundColor: reel.accent + '33' }]}>
            <Text style={[styles.topicText, { color: reel.accent }]}>{reel.topic}</Text>
          </View>
        ) : null}
        <Text style={styles.title} numberOfLines={2}>
          {reel.title}
        </Text>
        {reel.sourceUrl ? (
          <Pressable onPress={() => Linking.openURL(reel.sourceUrl!)} hitSlop={8}>
            <Text style={styles.source}>Source: {reel.sourceLabel} ↗</Text>
          </Pressable>
        ) : (
          <Text style={styles.source}>Source: {reel.sourceLabel}</Text>
        )}
      </View>

      <View style={[styles.rail, { bottom: 70 + bottomInset }]}>
        <RailButton icon={liked ? 'heart' : 'heart-o'} label={liked ? 'Liked' : 'Like'} color={liked ? reel.accent : '#fff'} onPress={() => onToggle('liked')} />
        <RailButton icon={saved ? 'bookmark' : 'bookmark-o'} label={saved ? 'Saved' : 'Save'} color={saved ? reel.accent : '#fff'} onPress={() => onToggle('saved')} />
        <RailButton icon="book" label={`${quoteCount(reel)} quotes`} onPress={onOpenSources} />
        <RailButton icon="share" label="Share" onPress={share} />
        {onNextPart ? <RailButton icon="forward" label="Next part" color={reel.accent} onPress={onNextPart} /> : null}
      </View>

      <View style={[styles.bar, { bottom: bottomInset }]}>
        <View style={{ width: `${progress * 100}%`, height: '100%', backgroundColor: reel.accent }} />
      </View>
    </View>
  );
}

function RailButton({ icon, label, color = '#fff', onPress }: { icon: any; label: string; color?: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.rb} hitSlop={6} accessibilityRole="button" accessibilityLabel={label}>
      <View style={styles.rbIcon}>
        <FontAwesome name={icon} size={22} color={color} />
      </View>
      <Text style={styles.rbText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { width: '100%', backgroundColor: '#05070B', overflow: 'hidden' },
  video: { position: 'absolute', top: 0, left: 0, width: '100%' },
  // Gradient needs the new architecture (enabled in app.json); elsewhere it is simply absent.
  shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '38%', experimental_backgroundImage: 'linear-gradient(transparent, rgba(0,0,0,0.8))' } as any,
  meta: { position: 'absolute', left: 16, right: 84, gap: 6 },
  topic: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  topicText: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  title: { fontFamily: 'Poppins_700Bold', fontSize: 18, lineHeight: 23, color: '#fff' },
  source: { fontFamily: 'Inter_400Regular', fontSize: 13, color: '#C9D1DE' },
  rail: { position: 'absolute', right: 8, alignItems: 'center', gap: 16 },
  rb: { width: 64, alignItems: 'center', gap: 4 },
  rbIcon: { width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' },
  rbText: { fontFamily: 'Inter_600SemiBold', fontSize: 11, color: '#fff', textShadowColor: '#000', textShadowRadius: 3 },
  pausedWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pausedBadge: { width: 78, height: 78, borderRadius: 39, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  seriesRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  partChip: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  partText: { fontFamily: 'Inter_600SemiBold', fontSize: 11, color: '#05070B', letterSpacing: 0.5 },
  seriesTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 13, color: '#E6EDF7', flexShrink: 1 },
  bar: { position: 'absolute', left: 0, right: 0, height: 3, backgroundColor: 'rgba(255,255,255,0.15)' },
});
