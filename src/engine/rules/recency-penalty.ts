import { mainPieces, type SoftRule } from '../types';

function pieceFreshness(daysAgo: number | undefined): number {
  if (daysAgo === undefined || daysAgo >= 3) return 1;
  if (daysAgo <= 0) return 0;
  if (daysAgo === 1) return 0.25;
  return 0.6; // 2 days ago
}

/** Penalizes outfits using main pieces worn in the last 2 days. */
export const recencyPenaltyRule: SoftRule = {
  id: 'recency-penalty',
  label: 'Freshness',
  kind: 'soft',
  defaultWeight: 0.15,
  score(outfit, ctx) {
    const map = ctx.daysSinceWorn;
    if (!map) return 1;
    const pieces = mainPieces(outfit);
    const total = pieces.reduce((sum, p) => sum + pieceFreshness(map[p.id]), 0);
    return total / pieces.length;
  },
};
