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
    // Avoid combining two accessories of the same type (e.g. two hats or two pairs of glasses)
    const seen = new Set<string>();
    for (const a of set) {
      const sub = a.subcategory?.trim().toLowerCase();
      if (!sub) continue;
      if (seen.has(sub)) return false;
      seen.add(sub);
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
