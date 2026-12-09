import { describe, expect, it } from 'vitest';
import { rankOutfits } from './index';
import { makeItem } from './testHelpers';

describe('rankOutfits', () => {
  it('filters out hard-rule violations and ranks remaining outfits', () => {
    const wardrobe = [
      makeItem('top', { name: 'Gym tee', formality: 1, colors: ['black'], pattern: 'solid' }),
      makeItem('top', { name: 'Oxford shirt', formality: 3, colors: ['white'], pattern: 'solid', favorite: true }),
      makeItem('bottom', { name: 'Chinos', formality: 3, colors: ['navy'], pattern: 'solid' }),
      makeItem('shoes', { name: 'Loafers', formality: 3, colors: ['brown'], pattern: 'solid' }),
    ];

    const res = rankOutfits(wardrobe, { occasion: 'smart_casual' });
    expect(res.totalCandidates).toBe(2);
    expect(res.passedHardRules).toBe(1);
    expect(res.outfits[0]?.outfit.top.name).toBe('Oxford shirt');
    expect(res.outfits[0]?.score).toBeGreaterThan(80);
  });

  it('diversifies top results across distinct top+bottom pairs', () => {
    const wardrobe = [
      makeItem('top', { id: 't1', colors: ['white'], favorite: true }),
      makeItem('top', { id: 't2', colors: ['navy'], favorite: false }),
      makeItem('bottom', { id: 'b1', colors: ['indigo'] }),
      makeItem('shoes', { id: 's1', colors: ['white'] }),
      makeItem('shoes', { id: 's2', colors: ['brown'] }),
    ];

    const res = rankOutfits(wardrobe, { occasion: 'smart_casual', limit: 2 });
    const topIds = res.outfits.map((o) => o.outfit.top.id);
    expect(new Set(topIds).size).toBe(2);
  });
});
