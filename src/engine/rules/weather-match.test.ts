import { describe, expect, it } from 'vitest';
import { weatherMatchRule } from './weather-match';
import { makeCtx, makeItem, makeOutfit } from '../testHelpers';

describe('weather-match rule', () => {
  it('scores 1 when warmth matches temperature', () => {
    const outfit = makeOutfit({
      top: makeItem('top', { warmth: 1 }),
      bottom: makeItem('bottom', { warmth: 1 }),
    });
    expect(weatherMatchRule.score(outfit, makeCtx({ weather: { tempC: 28 } }))).toBe(1);
  });

  it('scores low when heavy winter clothes are paired with hot weather', () => {
    const outfit = makeOutfit({
      top: makeItem('top', { warmth: 5 }),
      bottom: makeItem('bottom', { warmth: 5 }),
    });
    expect(weatherMatchRule.score(outfit, makeCtx({ weather: { tempC: 28 } }))).toBe(0);
  });

  it('returns 0.5 neutral fallback when weather is missing', () => {
    expect(weatherMatchRule.score(makeOutfit(), makeCtx())).toBe(0.5);
  });
});
