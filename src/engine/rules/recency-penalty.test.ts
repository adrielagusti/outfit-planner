import { describe, expect, it } from 'vitest';
import { recencyPenaltyRule } from './recency-penalty';
import { makeCtx, makeItem, makeOutfit } from '../testHelpers';

describe('recency-penalty rule', () => {
  it('returns 1 when no pieces were worn recently', () => {
    const outfit = makeOutfit();
    expect(recencyPenaltyRule.score(outfit, makeCtx({ daysSinceWorn: {} }))).toBe(1);
  });

  it('penalizes outfits with pieces worn today (0 days ago)', () => {
    const top = makeItem('top');
    const outfit = makeOutfit({ top });
    const score = recencyPenaltyRule.score(outfit, makeCtx({ daysSinceWorn: { [top.id]: 0 } }));
    expect(score).toBeLessThan(0.7);
  });

  it('returns 1 when daysSinceWorn is omitted', () => {
    expect(recencyPenaltyRule.score(makeOutfit(), makeCtx())).toBe(1);
  });
});
