import { describe, expect, it } from 'vitest';
import { formalitySpreadRule } from './formality-spread';
import { makeCtx, makeItem, makeOutfit } from '../testHelpers';

describe('formality-spread rule', () => {
  it('passes when main pieces are within maxFormalitySpread (1)', () => {
    const outfit = makeOutfit({
      top: makeItem('top', { formality: 3 }),
      bottom: makeItem('bottom', { formality: 2 }),
      shoes: makeItem('shoes', { formality: 3 }),
    });
    expect(formalitySpreadRule.test(outfit, makeCtx())).toBe(true);
  });

  it('fails when formality spread exceeds maxFormalitySpread', () => {
    const outfit = makeOutfit({
      top: makeItem('top', { formality: 1 }),
      bottom: makeItem('bottom', { formality: 2 }),
      shoes: makeItem('shoes', { formality: 4 }),
    });
    expect(formalitySpreadRule.test(outfit, makeCtx())).toBe(false);
  });

  it('ignores accessories when computing main-piece spread', () => {
    const outfit = makeOutfit({
      top: makeItem('top', { formality: 2 }),
      bottom: makeItem('bottom', { formality: 2 }),
      shoes: makeItem('shoes', { formality: 2 }),
      accessories: [makeItem('accessory', { formality: 5 })],
    });
    expect(formalitySpreadRule.test(outfit, makeCtx())).toBe(true);
  });
});
