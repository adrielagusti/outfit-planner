import { describe, expect, it } from 'vitest';
import { occasionMatchRule } from './occasion-match';
import { makeCtx, makeItem, makeOutfit } from '../testHelpers';

describe('occasion-match rule', () => {
  it('returns 1 when formality matches occasion target', () => {
    const outfit = makeOutfit({
      top: makeItem('top', { formality: 3 }),
      bottom: makeItem('bottom', { formality: 3 }),
      shoes: makeItem('shoes', { formality: 3 }),
    });
    expect(occasionMatchRule.score(outfit, makeCtx({ occasion: 'smart_casual' }))).toBe(1);
  });

  it('scores 0 when formality is far from occasion target', () => {
    const outfit = makeOutfit({
      top: makeItem('top', { formality: 1 }),
      bottom: makeItem('bottom', { formality: 1 }),
      shoes: makeItem('shoes', { formality: 1 }),
    });
    expect(occasionMatchRule.score(outfit, makeCtx({ occasion: 'formal' }))).toBe(0);
  });

  it('handles fractional targets like work (3.5)', () => {
    const outfit = makeOutfit({
      top: makeItem('top', { formality: 4 }),
      bottom: makeItem('bottom', { formality: 3 }),
      shoes: makeItem('shoes', { formality: 4 }),
    });
    const score = occasionMatchRule.score(outfit, makeCtx({ occasion: 'work' }));
    expect(score).toBeGreaterThan(0.9);
  });
});
