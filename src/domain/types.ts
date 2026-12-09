/**
 * Domain types — single source of truth.
 * Must stay in sync with supabase/migrations and context.md › 5. Domain Model.
 */

/** MVP slots. `outerwear` and `one_piece` are deferred (see context.md). */
export const SLOTS = ['top', 'bottom', 'shoes', 'accessory'] as const;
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
  shoes: Item;
  accessories: Item[];
}
