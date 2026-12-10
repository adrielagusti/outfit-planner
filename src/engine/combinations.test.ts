import { describe, expect, it } from 'vitest';
import { generateCombinations, subsetsUpTo } from './combinations';
import type { Item, Slot } from '../domain/types';

let seq = 0;
const item = (slot: Slot, overrides: Partial<Item> = {}): Item => ({
  id: `${slot}-${++seq}`,
  name: `${slot} ${seq}`,
  slot,
  subcategory: null,
  colors: ['black'],
  pattern: 'solid',
  material: null,
  formality: 3,
  warmth: 3,
  seasons: ['spring', 'summer', 'autumn', 'winter'],
  status: 'available',
  favorite: false,
  imagePath: null,
  notes: null,
  createdAt: '2026-12-09T00:00:00Z',
  ...overrides,
});

describe('subsetsUpTo', () => {
  it('returns only the empty set when max is 0', () => {
    expect(subsetsUpTo([1, 2, 3], 0)).toEqual([[]]);
  });
  it('returns empty + singletons when max is 1', () => {
    expect(subsetsUpTo([1, 2], 1)).toEqual([[], [1], [2]]);
  });
  it('returns all subsets up to size 2 without duplicates', () => {
    expect(subsetsUpTo([1, 2, 3], 2)).toHaveLength(1 + 3 + 3);
  });
});

describe('generateCombinations', () => {
  const wardrobe = [
    item('top'), item('top'),
    item('bottom'), item('bottom'), item('bottom'),
    item('shoes'),
    item('accessory'), item('accessory'),
  ];

  it('builds top × bottom × shoes × accessory options', () => {
    // 2 × 3 × 1 × (none + 2 singles) = 18
    expect(generateCombinations(wardrobe)).toHaveLength(18);
  });

  it('respects maxAccessories = 0', () => {
    expect(generateCombinations(wardrobe, { maxAccessories: 0 })).toHaveLength(6);
  });

  it('skips items that are not available', () => {
    const withLaundry = [...wardrobe, item('top', { status: 'laundry' })];
    expect(generateCombinations(withLaundry, { maxAccessories: 0 })).toHaveLength(6);
  });

  it('returns nothing when a required slot is empty', () => {
    expect(generateCombinations(wardrobe.filter((i) => i.slot !== 'shoes'))).toEqual([]);
  });

  it('includes optional outerwear layer (without and with each outerwear item)', () => {
    const withJacket = [...wardrobe, item('outerwear')];
    // 18 without outerwear + 18 with jacket = 36
    expect(generateCombinations(withJacket)).toHaveLength(36);
  });

  it('supports up to 3 accessories without duplicating the same accessory subcategory', () => {
    const base = [
      item('top'),
      item('bottom'),
      item('shoes'),
      item('accessory', { subcategory: 'hat' }),
      item('accessory', { subcategory: 'hat' }),
      item('accessory', { subcategory: 'glasses' }),
      item('accessory', { subcategory: 'watch' }),
    ];
    // Valid sets: 1 empty + 4 singles + 5 pairs (skip hat+hat) + 2 triples (hat1+glasses+watch, hat2+glasses+watch) = 12
    expect(generateCombinations(base, { maxAccessories: 3 })).toHaveLength(12);
  });

  it('never pairs two hats even when subcategory is empty', () => {
    const base = [
      item('top'),
      item('bottom'),
      item('shoes'),
      item('accessory', { name: 'Black cap', subcategory: null }),
      item('accessory', { name: 'Beige hat', subcategory: null }),
    ];
    // 1 empty + 2 singles (skipping cap+hat pair) = 3
    expect(generateCombinations(base, { maxAccessories: 3 })).toHaveLength(3);
  });
});
