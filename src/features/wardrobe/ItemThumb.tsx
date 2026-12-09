import type { Item } from '../../domain/types';
import { COLORS, type ColorName } from '../../domain/types';

/** Square thumbnail: photo if present, otherwise color swatches. */
export default function ItemThumb({ item, url, className = '' }: { item: Item; url?: string; className?: string }) {
  if (url) {
    return <img src={url} alt={item.name} loading="lazy" className={`aspect-square w-full rounded-lg bg-zinc-900 object-cover ${className}`} />;
  }
  const colors = item.colors.length ? item.colors : ['grey'];
  return (
    <div className={`flex aspect-square w-full overflow-hidden rounded-lg ${className}`}>
      {colors.map((c) => (
        <div key={c} className="flex-1" style={{ backgroundColor: COLORS[c as ColorName] ?? '#555' }} />
      ))}
    </div>
  );
}
