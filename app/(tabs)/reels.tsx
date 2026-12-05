import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, useWindowDimensions, View, ViewToken } from 'react-native';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { useIsFocused } from '@react-navigation/native';
import { useFonts, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { Inter_400Regular, Inter_600SemiBold } from '@expo-google-fonts/inter';
import type { VideoPlayer } from 'expo-video';
import { ReelItem } from '../../components/reels/ReelItem';
import { SourcesSheet } from '../../components/reels/SourcesSheet';
import { fetchReels, loadPrefs, savePrefs, Reel, ReelPrefs } from '../../lib/reels';

export default function ReelsScreen() {
  useFonts({ Poppins_700Bold, Inter_400Regular, Inter_600SemiBold });
  const focused = useIsFocused();
  const [reels, setReels] = useState<Reel[]>([]);
  const [prefs, setPrefs] = useState<ReelPrefs>({});
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const win = useWindowDimensions();
  const tabBar = useBottomTabBarHeight();
  // Page height = the space above the tab bar; onLayout refines it once the view is measured.
  const [measured, setMeasured] = useState(0);
  const height = measured || Math.round(win.height - tabBar);
  const [active, setActive] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [time, setTime] = useState(0);
  const player = useRef<VideoPlayer | null>(null);
  const list = useRef<FlatList<Reel>>(null);

  const load = useCallback(async () => {
    try {
      const list = await fetchReels();
      setReels(list);
      setStatus('ready');
      setError('');
    } catch (e: any) {
      setError(e?.message ?? String(e));
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
    loadPrefs().then(setPrefs);
  }, [load]);

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const toggle = (id: string, key: 'liked' | 'saved') => {
    setPrefs((p) => {
      const next = { ...p, [id]: { ...p[id], [key]: !p[id]?.[key] } };
      savePrefs(next);
      return next;
    });
  };

  const onViewable = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    const v = viewableItems.find((x) => x.isViewable);
    if (v?.index != null) {
      setActive(v.index);
      setTime(0);
    }
  }).current;

  if (status !== 'ready' || reels.length === 0) {
    return (
      <View style={styles.center}>
        <StatusBar style="light" />
        {status === 'loading' ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Text style={styles.emptyTitle}>{status === 'error' ? "Couldn't load reels" : 'No reels yet'}</Text>
            <Text style={styles.emptyText}>
              {status === 'error' ? error : 'Publish one from the KnowledgeBytes Studio, then tap Try again.'}
            </Text>
            <Pressable style={styles.retry} onPress={() => { setStatus('loading'); load(); }}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </>
        )}
      </View>
    );
  }

  const current = reels[active] ?? null;

  return (
    <View style={styles.root} onLayout={(e) => setMeasured(Math.round(e.nativeEvent.layout.height))}>
      <StatusBar style="light" />
      {height > 0 ? (
        <FlatList
          ref={list}
          data={reels}
          keyExtractor={(r) => r.id}
          renderItem={({ item, index }) => (
            <ReelItem
              reel={item}
              height={height}
              active={focused && !sheetOpen ? index === active : false}
              liked={!!prefs[item.id]?.liked}
              saved={!!prefs[item.id]?.saved}
              bottomInset={0}
              onToggle={(k) => toggle(item.id, k)}
              onOpenSources={() => setSheetOpen(true)}
              onActivePlayer={(p) => (player.current = p)}
              onTime={setTime}
              onNextPart={
                item.series && reels[index + 1]?.series?.id === item.series.id
                  ? () => list.current?.scrollToIndex({ index: index + 1, animated: true })
                  : undefined
              }
            />
          )}
          pagingEnabled
          snapToInterval={height}
          decelerationRate="fast"
          showsVerticalScrollIndicator={false}
          getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
          onViewableItemsChanged={onViewable}
          viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
          windowSize={3}
          initialNumToRender={2}
          maxToRenderPerBatch={2}
          removeClippedSubviews
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor="#fff" colors={['#4F46E5']} />}
        />
      ) : null}

      <SourcesSheet
        reel={current}
        visible={sheetOpen}
        currentTime={time}
        bottomInset={0}
        onClose={() => setSheetOpen(false)}
        onSeek={(sec) => {
          if (player.current) player.current.currentTime = sec;
          setTime(sec);
          setSheetOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#05070B' },
  center: { flex: 1, backgroundColor: '#05070B', alignItems: 'center', justifyContent: 'center', padding: 32, gap: 10 },
  emptyTitle: { fontFamily: 'Poppins_700Bold', fontSize: 20, color: '#EEF2F8' },
  emptyText: { fontFamily: 'Inter_400Regular', fontSize: 14, color: '#8D97A8', textAlign: 'center' },
  retry: { marginTop: 8, backgroundColor: '#4F46E5', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 24 },
  retryText: { fontFamily: 'Inter_600SemiBold', color: '#fff' },
});
