import { describe, expect, it } from 'vitest';
import { favoritesBoostRule } from './favorites-boost';
import { makeCtx, makeItem, makeOutfit } from '../testHelpers';

describe('favorites-boost rule', () => {
  it('returns 1 when all pieces are favorites', () => {
    const outfit = makeOutfit({
      top: makeItem('top', { favorite: true }),
      bottom: makeItem('bottom', { favorite: true }),
      shoes: makeItem('shoes', { favorite: true }),
    });
    expect(favoritesBoostRule.score(outfit, makeCtx())).toBe(1);
  });

  it('returns 0 when no pieces are favorites', () => {
    const outfit = makeOutfit();
    expect(favoritesBoostRule.score(outfit, makeCtx())).toBe(0);
  });

  it('returns proportional score for partial favorites', () => {
    const outfit = makeOutfit({
      top: makeItem('top', { favorite: true }),
      accessories: [makeItem('accessory', { favorite: false })],
    });
    expect(favoritesBoostRule.score(outfit, makeCtx())).toBe(0.25);
  });
});
