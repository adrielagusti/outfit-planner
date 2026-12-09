import { useMemo, useState } from 'react';
import { OCCASIONS, type Occasion } from '../../domain/types';
import { rankOutfits } from '../../engine';
import { useItems } from '../wardrobe/useItems';
import ItemThumb from '../wardrobe/ItemThumb';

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

  const result = useMemo(
    () => rankOutfits(items, { occasion, settings: { maxAccessories }, limit }),
    [items, occasion, maxAccessories, limit],
  );

  if (loading) return <p className="text-sm text-zinc-500">Loading…</p>;
  if (error) return <p className="text-sm text-red-400">{error}</p>;

  return (
    <section className="space-y-4">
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
            {[0, 1, 2].map((n) => <option key={n} value={n}>≤ {n}</option>)}
          </select>
        </label>
      </div>

      {result.totalCandidates === 0 ? (
        <p className="text-sm text-zinc-500">Add at least one available top, bottom and pair of shoes.</p>
      ) : result.passedHardRules === 0 ? (
        <p className="text-sm text-amber-300">
          No combinations passed the style rules (formality spread ≤ 1 and ≤ 1 patterned piece).
        </p>
      ) : null}

      <ul className="space-y-3">
        {result.outfits.map(({ outfit, score, breakdown }) => {
          const pieces = [outfit.top, outfit.bottom, outfit.shoes, ...outfit.accessories];
          return (
            <li key={pieces.map((p) => p.id).join('-')} className="space-y-2 rounded-xl border border-zinc-800 p-3">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-white">
                  Score {score}
                </span>
                <span className="text-[11px] text-zinc-500">
                  {breakdown.map((b) => `${b.label} ${Math.round(b.score * 100)}%`).join(' · ')}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {pieces.map((p) => (
                  <div key={p.id}>
                    <ItemThumb item={p} url={urlFor(p)} />
                    <span className="mt-1 block truncate text-[11px] text-zinc-300">{p.name}</span>
                  </div>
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
    </section>
  );
}
