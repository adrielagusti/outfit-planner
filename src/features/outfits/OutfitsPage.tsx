import { useMemo, useState } from 'react';
import { generateCombinations } from '../../engine/combinations';
import { useItems } from '../wardrobe/useItems';
import ItemThumb from '../wardrobe/ItemThumb';

const PAGE = 20;

export default function OutfitsPage() {
  const { items, loading, error, urlFor } = useItems();
  const [maxAccessories, setMaxAccessories] = useState(1);
  const [shown, setShown] = useState(PAGE);

  const outfits = useMemo(() => generateCombinations(items, { maxAccessories }), [items, maxAccessories]);

  if (loading) return <p className="text-sm text-zinc-500">Loading…</p>;
  if (error) return <p className="text-sm text-red-400">{error}</p>;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between text-sm">
        <span className="text-zinc-400">{outfits.length.toLocaleString()} combinations (no style rules yet)</span>
        <label className="flex items-center gap-2 text-zinc-400">
          Accessories
          <select
            value={maxAccessories}
            onChange={(e) => { setMaxAccessories(Number(e.target.value)); setShown(PAGE); }}
            className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1"
          >
            {[0, 1, 2].map((n) => <option key={n} value={n}>≤ {n}</option>)}
          </select>
        </label>
      </div>

      {outfits.length === 0 && (
        <p className="text-sm text-zinc-500">Add at least one available top, bottom and pair of shoes.</p>
      )}

      <ul className="space-y-3">
        {outfits.slice(0, shown).map((o) => {
          const pieces = [o.top, o.bottom, o.shoes, ...o.accessories];
          return (
            <li key={pieces.map((p) => p.id).join('-')} className="rounded-xl border border-zinc-800 p-2">
              <div className="grid grid-cols-4 gap-2">
                {pieces.map((p) => (
                  <div key={p.id}>
                    <ItemThumb item={p} url={urlFor(p)} />
                    <span className="mt-1 block truncate text-[11px] text-zinc-400">{p.name}</span>
                  </div>
                ))}
              </div>
            </li>
          );
        })}
      </ul>

      {shown < outfits.length && (
        <button onClick={() => setShown((s) => s + PAGE)} className="w-full rounded-lg border border-zinc-700 py-2 text-sm">
          Show more
        </button>
      )}
    </section>
  );
}
