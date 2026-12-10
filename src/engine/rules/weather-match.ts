import type { SoftRule } from '../types';

function targetWarmth(tempC: number): number {
  if (tempC >= 26) return 1;
  if (tempC >= 20) return 2;
  if (tempC >= 14) return 3;
  if (tempC >= 6) return 4;
  return 5;
}

/** Scores how well top + bottom (+ optional outerwear) warmth fits the current temperature. */
export const weatherMatchRule: SoftRule = {
  id: 'weather-match',
  label: 'Weather',
  kind: 'soft',
  defaultWeight: 0.2,
  score(outfit, ctx) {
    if (!ctx.weather) return 0.5;
    const tempC = ctx.weather.tempC;
    const target = targetWarmth(tempC);
    const layers = outfit.outerwear
      ? [outfit.top.warmth, outfit.bottom.warmth, outfit.outerwear.warmth]
      : [outfit.top.warmth, outfit.bottom.warmth];
    const avg = layers.reduce((s, w) => s + w, 0) / layers.length;
    let score = Math.max(0, 1 - Math.abs(avg - target) / 2.5);
    // Discourage outerwear in hot weather, gently reward it in chilly weather
    if (tempC >= 24 && outfit.outerwear) score *= 0.4;
    else if (tempC <= 14 && outfit.outerwear) score = Math.min(1, score + 0.1);
    return score;
  },
};
