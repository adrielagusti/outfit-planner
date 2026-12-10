import type { Item, Outfit } from '../domain/types';

export interface CombinationOptions {
  /** Maximum number of accessories per outfit (0 = none). Default 1. */
  maxAccessories?: number;
  /** Include optional outerwear layer (null + each outerwear item). Default true. */
  includeOuterwear?: boolean;
  /** Only use items with status `available`. Default true. */
  onlyAvailable?: boolean;
}

/** All subsets of `items` with size 0..max (order-independent). */
export function subsetsUpTo<T>(items: readonly T[], max: number): T[][] {
  const result: T[][] = [[]];
  const walk = (start: number, current: T[]) => {
    if (current.length === max) return;
    for (let i = start; i < items.length; i++) {
      const next = [...current, items[i] as T];
      result.push(next);
      walk(i + 1, next);
    }
  };
  if (max > 0) walk(0, []);
  return result;
}

function accessoryGroup(item: Item): string | null {
  const hint = `${item.subcategory ?? ''} ${item.name}`.toLowerCase();
  if (/(hat|cap|beanie|bucket|fedora|gorra)/.test(hint)) return 'hat';
  if (/(glass|sunglass|lens|shades|gafas|lentes)/.test(hint)) return 'glasses';
  if (/(watch|reloj)/.test(hint)) return 'watch';
  if (/(belt|cintur)/.test(hint)) return 'belt';
  if (/(bag|backpack|tote|purse|sling|bolso|mochila)/.test(hint)) return 'bag';
  if (/(scarf|bufanda)/.test(hint)) return 'scarf';
  return item.subcategory?.trim().toLowerCase() || null;
}

/**
 * Generates every structurally valid outfit:
 * top × bottom × [null | outerwear] × shoes × (0..maxAccessories accessories).
 */
export function generateCombinations(items: readonly Item[], options: CombinationOptions = {}): Outfit[] {
  const { maxAccessories = 1, includeOuterwear = true, onlyAvailable = true } = options;
  const pool = onlyAvailable ? items.filter((i) => i.status === 'available') : items;

  const tops = pool.filter((i) => i.slot === 'top');
  const bottoms = pool.filter((i) => i.slot === 'bottom');
  const outerwears: (Item | null)[] = includeOuterwear
    ? [null, ...pool.filter((i) => i.slot === 'outerwear')]
    : [null];
  const shoes = pool.filter((i) => i.slot === 'shoes');
  const accessorySets = subsetsUpTo(
    pool.filter((i) => i.slot === 'accessory'),
    maxAccessories,
  ).filter((set) => {
    // Avoid combining two accessories of the same group (e.g. two hats or two pairs of glasses)
    const seen = new Set<string>();
    for (const a of set) {
      const group = accessoryGroup(a);
      if (!group) continue;
      if (seen.has(group)) return false;
      seen.add(group);
    }
    return true;
  });

  const outfits: Outfit[] = [];
  for (const top of tops)
    for (const bottom of bottoms)
      for (const outerwear of outerwears)
        for (const shoe of shoes)
          for (const accessories of accessorySets)
            outfits.push({ top, bottom, outerwear, shoes: shoe, accessories });
  return outfits;
}
