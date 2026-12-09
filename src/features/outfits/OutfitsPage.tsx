import { useMemo } from 'react';
import { generateCombinations } from '../../engine/combinations';
import type { Item } from '../../domain/types';

/** Demo data until the wardrobe is stored in Supabase (Phase 1). */
const demo = (id: string, name: string, slot: Item['slot'], color: string): Item => ({
  id, name, slot, subcategory: null, colors: [color], pattern: 'solid', material: null,
  formality: 3, warmth: 3, seasons: ['spring', 'summer', 'autumn', 'winter'],
  status: 'available', favorite: false, imagePath: null, notes: null, createdAt: '',
});

const DEMO_WARDROBE: Item[] = [
  demo('t1', 'White tee', 'top', 'white'),
  demo('t2', 'Navy oxford shirt', 'top', 'navy'),
  demo('b1', 'Dark jeans', 'bottom', 'indigo'),
  demo('b2', 'Beige chinos', 'bottom', 'beige'),
  demo('s1', 'White sneakers', 'shoes', 'white'),
  demo('s2', 'Brown loafers', 'shoes', 'brown'),
  demo('a1', 'Leather watch', 'accessory', 'brown'),
];

export default function OutfitsPage() {
  const outfits = useMemo(() => generateCombinations(DEMO_WARDROBE), []);

  return (
    <section className="space-y-3">
      <p className="text-sm text-zinc-400">
        {outfits.length} combinations from demo data (no style rules yet).
      </p>
      <ul className="space-y-2">
        {outfits.map((o) => (
          <li
            key={[o.top.id, o.bottom.id, o.shoes.id, ...o.accessories.map((a) => a.id)].join('-')}
            className="rounded-xl border border-zinc-800 p-3 text-sm"
          >
            {[o.top, o.bottom, o.shoes, ...o.accessories].map((i) => i.name).join(' · ')}
          </li>
        ))}
      </ul>
    </section>
  );
}
