import type { SoftRule } from '../types';

function targetWarmth(tempC: number): number {
  if (tempC >= 26) return 1;
  if (tempC >= 20) return 2;
  if (tempC >= 14) return 3;
  if (tempC >= 6) return 4;
  return 5;
}

/** Scores how well top + bottom warmth fits the current temperature. */
export const weatherMatchRule: SoftRule = {
  id: 'weather-match',
  label: 'Weather',
  kind: 'soft',
  defaultWeight: 0.2,
  score(outfit, ctx) {
    if (!ctx.weather) return 0.5;
    const target = targetWarmth(ctx.weather.tempC);
    const avg = (outfit.top.warmth + outfit.bottom.warmth) / 2;
    const diff = Math.abs(avg - target);
    return Math.max(0, 1 - diff / 2.5);
  },
};
