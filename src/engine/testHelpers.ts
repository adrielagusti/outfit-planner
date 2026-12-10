import type { Item, Outfit, Slot } from '../domain/types';
import { DEFAULT_ENGINE_SETTINGS, type EngineContext } from './types';

let seq = 0;

export function makeItem(slot: Slot, overrides: Partial<Item> = {}): Item {
  return {
    id: `${slot}-${++seq}`,
    name: `${slot} ${seq}`,
    slot,
    subcategory: null,
    colors: ['black'],
    pattern: 'solid',
    material: null,
    formality: 3,
    warmth: 3,
    seasons: ['spring', 'summer', 'autumn', 'winter'],
    status: 'available',
    favorite: false,
    imagePath: null,
    notes: null,
    createdAt: '2026-12-09T00:00:00Z',
    ...overrides,
  };
}

export function makeOutfit(overrides: Partial<Outfit> = {}): Outfit {
  return {
    top: makeItem('top'),
    bottom: makeItem('bottom'),
    outerwear: null,
    shoes: makeItem('shoes'),
    accessories: [],
    ...overrides,
  };
}

export function makeCtx(overrides: Partial<EngineContext> = {}): EngineContext {
  return {
    occasion: 'casual',
    settings: { ...DEFAULT_ENGINE_SETTINGS, ...overrides.settings },
    ...overrides,
  };
}
