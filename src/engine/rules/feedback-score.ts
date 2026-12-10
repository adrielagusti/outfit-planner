import { comboKey, type SoftRule } from '../types';

/** Boosts liked combos (1.0), keeps unseen combos neutral (0.5), penalizes disliked ones (0.0). */
export const feedbackScoreRule: SoftRule = {
  id: 'feedback-score',
  label: 'Feedback',
  kind: 'soft',
  defaultWeight: 0.1,
  score(outfit, ctx) {
    const rating = ctx.comboRatings?.[comboKey(outfit)] ?? 0;
    if (rating > 0) return 1;
    if (rating < 0) return 0;
    return 0.5;
  },
};
