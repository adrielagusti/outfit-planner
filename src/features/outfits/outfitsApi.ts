import { supabase } from '../../lib/supabase';
import type { Occasion, Outfit, Rating, WeatherSnapshot, WearLogEntry } from '../../domain/types';
import { comboKey } from '../../engine';

function client() {
  if (!supabase) throw new Error('Supabase is not configured');
  return supabase;
}

const todayIso = () => new Date().toISOString().slice(0, 10);

function daysBetween(isoDate: string, nowIso: string): number {
  const a = new Date(isoDate + 'T00:00:00Z').getTime();
  const b = new Date(nowIso + 'T00:00:00Z').getTime();
  return Math.max(0, Math.round((b - a) / (24 * 60 * 60 * 1000)));
}

export async function loadFeedbackAndHistory(accessoryIds?: ReadonlySet<string>): Promise<{
  comboRatings: Record<string, Rating>;
  daysSinceWorn: Record<string, number>;
  recentWears: WearLogEntry[];
}> {
  const c = client();
  const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const [outfitsRes, logRes] = await Promise.all([
    c.from('outfits').select('item_ids, rating').order('created_at', { ascending: false }).limit(200),
    c.from('wear_log').select('*').gte('worn_on', since).order('worn_on', { ascending: false }).limit(30),
  ]);

  if (outfitsRes.error) throw outfitsRes.error;
  if (logRes.error) throw logRes.error;

  const comboRatings: Record<string, Rating> = {};
  for (const row of outfitsRes.data as { item_ids: string[]; rating: number }[]) {
    const main = accessoryIds ? row.item_ids.filter((id) => !accessoryIds.has(id)) : row.item_ids.slice(0, 3);
    const key = [...main].sort().join('|');
    if (!(key in comboRatings)) comboRatings[key] = row.rating as Rating;
  }

  const now = todayIso();
  const daysSinceWorn: Record<string, number> = {};
  const recentWears: WearLogEntry[] = (logRes.data as {
    id: string;
    outfit_id: string | null;
    item_ids: string[];
    occasion: string;
    worn_on: string;
    weather_snapshot: WeatherSnapshot | null;
    notes: string | null;
    created_at: string;
  }[]).map((r) => {
    const diff = daysBetween(r.worn_on, now);
    for (const id of r.item_ids) {
      if (daysSinceWorn[id] === undefined || diff < daysSinceWorn[id]!) {
        daysSinceWorn[id] = diff;
      }
    }
    return {
      id: r.id,
      outfitId: r.outfit_id,
      itemIds: r.item_ids,
      occasion: r.occasion as Occasion,
      wornOn: r.worn_on,
      weatherSnapshot: r.weather_snapshot,
      notes: r.notes,
      createdAt: r.created_at,
    };
  });

  return { comboRatings, daysSinceWorn, recentWears };
}

function outfitItemIds(outfit: Outfit): string[] {
  return [
    outfit.top.id,
    outfit.bottom.id,
    ...(outfit.outerwear ? [outfit.outerwear.id] : []),
    outfit.shoes.id,
    ...outfit.accessories.map((a) => a.id),
  ];
}

export async function rateOutfit(outfit: Outfit, occasion: Occasion, score: number, rating: Rating) {
  const { error } = await client().from('outfits').insert({
    item_ids: outfitItemIds(outfit),
    occasion,
    score,
    rating,
  });
  if (error) throw error;
}

export async function logWornOutfit(outfit: Outfit, occasion: Occasion, weather: WeatherSnapshot | null) {
  const { error } = await client().from('wear_log').insert({
    item_ids: outfitItemIds(outfit),
    occasion,
    worn_on: todayIso(),
    weather_snapshot: weather,
  });
  if (error) throw error;
  return comboKey(outfit);
}
