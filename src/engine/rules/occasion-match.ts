import type { Occasion } from '../../domain/types';
import { mainPieces, type SoftRule } from '../types';

const TARGET_FORMALITY: Record<Occasion, number> = {
  gym: 1,
  home: 1,
  casual: 2,
  smart_casual: 3,
  work: 3.5,
  date: 3.5,
  formal: 5,
};

/** Scores how closely the outfit's average formality matches the chosen occasion. */
export const occasionMatchRule: SoftRule = {
  id: 'occasion-match',
  label: 'Occasion match',
  kind: 'soft',
  defaultWeight: 0.25,
  score(outfit, ctx) {
    const pieces = mainPieces(outfit);
    const avg = pieces.reduce((sum, i) => sum + i.formality, 0) / pieces.length;
    const diff = Math.abs(avg - TARGET_FORMALITY[ctx.occasion]);
    return Math.max(0, 1 - diff / 2.5);
  },
};
