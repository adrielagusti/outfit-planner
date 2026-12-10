# Outfit Planner — Project Context

## 1. Purpose
Personal app that catalogs my wardrobe and generates outfit ideas from
valid combinations of my own clothes, considering occasion, weather,
color harmony, formality and what I've worn recently.

- **Owner:** Adrien — experienced SAP Fullstack dev (UI5/Fiori, CAP, Node.js, SQL/HANA). New to React and Supabase.
- **Users:** 1 (me). Not a commercial product.
- **Wardrobe size:** ~50–70 items.
- **Budget:** $0 target; low-cost only if clearly justified.
- **Language:** English (docs, code, UI).

## 2. Goals & Non-Goals
### Goals (MVP)
- Add clothing items quickly from my phone (photo + attributes).
- Auto-suggest attributes from the photo (category, colors, pattern).
- Generate outfit combinations ranked by a score.
- Filter by occasion, season/weather, formality.
- Mark outfits as worn / liked / disliked to improve suggestions.

### Non-Goals (for now)
- Multi-user, social features, shopping recommendations, e-commerce.
- Native app store apps (PWA is enough).
- Training custom ML models.

## 3. Tech Stack (chosen for $0 cost + fast dev)
| Layer | Choice | Why | Free-tier limits to watch |
|---|---|---|---|
| Frontend | **React + Vite + TypeScript**, installable **PWA** | Huge ecosystem, camera access on phone, TS typing feels close to CDS | — |
| UI kit | **Tailwind CSS + shadcn/ui** | Fast, good-looking, mobile-first | — |
| Backend / DB | **Supabase** (Postgres + Auth + Storage + Edge Functions) | Real SQL, row-level security, no server to run | 500 MB DB, 1 GB storage, cloud project **pauses after 7 days idle** |
| Local dev | **Supabase CLI + Docker Desktop** (`supabase start`) | Full local stack (DB, Auth, Storage, Studio) for free testing | Requires Docker Desktop (free for personal use) |
| Image storage | Supabase Storage (compressed WebP, ~200 KB/item) | 70 items ≈ 15 MB | 1 GB |
| Background removal | **@imgly/background-removal** (in-browser, WASM) | Free, no API, clean flat-lay images | ~40 MB model on first load (cached) |
| Auto-tagging | **Gemini API (Flash) free tier** via Supabase Edge Function | Vision model returns structured JSON | Rate limits; free-tier inputs may be used by Google (accepted) |
| Weather | **Open-Meteo** | Free, no API key | — |
| Hosting | **Cloudflare Pages** | Free static hosting + HTTPS (required for PWA/camera) | — |
| Testing | **Vitest** (engine unit tests), Playwright later | Engine logic must be testable | — |
| Source control | GitHub (private) + GitHub Actions | Free | 2,000 CI min/month |

