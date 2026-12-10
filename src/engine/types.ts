import type { Item, Occasion, Outfit, Rating, WeatherSnapshot } from '../domain/types';

export interface EngineSettings {
  /** Max difference between highest and lowest formality among main pieces (default 1). */
  maxFormalitySpread: number;
  /** Max number of patterned main pieces (top, bottom, shoes) allowed (default 1). */
  maxPatternedMainPieces: number;
  /** Max accessories per outfit (default 1). */
  maxAccessories: number;
}

export const DEFAULT_ENGINE_SETTINGS: EngineSettings = {
  maxFormalitySpread: 1,
  maxPatternedMainPieces: 1,
  maxAccessories: 1,
};

export interface EngineContext {
  occasion: Occasion;
  settings: EngineSettings;
  weather?: WeatherSnapshot | null;
  /** Days since each item ID was last worn (0 = today, 1 = yesterday). */
  daysSinceWorn?: Record<string, number>;
  /** Saved ratings keyed by `comboKey(outfit)` (`top:bottom:shoes` sorted). */
  comboRatings?: Record<string, Rating>;
}

/** Stable key for the main pieces of an outfit, used to match feedback ratings. */
export function comboKey(outfit: Outfit): string {
  const ids = [outfit.top.id, outfit.bottom.id, outfit.shoes.id];
  if (outfit.outerwear) ids.push(outfit.outerwear.id);
  return ids.sort().join('|');
}

export interface HardRule {
  id: string;
  label: string;
  kind: 'hard';
  test(outfit: Outfit, ctx: EngineContext): boolean;
}

export interface SoftRule {
  id: string;
  label: string;
  kind: 'soft';
  defaultWeight: number;
  score(outfit: Outfit, ctx: EngineContext): number;
}

export type Rule = HardRule | SoftRule;

export interface RuleBreakdown {
  id: string;
  label: string;
  /** Raw rule score 0..1 */
  score: number;
  weight: number;
}

export interface ScoredOutfit {
  outfit: Outfit;
  /** Total score 0..100 */
  score: number;
  breakdown: RuleBreakdown[];
}

export function mainPieces(outfit: Outfit): Item[] {
  return outfit.outerwear
    ? [outfit.top, outfit.bottom, outfit.outerwear, outfit.shoes]
    : [outfit.top, outfit.bottom, outfit.shoes];
}

export function allPieces(outfit: Outfit): Item[] {
  return [...mainPieces(outfit), ...outfit.accessories];
}
