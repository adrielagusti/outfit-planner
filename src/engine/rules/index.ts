import type { HardRule, SoftRule } from '../types';
import { formalitySpreadRule } from './formality-spread';
import { patternClashRule } from './pattern-clash';
import { colorHarmonyRule } from './color-harmony';
import { occasionMatchRule } from './occasion-match';
import { weatherMatchRule } from './weather-match';
import { recencyPenaltyRule } from './recency-penalty';
import { feedbackScoreRule } from './feedback-score';
import { favoritesBoostRule } from './favorites-boost';

export const HARD_RULES: readonly HardRule[] = [formalitySpreadRule, patternClashRule];

export const SOFT_RULES: readonly SoftRule[] = [
  colorHarmonyRule,
  occasionMatchRule,
  weatherMatchRule,
  recencyPenaltyRule,
  feedbackScoreRule,
  favoritesBoostRule,
];
