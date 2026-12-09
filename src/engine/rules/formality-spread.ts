import { mainPieces, type HardRule } from '../types';

/** Rejects outfits where main pieces (top, bottom, shoes) are too far apart in formality. */
export const formalitySpreadRule: HardRule = {
  id: 'formality-spread',
  label: 'Formality balance',
  kind: 'hard',
  test(outfit, ctx) {
    const levels = mainPieces(outfit).map((i) => i.formality);
    const spread = Math.max(...levels) - Math.min(...levels);
    return spread <= ctx.settings.maxFormalitySpread;
  },
};
