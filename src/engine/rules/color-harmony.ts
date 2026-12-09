import { allPieces, type SoftRule } from '../types';

const NEUTRALS = new Set([
  'black', 'white', 'grey', 'navy', 'indigo', 'beige', 'brown', 'tan', 'cream', 'olive',
]);

/** Rough hue bucket (0–360) for non-neutral colors to detect analogous vs clashing pairs. */
const HUE: Record<string, number> = {
  red: 0,
  burgundy: 350,
  pink: 330,
  orange: 30,
  yellow: 55,
  green: 135,
  lightblue: 205,
  blue: 220,
  purple: 280,
};

function hueDistance(a: string, b: string): number | null {
  const ha = HUE[a];
  const hb = HUE[b];
  if (ha === undefined || hb === undefined) return null;
  const diff = Math.abs(ha - hb);
  return Math.min(diff, 360 - diff);
}

/** Rewards neutral bases, single-accent outfits, and harmonious accent pairs. */
export const colorHarmonyRule: SoftRule = {
  id: 'color-harmony',
  label: 'Color harmony',
  kind: 'soft',
  defaultWeight: 0.45,
  score(outfit) {
    const primaries = allPieces(outfit)
      .map((i) => i.colors[0])
      .filter((c): c is string => Boolean(c));

    if (primaries.length === 0) return 0.5;

    const unique = new Set(primaries);
    const accents = [...unique].filter((c) => !NEUTRALS.has(c));

    let base: number;
    if (accents.length === 0) {
      base = unique.size === 1 ? 0.9 : 1.0;
    } else if (accents.length === 1) {
      base = 0.95;
    } else if (accents.length === 2) {
      const dist = hueDistance(accents[0]!, accents[1]!);
      if (dist === null) base = 0.65;
      else if (dist <= 45) base = 0.8; // analogous
      else if (dist >= 150) base = 0.7; // complementary
      else base = 0.35; // awkward mid-wheel clash
    } else {
      base = 0.2;
    }

    // Small bonus when shoes and an accessory share a neutral leather/metal tone
    const shoeColor = outfit.shoes.colors[0];
    const matchesAccessory =
      shoeColor && outfit.accessories.some((a) => a.colors[0] === shoeColor);
    return Math.min(1, base + (matchesAccessory ? 0.05 : 0));
  },
};
