---
name: add-domain-rule
description: Add or modify an outfit engine rule (hard constraint or soft scoring) in src/engine/rules with unit tests. Use when the user wants to change how outfits are filtered, scored, or ranked.
---

# Add / Modify an Outfit Engine Rule

## Principles
- `src/engine/` is **pure TypeScript**: no React, no Supabase, no network. Inputs in, result out.
- One rule per file in `src/engine/rules/`, with a sibling `*.test.ts`.
- Rules are either:
  - **Hard constraint** → returns `boolean` (outfit allowed or not).
  - **Soft score** → returns a number `0..1`; the engine multiplies by the rule's weight.

## Steps
1. Read `context.md › 6. Outfit Engine` to check the rule fits the design. If it changes the design, update that section.
2. Decide type (hard vs soft) and give it a kebab-case id, e.g. `formality-spread`, `color-harmony`.
3. Create `src/engine/rules/<id>.ts` implementing the shared rule interface from `src/engine/types.ts`:
   ```ts
   export const rule: HardRule | SoftRule = {
     id: '<id>',
     kind: 'hard' | 'soft',
     // hard: test(outfit, ctx) => boolean
     // soft: score(outfit, ctx) => number (0..1), defaultWeight: number
   };
   ```
   `ctx` carries occasion, weather, wear history, feedback and settings.
4. Register it in `src/engine/rules/index.ts`.
5. Write `src/engine/rules/<id>.test.ts` (Vitest) covering: a passing case, a failing case, and an edge case (missing data, e.g. no weather).
6. Run `npm run test -- engine` and make sure everything passes.
7. If weights changed, document defaults in `context.md › 6`.
8. Note the change in the devlog (use the `devlog-entry` skill at session end).
