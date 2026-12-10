import { Link } from 'react-router-dom';
import { SLOTS } from '../../domain/types';
import { useItems } from './useItems';
import ItemThumb from './ItemThumb';

const SLOT_LABELS = {
  top: 'Tops',
  bottom: 'Bottoms',
  outerwear: 'Outerwear',
  shoes: 'Shoes',
  accessory: 'Accessories',
} as const;

export default function WardrobePage() {
  const { items, loading, error, urlFor } = useItems();

  if (loading) return <p className="text-sm text-zinc-500">Loading…</p>;
  if (error) return <p className="text-sm text-red-400">{error}</p>;

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-400">{items.length} items</p>
        <Link to="/items/new" className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-zinc-900">
          + Add item
        </Link>
      </div>

      {SLOTS.map((slot) => {
        const list = items.filter((i) => i.slot === slot);
        return (
          <div key={slot}>
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-400">
              {SLOT_LABELS[slot]} <span className="text-zinc-600">({list.length})</span>
            </h2>
            {list.length === 0 ? (
              <p className="text-sm text-zinc-600">Nothing yet.</p>
            ) : (
              <ul className="grid grid-cols-3 gap-2">
                {list.map((item) => (
                  <li key={item.id}>
                    <Link to={`/items/${item.id}`} className="block">
                      <ItemThumb item={item} url={urlFor(item)} className={item.status !== 'available' ? 'opacity-40' : ''} />
                      <span className="mt-1 block truncate text-xs text-zinc-300">
                        {item.favorite && '★ '}
                        {item.name}
                      </span>
                      {item.status !== 'available' && <span className="block text-[10px] uppercase text-amber-400">{item.status}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </section>
  );
}
