import type { Item, Occasion, Rating, WeatherSnapshot } from '../domain/types';
import { generateCombinations } from './combinations';
import { HARD_RULES, SOFT_RULES } from './rules';
import {
  DEFAULT_ENGINE_SETTINGS,
  type EngineContext,
  type EngineSettings,
  type RuleBreakdown,
  type ScoredOutfit,
} from './types';

export interface RankOptions {
  occasion: Occasion;
  weather?: WeatherSnapshot | null;
  daysSinceWorn?: Record<string, number>;
  comboRatings?: Record<string, Rating>;
  settings?: Partial<EngineSettings>;
  /** Max outfits to return. Default 20. */
  limit?: number;
  /** Prefer distinct (top, bottom) pairs near the top. Default true. */
  diversify?: boolean;
}

export interface RankResult {
  outfits: ScoredOutfit[];
  totalCandidates: number;
  passedHardRules: number;
}

/**
 * Generates, filters, scores, and diversifies outfit combinations.
 * Pure TypeScript — no React or Supabase dependencies.
 */
export function rankOutfits(items: readonly Item[], options: RankOptions): RankResult {
  const settings: EngineSettings = { ...DEFAULT_ENGINE_SETTINGS, ...options.settings };
  const ctx: EngineContext = {
    occasion: options.occasion,
    settings,
    weather: options.weather,
    daysSinceWorn: options.daysSinceWorn,
    comboRatings: options.comboRatings,
  };
  const limit = options.limit ?? 20;
  const diversify = options.diversify ?? true;

  const candidates = generateCombinations(items, { maxAccessories: settings.maxAccessories });
  const valid = candidates.filter((o) => HARD_RULES.every((rule) => rule.test(o, ctx)));

  const totalWeight = SOFT_RULES.reduce((sum, r) => sum + r.defaultWeight, 0) || 1;
  const scored: ScoredOutfit[] = valid.map((outfit) => {
    const breakdown: RuleBreakdown[] = SOFT_RULES.map((rule) => ({
      id: rule.id,
      label: rule.label,
      score: rule.score(outfit, ctx),
      weight: rule.defaultWeight,
    }));
    const weighted = breakdown.reduce((sum, b) => sum + b.score * b.weight, 0);
    return {
      outfit,
      score: Math.round((weighted / totalWeight) * 100),
      breakdown,
    };
  });

  scored.sort((a, b) => b.score - a.score);

  const outfits = diversify ? pickDiverse(scored, limit) : scored.slice(0, limit);
  return {
    outfits,
    totalCandidates: candidates.length,
    passedHardRules: valid.length,
  };
}

/**
 * Picks top outfits with distinct (top, bottom) pairs first,
 * then fills any remaining slots with the next highest-scoring outfits.
 */
function pickDiverse(sorted: readonly ScoredOutfit[], limit: number): ScoredOutfit[] {
  if (sorted.length <= limit) {
    // Still put unique (top, bottom) pairs first so top results feel varied
    const seen = new Set<string>();
    const primary: ScoredOutfit[] = [];
    const secondary: ScoredOutfit[] = [];
    for (const s of sorted) {
      const key = `${s.outfit.top.id}:${s.outfit.bottom.id}`;
      if (!seen.has(key)) {
        seen.add(key);
        primary.push(s);
      } else {
        secondary.push(s);
      }
    }
    return [...primary, ...secondary].slice(0, limit);
  }

  const seen = new Set<string>();
  const picked: ScoredOutfit[] = [];
  const rest: ScoredOutfit[] = [];

  for (const s of sorted) {
    const key = `${s.outfit.top.id}:${s.outfit.bottom.id}`;
    if (!seen.has(key)) {
      seen.add(key);
      picked.push(s);
      if (picked.length === limit) return picked;
    } else {
      rest.push(s);
    }
  }

  return [...picked, ...rest].slice(0, limit);
}

export type { EngineContext, EngineSettings, RuleBreakdown, ScoredOutfit } from './types';
export { comboKey, DEFAULT_ENGINE_SETTINGS } from './types';
