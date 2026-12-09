import { mainPieces, type HardRule } from '../types';

/** Limits the number of non-solid main pieces so patterns don't clash. */
export const patternClashRule: HardRule = {
  id: 'pattern-clash',
  label: 'No pattern clash',
  kind: 'hard',
  test(outfit, ctx) {
    const patterned = mainPieces(outfit).filter((i) => i.pattern !== 'solid').length;
    return patterned <= ctx.settings.maxPatternedMainPieces;
  },
};
