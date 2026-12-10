import { describe, expect, it } from 'vitest';
import { feedbackScoreRule } from './feedback-score';
import { comboKey } from '../types';
import { makeCtx, makeOutfit } from '../testHelpers';

describe('feedback-score rule', () => {
  it('returns 1 for liked combos', () => {
    const outfit = makeOutfit();
    expect(feedbackScoreRule.score(outfit, makeCtx({ comboRatings: { [comboKey(outfit)]: 1 } }))).toBe(1);
  });

  it('returns 0 for disliked combos', () => {
    const outfit = makeOutfit();
    expect(feedbackScoreRule.score(outfit, makeCtx({ comboRatings: { [comboKey(outfit)]: -1 } }))).toBe(0);
  });

  it('returns 0.5 when no rating exists', () => {
    expect(feedbackScoreRule.score(makeOutfit(), makeCtx())).toBe(0.5);
  });
});
