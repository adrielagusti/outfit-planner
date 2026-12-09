import type { HardRule, SoftRule } from '../types';
import { formalitySpreadRule } from './formality-spread';
import { patternClashRule } from './pattern-clash';
import { colorHarmonyRule } from './color-harmony';
import { occasionMatchRule } from './occasion-match';
import { favoritesBoostRule } from './favorites-boost';

export const HARD_RULES: readonly HardRule[] = [formalitySpreadRule, patternClashRule];

export const SOFT_RULES: readonly SoftRule[] = [
  colorHarmonyRule,
  occasionMatchRule,
  favoritesBoostRule,
];