### Environments
| Env | Frontend | Backend |
|---|---|---|
| Local | `npm run dev` (Vite, http://localhost:5173) | `supabase start` (local Docker stack) |
| Prod | Cloudflare Pages | Supabase cloud (free project) |

Schema changes are written as SQL migrations locally and pushed to cloud with `supabase db push`.

### Fallback: local-first (no backend)
IndexedDB (Dexie.js) + JSON export/import. Use only if Supabase limits become a problem.

### Why not SAP stack (CAP/UI5/BTP)?
BTP trial expires and free tier is restrictive for an always-on personal app;
UI5 is less suited to a photo-heavy mobile UI. CAP concepts still inspire the domain model.

### SAP ↔ Web concept map (learning aid)
| SAP concept | Equivalent here |
|---|---|
| CDS entity / `db/schema.cds` | Postgres table / `supabase/migrations/*.sql` + TS types |
| CAP service / OData | Supabase auto-generated REST API (PostgREST) + `supabase-js` client |
| `@restrict` / XSUAA roles | Row Level Security (RLS) policies |
| CAP custom handler (`srv/*.js`) | Supabase Edge Function (Deno/TypeScript) |
| UI5 XML view + controller | React component (JSX + hooks) |
| UI5 JSONModel / binding | React state (`useState`) / TanStack Query cache |
| UI5 Router (manifest.json) | React Router |
| `cds watch` | `npm run dev` + `supabase start` |
| BTP destination / credential store | `.env.local` + Supabase secrets |

## 4. Architecture
```
[Phone/Browser PWA]
   ├─ Camera → compress → background removal (client)
   ├─ Outfit engine (pure TS, runs client-side)
   └─ supabase-js client
          ├─ Postgres (items, outfits, wear_log)  [RLS: owner only]
          ├─ Storage  (item images)
          └─ Edge Function `tag-item` → Gemini API (key stays server-side)
[Open-Meteo] ← weather for today's suggestions
```
The engine runs **client-side**: ~70 items yield at most a few thousand
candidates, evaluated in milliseconds.

### Planned folder structure
```
outfit-planner/
├── AGENTS.md / context.md / docs/devlog.md
├── .agents/skills/            # agent skills
├── src/
│   ├── domain/types.ts        # single source of truth for domain types
│   ├── engine/                # outfit engine (pure TS, no React/Supabase imports)
│   │   ├── rules/             # one file per rule + *.test.ts
│   │   └── index.ts
│   ├── features/              # wardrobe, outfits, today, settings
│   ├── lib/                   # supabase client, weather, image utils
│   └── components/ui/         # shadcn components
└── supabase/
    ├── migrations/            # SQL migrations
    └── functions/tag-item/    # Edge Function (Gemini)
```

## 5. Domain Model
### Item
| Field | Type | Notes |
|---|---|---|
| id | uuid | |
| owner_id | uuid | FK auth.users, used by RLS |
| image_path | text | background-removed WebP in Storage |
| slot | enum | MVP: `top`, `bottom`, `shoes`, `accessory`. Deferred: `outerwear`, `one_piece` |
| subcategory | text | t-shirt, shirt, jeans, chinos, sneakers… |
| colors | text[] | primary first; normalized palette names |
| pattern | enum | solid, stripes, checks, print, other |
| material | text | optional |
| formality | int 1–5 | 1 = gym, 3 = smart casual, 5 = formal |
| warmth | int 1–5 | for weather matching |
| seasons | enum[] | spring, summer, autumn, winter |
| layerable | bool | can go under outerwear / over a top |
| status | enum | available, laundry, stored, donated |
| favorite | bool | |
| times_worn, last_worn_at | int, date | derived from wear_log |
| notes | text | optional |

### Outfit
`id, owner_id, item_ids uuid[], occasion, score, source (engine|manual), rating (-1|0|1), created_at`

### WearLog
`id, owner_id, outfit_id, worn_on date, weather_snapshot jsonb, notes`

### Occasion (enum, extendable)
`gym, home, casual, smart_casual, work, date, formal`

## 6. Outfit Engine (core logic)
1. **Slot templates** (valid structures):
   - **MVP:** `top + bottom + shoes + [0..maxAccessories accessories]` (default `maxAccessories = 1`)
   - Later: add `[+ outerwear]` and `one_piece + shoes [...]`
   - Implemented in `src/engine/combinations.ts` (`generateCombinations`).
   - Size check: e.g. 25 tops × 15 bottoms × 8 shoes × (1 + 10 accessories) = 33,000 candidates → fine client-side.
2. **Hard constraints** (filter out):
   - any item with `status != available`
   - formality spread within outfit > 1
   - season/warmth incompatible with current temperature
   - more than one patterned main piece (configurable)
3. **Soft scoring** (0–100, weighted, weights configurable):
   - `color-harmony` (`0.25`): neutrals, monochrome, analogous, complementary + shoe/accessory match
   - `occasion-match` (`0.25`): formality match with requested occasion
   - `weather-match` (`0.20`): top + bottom warmth vs current temperature
   - `recency-penalty` (`0.15`): penalizes main pieces worn in the last 2 days
   - `feedback-score` (`0.10`): boosts liked combos (`1.0`), penalizes disliked (`0.0`)
   - `favorites-boost` (`0.05`): fraction of favorite pieces
4. **Output:** top N **diverse** outfits (avoid results differing only by one accessory/shoe).
5. **Optional LLM layer (later):** send top candidates to Gemini to choose/explain
   ("why this works"). The LLM must **never invent items** not in the wardrobe.

Rules live in `src/engine/rules/`, one rule per file, each with unit tests.

## 7. Roadmap
| Phase | Scope | Done when | Status |
|---|---|---|---|
| 0 | Setup: Node, Docker, Supabase CLI, repo, Vite+TS PWA, local Supabase, Auth, deploy | Empty app deployed & installable on phone | ✅ Done |
| 1 | Wardrobe CRUD + photo capture + compression + storage | I can add/edit/list items | ✅ Done |
| 2 | Outfit engine v1 (rules + scoring) + "Generate" screen | Top 10 outfits shown for an occasion | ✅ Done |
| 3 | Weather + wear log + feedback loop | Daily suggestion uses weather & history | ✅ Done (push migration to cloud) |
| 4 | Auto-tagging (Gemini) + background removal | Adding an item takes < 30 s | 🟡 Gemini auto-tagging (`tag-item`) built & tested; bg removal optional |
| 5 | Nice-to-haves: outfit calendar, stats (cost-per-wear, unworn items), packing lists | — | ⬜ |

## 8. Conventions
- TypeScript `strict`; no `any` in engine code.
- `src/engine/` is pure: no React, no Supabase imports (easy to test).
- Domain types (`src/domain/types.ts`) mirror SQL migrations; regenerate DB types with `supabase gen types typescript`.
- Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`…).
- Secrets only in `.env.local` / Supabase secrets — never committed.
- Every session ends with a devlog entry (`docs/devlog.md`).

## 9. Decisions Log (ADR-lite)
| # | Date | Decision | Reason |
|---|---|---|---|
| 1 | 2026-12-09 | React + Vite PWA + Supabase | $0, SQL-familiar, mobile camera support |
| 2 | 2026-12-09 | Rule-based engine first, LLM optional | Deterministic, testable, free, no hallucinated items |
| 3 | 2026-12-09 | Local Supabase (CLI + Docker) for dev/testing, cloud for prod | Free local testing, avoids touching prod data |
| 4 | 2026-12-09 | Gemini free tier accepted for auto-tagging | Clothing photos not sensitive |
| 5 | 2026-12-09 | English for docs, code and UI | Owner preference |
| 6 | 2026-12-09 | MVP slots: top, bottom, shoes, accessory (outerwear/one_piece deferred) | Owner preference; keeps engine simple |
| 7 | 2026-12-09 | Pin Vite 6 / Vitest 3 | Installed Node is 20.11; Vite 7+ needs Node ≥ 20.19. Upgrade Node 22 LTS later, then bump |
| 8 | 2026-12-09 | Supabase CLI as npm devDependency (`npx supabase`) | No global install, version pinned per project |
| 9 | 2026-12-09 | Email + password auth (not magic link) | Single user; avoids free-tier email rate limits |
| 10 | 2026-12-09 | Private image bucket + signed URLs, folder per user | Photos not publicly reachable; storage RLS by folder |
| 11 | 2026-12-09 | Client-side WebP compression (≤1024px, q=0.8) | ~150 KB/photo keeps storage far under 1 GB |
| 12 | 2026-12-09 | Greedy diversity re-ranking (`top+bottom` pairs first, then backfill) | Keeps top results varied without hiding valid combos on small wardrobes |
| 13 | 2026-12-09 | Use `gemini-3.5-flash-lite` with `responseSchema` in `tag-item` | `2.5-flash` retired for new keys; structured output enforces domain enums |

## 10. Lessons Learned (promoted from devlog)
- Antigravity always loads `AGENTS.md`; skills in `.agents/skills/` load on demand — keep always-on rules short.
- Supabase CLI must run outside the agent sandbox (writes `~/.supabase`; talks to Docker).
- Always `Set-Location` into the project folder in agent terminal commands.
- Node 20 + supabase-js: no native WebSocket → stub `realtime.transport` in Node scripts (browser fine). Upgrade to Node 22.
- PowerShell flags stderr output as exit code 1 — check actual output before assuming failure.
- Run `npm run smoke` after any migration/RLS change.
- Keeping `src/engine/` pure TypeScript (zero React/Supabase imports) makes unit tests instant (~84 ms for 24 tests) and easy to reason about.
- Supabase cloud needs explicit `GRANT`s on new tables (local didn't) → include them in every table migration.
- `VITE_*` env vars are build-time → redeploy after changing them in Cloudflare.

## 11. Open Questions
- Domain/URL name for the deployed app.
- How many accessories per outfit by default (currently 1)?
- When to add `outerwear` (likely together with weather in Phase 3).
