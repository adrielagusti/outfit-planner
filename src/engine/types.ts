import type { Item, Occasion, Outfit } from '../domain/types';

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
  return [outfit.top, outfit.bottom, outfit.shoes];
}

export function allPieces(outfit: Outfit): Item[] {
  return [outfit.top, outfit.bottom, outfit.shoes, ...outfit.accessories];
}
