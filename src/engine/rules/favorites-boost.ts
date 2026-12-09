import { allPieces, type SoftRule } from '../types';

/** Rewards outfits that include items marked as favorite. */
export const favoritesBoostRule: SoftRule = {
  id: 'favorites-boost',
  label: 'Favorites',
  kind: 'soft',
  defaultWeight: 0.15,
  score(outfit) {
    const pieces = allPieces(outfit);
    const favs = pieces.filter((i) => i.favorite).length;
    return favs / pieces.length;
  },
};
