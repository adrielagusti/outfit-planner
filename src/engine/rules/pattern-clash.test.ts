import { describe, expect, it } from 'vitest';
import { patternClashRule } from './pattern-clash';
import { makeCtx, makeItem, makeOutfit } from '../testHelpers';

describe('pattern-clash rule', () => {
  it('passes with 0 or 1 patterned main piece', () => {
    const outfit = makeOutfit({
      top: makeItem('top', { pattern: 'stripes' }),
      bottom: makeItem('bottom', { pattern: 'solid' }),
      shoes: makeItem('shoes', { pattern: 'solid' }),
    });
    expect(patternClashRule.test(outfit, makeCtx())).toBe(true);
  });

  it('fails when 2+ main pieces have patterns', () => {
    const outfit = makeOutfit({
      top: makeItem('top', { pattern: 'stripes' }),
      bottom: makeItem('bottom', { pattern: 'checks' }),
      shoes: makeItem('shoes', { pattern: 'solid' }),
    });
    expect(patternClashRule.test(outfit, makeCtx())).toBe(false);
  });

  it('respects custom maxPatternedMainPieces setting', () => {
    const outfit = makeOutfit({
      top: makeItem('top', { pattern: 'stripes' }),
      bottom: makeItem('bottom', { pattern: 'checks' }),
      shoes: makeItem('shoes', { pattern: 'solid' }),
    });
    const ctx = makeCtx({ settings: { maxFormalitySpread: 1, maxPatternedMainPieces: 2, maxAccessories: 1 } });
    expect(patternClashRule.test(outfit, ctx)).toBe(true);
  });
});
