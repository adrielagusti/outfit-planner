import { describe, expect, it } from 'vitest';
import { colorHarmonyRule } from './color-harmony';
import { makeCtx, makeItem, makeOutfit } from '../testHelpers';

describe('color-harmony rule', () => {
  it('scores neutral + single accent outfits highly', () => {
    const outfit = makeOutfit({
      top: makeItem('top', { colors: ['burgundy'] }),
      bottom: makeItem('bottom', { colors: ['navy'] }),
      shoes: makeItem('shoes', { colors: ['white'] }),
    });
    expect(colorHarmonyRule.score(outfit, makeCtx())).toBeGreaterThanOrEqual(0.9);
  });

  it('penalizes outfits with 3+ distinct accent colors', () => {
    const outfit = makeOutfit({
      top: makeItem('top', { colors: ['red'] }),
      bottom: makeItem('bottom', { colors: ['green'] }),
      shoes: makeItem('shoes', { colors: ['yellow'] }),
    });
    expect(colorHarmonyRule.score(outfit, makeCtx())).toBeLessThan(0.3);
  });

  it('returns 0.5 fallback when items have no colors', () => {
    const outfit = makeOutfit({
      top: makeItem('top', { colors: [] }),
      bottom: makeItem('bottom', { colors: [] }),
      shoes: makeItem('shoes', { colors: [] }),
    });
    expect(colorHarmonyRule.score(outfit, makeCtx())).toBe(0.5);
  });
});
