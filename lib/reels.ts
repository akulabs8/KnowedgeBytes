// Reels data: published by the KnowledgeBytes Studio to Supabase (table `reels`, bucket `reels`).
// For local testing, set EXPO_PUBLIC_REELS_FEED_URL to a feed.json (e.g. served from your laptop)
// and the app reads that instead of Supabase.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../supabaseConfig';

export type ReelScene = { start: number; end: number; narration: string; quotes: string[] };

export type ReelSeries = { id: string; title: string; part: number; total: number };

export type Reel = {
  id: string;
  series: ReelSeries | null;
  title: string;
  topic: string | null;
  sourceLabel: string;
  sourceUrl: string | null;
  accent: string;
  duration: number;
  videoUrl: string;
  posterUrl: string | null;
  scenes: ReelScene[];
  quotesChecked: number | null;
  quotesFound: number | null;
};

const BUCKET = 'reels';
const FEED_URL = process.env.EXPO_PUBLIC_REELS_FEED_URL;

const publicUrl = (path: string | null) =>
  path ? supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl : null;

async function fromSupabase(): Promise<Reel[]> {
  const { data, error } = await supabase
    .from('reels')
    .select('*')
    .eq('published', true)
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((r: any) => ({
    id: r.id,
    series: r.series_id ? { id: r.series_id, title: r.series_title, part: r.series_part, total: r.series_total } : null,
    title: r.title,
    topic: r.topic,
    sourceLabel: r.source_label,
    sourceUrl: r.source_url,
    accent: r.accent || '#38BDF8',
    duration: r.duration_sec ?? 0,
    videoUrl: publicUrl(r.video_path)!,
    posterUrl: publicUrl(r.poster_path),
    scenes: r.scenes ?? [],
    quotesChecked: r.quotes_checked,
    quotesFound: r.quotes_found,
  }));
}

/** The web prototype's feed.json format: {reels: [{id, video, title, topic, accent, source, duration, checked, found, scenes}]} */
async function fromFeedUrl(url: string): Promise<Reel[]> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Feed returned ${res.status}`);
  const base = url.slice(0, url.lastIndexOf('/') + 1);
  const abs = (p?: string | null) => (!p ? null : /^https?:/.test(p) ? p : base + p);
  const json = await res.json();
  return (json.reels ?? []).map((r: any) => ({
    id: r.id,
    series: r.series ?? null,
    title: r.title,
    topic: r.topic ?? null,
    sourceLabel: r.source?.label ?? '',
    sourceUrl: r.source?.url ?? null,
    accent: r.accent || '#38BDF8',
    duration: r.duration ?? 0,
    videoUrl: abs(r.video)!,
    posterUrl: abs(r.poster),
    scenes: r.scenes ?? [],
    quotesChecked: r.checked ?? null,
    quotesFound: r.found ?? null,
  }));
}

/**
 * Keeps each series together and in part order, at the spot where its newest part
 * would appear, so swiping down after Part 1 lands on Part 2.
 */
export function groupSeries(list: Reel[]): Reel[] {
  const out: Reel[] = [];
  const placed = new Set<string>();
  for (const r of list) {
    if (!r.series) {
      out.push(r);
      continue;
    }
    if (placed.has(r.series.id)) continue;
    placed.add(r.series.id);
    out.push(...list.filter((x) => x.series?.id === r.series!.id).sort((a, b) => a.series!.part - b.series!.part));
  }
  return out;
}

export const fetchReels = async () => groupSeries(await (FEED_URL ? fromFeedUrl(FEED_URL) : fromSupabase()));

export const quoteCount = (r: Reel) => r.scenes.reduce((n, s) => n + (s.quotes?.length ?? 0), 0);

// ---- Likes and saves stay on the device for now ----

export type ReelPrefs = Record<string, { liked?: boolean; saved?: boolean }>;
const PREFS_KEY = 'kb.reels.prefs.v1';

export async function loadPrefs(): Promise<ReelPrefs> {
  try {
    return JSON.parse((await AsyncStorage.getItem(PREFS_KEY)) || '{}');
  } catch {
    return {};
  }
}

export async function savePrefs(prefs: ReelPrefs) {
  try {
    await AsyncStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Not fatal: prefs are a convenience.
  }
}
