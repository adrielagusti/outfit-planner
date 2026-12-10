/**
 * Domain types — single source of truth.
 * Must stay in sync with supabase/migrations and context.md › 5. Domain Model.
 */

/** Active slots (`one_piece` deferred). */
export const SLOTS = ['top', 'bottom', 'outerwear', 'shoes', 'accessory'] as const;
export type Slot = (typeof SLOTS)[number];

export const PATTERNS = ['solid', 'stripes', 'checks', 'print', 'other'] as const;
export type Pattern = (typeof PATTERNS)[number];

export const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;
export type Season = (typeof SEASONS)[number];

export const ITEM_STATUSES = ['available', 'laundry', 'stored', 'donated'] as const;
export type ItemStatus = (typeof ITEM_STATUSES)[number];

export const OCCASIONS = ['gym', 'home', 'casual', 'smart_casual', 'work', 'date', 'formal'] as const;
export type Occasion = (typeof OCCASIONS)[number];

/** 1 = gym/lounge … 3 = smart casual … 5 = formal */
export type Level = 1 | 2 | 3 | 4 | 5;

/** Normalized color palette used for tagging and (later) color-harmony scoring. */
export const COLORS = {
  black: '#111111', white: '#f5f5f5', grey: '#8a8a8a', navy: '#1f2a44', blue: '#2f6fdf',
  lightblue: '#9cc3ef', indigo: '#33416b', beige: '#d8c3a5', brown: '#6b4a2f', tan: '#b48a5a',
  olive: '#6b6b3a', green: '#2f7d4a', red: '#c0392b', burgundy: '#6d1f2d', pink: '#e8a3b8',
  orange: '#e67e22', yellow: '#f1c40f', purple: '#7d3c98', cream: '#f3ead3',
} as const;
export type ColorName = keyof typeof COLORS;

export interface Item {
  id: string;
  name: string;
  slot: Slot;
  subcategory: string | null;
  colors: string[];
  pattern: Pattern;
  material: string | null;
  formality: Level;
  warmth: Level;
  seasons: Season[];
  status: ItemStatus;
  favorite: boolean;
  imagePath: string | null;
  notes: string | null;
  createdAt: string;
}

export interface Outfit {
  top: Item;
  bottom: Item;
  outerwear: Item | null;
  shoes: Item;
  accessories: Item[];
}

export type Rating = -1 | 0 | 1;

export interface WeatherSnapshot {
  /** Feels-like or air temperature in °C */
  tempC: number;
  isRainy?: boolean;
  label?: string;
}

export interface SavedOutfit {
  id: string;
  itemIds: string[];
  occasion: Occasion;
  score: number | null;
  rating: Rating;
  createdAt: string;
}

export interface WearLogEntry {
  id: string;
  outfitId: string | null;
  itemIds: string[];
  occasion: Occasion;
  wornOn: string;
  weatherSnapshot: WeatherSnapshot | null;
  notes: string | null;
  createdAt: string;
}
