import { useCallback, useEffect, useMemo, useState } from 'react';
import { OCCASIONS, type Occasion, type Outfit, type Rating, type WeatherSnapshot, type WearLogEntry } from '../../domain/types';
import { comboKey, rankOutfits } from '../../engine';
import { fetchWeather, getBrowserCoords, getCachedWeather } from '../../lib/weather';
import { formatError } from '../../lib/supabase';
import { useItems } from '../wardrobe/useItems';
import ItemThumb from '../wardrobe/ItemThumb';
import { loadFeedbackAndHistory, logWornOutfit, rateOutfit } from './outfitsApi';

const PAGE = 10;

const OCCASION_LABEL: Record<Occasion, string> = {
  gym: 'Gym',
  home: 'Home',
  casual: 'Casual',
  smart_casual: 'Smart casual',
  work: 'Work',
  date: 'Date',
  formal: 'Formal',
};

export default function OutfitsPage() {
  const { items, loading, error, urlFor } = useItems();
  const [occasion, setOccasion] = useState<Occasion>('casual');
  const [maxAccessories, setMaxAccessories] = useState(1);
  const [limit, setLimit] = useState(PAGE);

  const [weather, setWeather] = useState<WeatherSnapshot | null>(() => getCachedWeather());
  const [weatherBusy, setWeatherBusy] = useState(false);
  const [weatherNote, setWeatherNote] = useState<string | null>(null);

  const [comboRatings, setComboRatings] = useState<Record<string, Rating>>({});
  const [daysSinceWorn, setDaysSinceWorn] = useState<Record<string, number>>({});
  const [recentWears, setRecentWears] = useState<WearLogEntry[]>([]);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const accessoryIds = useMemo(
    () => new Set(items.filter((i) => i.slot === 'accessory').map((i) => i.id)),
    [items],
  );

  const refreshHistory = useCallback(async () => {
    try {
      const h = await loadFeedbackAndHistory(accessoryIds);
      setComboRatings(h.comboRatings);
      setDaysSinceWorn(h.daysSinceWorn);
      setRecentWears(h.recentWears);
    } catch {
      // Non-blocking if Phase 3 migration hasn't been pushed yet
    }
  }, [accessoryIds]);

  useEffect(() => {
    void refreshHistory();
  }, [refreshHistory]);

  async function detectWeather() {
    setWeatherBusy(true);
    setWeatherNote(null);
    try {
      const { lat, lon } = await getBrowserCoords();
      setWeather(await fetchWeather(lat, lon));
    } catch (e) {
      setWeatherNote(formatError(e));
    } finally {
      setWeatherBusy(false);
    }
  }

  async function onRate(outfit: Outfit, score: number, rating: Rating) {
    const key = comboKey(outfit);
    const next: Rating = comboRatings[key] === rating ? 0 : rating;
    setComboRatings((prev) => ({ ...prev, [key]: next }));
    try {
      await rateOutfit(outfit, occasion, score, next);
    } catch (e) {
      setActionMsg(formatError(e));
    }
  }

  async function onWearToday(outfit: Outfit) {
    const pieces = [
      outfit.top,
      outfit.bottom,
      ...(outfit.outerwear ? [outfit.outerwear] : []),
      outfit.shoes,
      ...outfit.accessories,
    ];
    setDaysSinceWorn((prev) => {
      const copy = { ...prev };
      for (const p of pieces) copy[p.id] = 0;
      return copy;
    });
    setActionMsg('Logged for today!');
    try {
      await logWornOutfit(outfit, occasion, weather);
      void refreshHistory();
    } catch (e) {
      setActionMsg(formatError(e));
    }
  }

  const result = useMemo(
    () =>
      rankOutfits(items, {
        occasion,
        weather,
        daysSinceWorn,
        comboRatings,
        settings: { maxAccessories },
        limit,
      }),
    [items, occasion, weather, daysSinceWorn, comboRatings, maxAccessories, limit],
  );

  const itemById = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);

  if (loading) return <p className="text-sm text-zinc-500">Loading…</p>;
  if (error) return <p className="text-sm text-red-400">{error}</p>;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-zinc-900/50 px-3 py-2 text-xs">
        <div className="flex min-w-0 items-center gap-2">
          <span className="font-medium text-zinc-200">
            {weather ? `${weather.tempC}°C${weather.label ? ` · ${weather.label}` : ''}` : 'Weather off'}
          </span>
          <button
            type="button"
            disabled={weatherBusy}
            onClick={() => void detectWeather()}
            className="shrink-0 rounded border border-zinc-700 px-2 py-0.5 text-[11px] text-zinc-300 disabled:opacity-50"
          >
            {weatherBusy ? '…' : '📍 Sync'}
          </button>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setWeather((w) => ({ tempC: (w?.tempC ?? 20) - 2, label: 'Manual' }))}
            className="rounded border border-zinc-700 px-2 py-0.5 text-zinc-300"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => setWeather((w) => ({ tempC: (w?.tempC ?? 20) + 2, label: 'Manual' }))}
            className="rounded border border-zinc-700 px-2 py-0.5 text-zinc-300"
          >
            +
          </button>
          {weather && (
            <button type="button" onClick={() => setWeather(null)} className="ml-1 px-1 text-zinc-500">
              ✕
            </button>
          )}
        </div>
      </div>
      {weatherNote && <p className="text-xs text-amber-300">{weatherNote}</p>}

      <div className="flex flex-wrap gap-1.5">
        {OCCASIONS.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => { setOccasion(o); setLimit(PAGE); }}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              occasion === o
                ? 'border-white bg-white text-zinc-900'
                : 'border-zinc-700 text-zinc-300'
            }`}
          >
            {OCCASION_LABEL[o]}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between text-xs text-zinc-400">
        <span>
          {result.passedHardRules.toLocaleString()} valid of {result.totalCandidates.toLocaleString()} combos
        </span>
        <label className="flex items-center gap-1.5">
          Accessories
          <select
            value={maxAccessories}
            onChange={(e) => { setMaxAccessories(Number(e.target.value)); setLimit(PAGE); }}
            className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-zinc-200"
          >
            {[0, 1, 2, 3].map((n) => <option key={n} value={n}>≤ {n}</option>)}
          </select>
        </label>
      </div>

      {actionMsg && <p className="text-xs text-emerald-400">{actionMsg}</p>}

      {result.totalCandidates === 0 ? (
        <p className="text-sm text-zinc-500">Add at least one available top, bottom and pair of shoes.</p>
      ) : result.passedHardRules === 0 ? (
        <p className="text-sm text-amber-300">
          No combinations passed the style rules (formality spread ≤ 1 and ≤ 1 patterned piece).
        </p>
      ) : null}

      <ul className="space-y-3">
        {result.outfits.map(({ outfit, score, breakdown }) => {
          const pieces = [
            outfit.top,
            outfit.bottom,
            ...(outfit.outerwear ? [outfit.outerwear] : []),
            outfit.shoes,
            ...outfit.accessories,
          ];
          const key = comboKey(outfit);
          const rating = comboRatings[key] ?? 0;
          return (
            <li key={pieces.map((p) => p.id).join('-')} className="space-y-2.5 rounded-xl border border-zinc-800 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 whitespace-nowrap rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-white">
                  Score {score}
                </span>
                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => void onRate(outfit, score, 1)}
                    className={`rounded-lg border px-2 py-0.5 ${rating === 1 ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300' : 'border-zinc-700 text-zinc-400'}`}
                  >
                    👍
                  </button>
                  <button
                    type="button"
                    onClick={() => void onRate(outfit, score, -1)}
                    className={`rounded-lg border px-2 py-0.5 ${rating === -1 ? 'border-red-500 bg-red-500/20 text-red-300' : 'border-zinc-700 text-zinc-400'}`}
                  >
                    👎
                  </button>
                  <button
                    type="button"
                    onClick={() => void onWearToday(outfit)}
                    className="rounded-lg border border-zinc-700 px-2.5 py-0.5 text-zinc-200 hover:border-zinc-500"
                  >
                    👕 Worn
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {pieces.map((p) => (
                  <div key={p.id}>
                    <ItemThumb item={p} url={urlFor(p)} />
                    <span className="mt-1 block truncate text-[11px] text-zinc-300">{p.name}</span>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-x-2.5 gap-y-1 text-[11px] text-zinc-500">
                {breakdown.map((b) => (
                  <span key={b.id}>
                    {b.label} <span className="text-zinc-400">{Math.round(b.score * 100)}%</span>
                  </span>
                ))}
              </div>
            </li>
          );
        })}
      </ul>

      {result.outfits.length < result.passedHardRules && (
        <button
          onClick={() => setLimit((l) => l + PAGE)}
          className="w-full rounded-lg border border-zinc-700 py-2 text-sm text-zinc-300"
        >
          Show more
        </button>
      )}

      {recentWears.length > 0 && (
        <div className="space-y-2 border-t border-zinc-800 pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Recently worn</h3>
          <ul className="space-y-1.5 text-xs text-zinc-400">
            {recentWears.slice(0, 5).map((w) => (
              <li key={w.id} className="flex justify-between gap-2 rounded-lg border border-zinc-800/70 px-2.5 py-1.5">
                <span className="truncate text-zinc-300">
                  {w.itemIds.map((id) => itemById.get(id)?.name ?? 'Item').join(' · ')}
                </span>
                <span className="shrink-0 text-zinc-500">
                  {w.wornOn}{w.weatherSnapshot ? ` · ${w.weatherSnapshot.tempC}°C` : ''}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
