# Development Log

> Append-only. **Newest entry on top.** Promote important lessons to
> `context.md › Lessons Learned` and decisions to `context.md › Decisions Log`.

## Entry template
```markdown
### YYYY-MM-DD — <short title>
**Phase:** <0-5>  **Time spent:** <h>
**Done:**
- …
**Learned:**
- … (tech, gotchas, SAP-vs-web comparisons)
**Problems / blockers:**
- …
**Next:**
- …
```

---

### 2026-12-10 — v0.4.1: Outfits mobile layout, accessory grouping, version rule
**Phase:** 3 / 4  **Time spent:** ~0.2h
**Done:**
- Added rule #8 in `AGENTS.md`: always bump `package.json` version on every feature/fix (`0.4.1`).
- Accessory grouping (`accessoryGroup` in `combinations.ts`): infers hat/glasses/watch/belt/bag/scarf from both `subcategory` and `name`, so two hats never pair even when `Type` is blank (`npm test`: 36/36 passing).
- Redesigned `OutfitsPage.tsx` card & weather bar for narrow mobile screens: `Score` badge no longer wraps, action buttons sit on the top row, and breakdown metrics wrap cleanly underneath.
**Learned:**
- Checking only `subcategory` misses items where the user only entered `name` (e.g. `"Black cap"` with empty `subcategory`) → infer group from `name` + `subcategory`.
**Problems / blockers:**
- None.
**Next:**
- Push DB migrations (`npx supabase db push`), deploy `tag-item`, and `git push` to update Cloudflare Pages to `v0.4.1`.

---

### 2026-12-10 — Multiple accessories (≤3) + SVG garment illustrations
**Phase:** 3 / 4  **Time spent:** ~0.2h
**Done:**
- Engine (`combinations.ts`): skips combining two accessories with the same `subcategory` (e.g. won't pair two hats) and tested up to 3 accessories (`npm test`: 35/35 passing).
- Outfits UI (`OutfitsPage.tsx`): increased Accessories dropdown limit to `≤ 3` (e.g. glasses + hat + watch).
- No-photo items (`ItemThumb.tsx`): replaced flat color blocks with color-tinted SVG garment silhouettes (tee, shirt, hoodie, jacket, pants, shorts, shoes, hat, glasses, watch, belt) + stripe/check patterns on white.
**Learned:**
- SVG silhouettes tinted by `colors[0]` + `pattern` give immediate visual outfit previews for basic staples at `$0` and 0 ms latency.
**Problems / blockers:**
- None.
**Next:**
- Deploy & test on iPhone.

---

### 2026-12-10 — v0.4.0: outerwear slot + smart white-background skip
**Phase:** 3 / 4  **Time spent:** ~0.4h
**Done:**
- Added `outerwear` slot (jackets, coats, blazers, zip-up hoodies):
  - DB migration `20261210000001_add_outerwear_slot.sql` (`ALTER TYPE public.item_slot ADD VALUE 'outerwear'`).
  - Updated `generateCombinations` (`top × bottom × [null | outerwear] × shoes × 0..N accessories`), `weather-match` (outerwear warmth + hot/chilly adjustment), `WardrobePage`, `OutfitsPage`, `outfitsApi`, and `tag-item` prompt.
- Smart white-background detection (`hasPlainWhiteBackground` in `src/lib/image.ts`): samples the outer 2px border; if ≥ 85% near-white, skips `@imgly/background-removal` (no 24 MB WASM download for store screenshots).
- Cleaned header version badge to `v0.4.0` (removed git SHA).
- `npm test`: 34/34 passing; `npm run build`: clean.
**Learned:**
- Sampling a 64×64 border ring in `<canvas>` takes < 5 ms and avoids running a 24 MB WASM segmentation model on store screenshots that are already on white.
**Problems / blockers:**
- None.
**Next:**
- Push migrations (`npx supabase db push`), deploy `tag-item` (`npx supabase functions deploy tag-item`), and `git push`.

---

### 2026-12-10 — Phase 4 complete: automatic white-background removal
**Phase:** 4  **Time spent:** ~0.3h
**Done:**
- Installed `@imgly/background-removal` (WASM, `$0`) and added `prepareItemPhoto` (`src/lib/image.ts`): pre-scales to 1024px, removes background in-browser, composites onto `#ffffff` white, compresses to WebP, with graceful fallback if offline/error.
- Wired into `ItemFormPage.tsx` automatically when picking a photo, before AI auto-tagging.
- Excluded `**/*.wasm` from Workbox PWA precache in `vite.config.ts` (23.9 MB ONNX WASM loads on-demand instead of failing the 2 MiB precache limit).
- `npm test`: 33/33 passing; `npm run build`: clean.
**Learned:**
- `@imgly/background-removal` bundles a 23.9 MB `.wasm` file that exceeds Workbox's 2 MiB default precache limit → use `workbox.globIgnores: ['**/*.wasm']` and dynamic `import()` so initial page load stays fast.
**Problems / blockers:**
- None.
**Next:**
- Push DB migration, `tag-item`, and `git push` to test on iPhone.
- Phase 5 (nice-to-haves): `outerwear` slot, outfit calendar, wardrobe stats, packing lists.

---

### 2026-12-10 — Phase 3: Open-Meteo weather, wear log & feedback loop
**Phase:** 3  **Time spent:** ~0.5h
**Done:**
- DB migration `20261210000000_outfits_and_wear_log.sql`: added `outfits` (ratings) and `wear_log` (worn dates + weather snapshot) with RLS and explicit `GRANT`s for `authenticated`.
- Weather client (`src/lib/weather.ts`): Open-Meteo current temperature/conditions (`$0`, no key) with browser geolocation + 30-min `localStorage` cache + manual `− / +` temp override.
- Engine rules: `weather-match` (0.20), `recency-penalty` (0.15), `feedback-score` (0.10); rebalanced `color-harmony` (0.25), `occasion-match` (0.25), `favorites-boost` (0.05).
- Outfits UI (`OutfitsPage.tsx`, `outfitsApi.ts`): weather bar, 👍/👎 rating buttons, `👕 Worn today` logging, and **Recently worn** list.
- UI polish: single photo picker button (triggers iOS/Android native library + camera sheet) and header version badge (`v0.3.0 · <git-sha>` via Vite `define`).
- `npm test`: 33/33 tests passing across 10 files; `npm run build`: clean.
**Learned:**
- Keeping `wear_log` resilient (`try/catch` on load) ensures the Outfits tab still works even before a new migration is pushed to cloud.
**Problems / blockers:**
- None.
**Next:**
- Push Phase 3 migration (`npx supabase db push`), deploy `tag-item` (`npx supabase functions deploy tag-item`), and `git push` to update Cloudflare Pages.
- Phase 4/5 optional polish: background removal, `outerwear` slot, outfit calendar/stats.

---

### 2026-12-10 — Cloud fixes, photo library, store screenshots
**Phase:** 1 / 4  **Time spent:** ~0.5h
**Done:**
- Fixed `[object Object]` errors: `formatError()` helper for Supabase/PostgREST error objects.
- Fixed `permission denied for table items` on cloud: migration `20261209000001_grant_items.sql` grants table privileges to `authenticated` (RLS still applies).
- Item form: separate **📷 Take photo** (camera) and **🖼️ From library** buttons.
- `tag-item` prompt now handles online store / order screenshots (uses product title, ignores prices and UI).
- Evaluated Shopify import: no consumer API for purchases across stores. Options: product URL import (`/products/<handle>.json`), screenshot import, Gmail order emails. **Decision:** screenshot each item and upload via library (no new code needed).
**Learned:**
- Supabase cloud does not auto-grant table privileges like local did → always include explicit `GRANT`s in migrations.
- Supabase errors are plain objects, not `Error` instances → `String(e)` gives `[object Object]`.
- `<input capture="environment">` forces the camera on mobile; omit it to get the photo library picker.
- Vite `VITE_*` env vars are baked in at build time → changing them in Cloudflare requires a new deployment.
**Problems / blockers:**
- Local `supabase db reset` hung (timed out) — not investigated yet.
**Next:**
- Deploy updated `tag-item` and push frontend.
- Phase 3: weather + wear log + feedback loop.

---

### 2026-12-09 — Phase 0/1 complete: Cloud Deploy (Supabase Cloud + Cloudflare Pages)
**Phase:** 0 / 1  **Time spent:** ~0.5h
**Done:**
- Created private GitHub repo (`adrielagusti/outfit-planner`) and pushed `main`.
- Provisioned Supabase Cloud free project (`mzeuvinbpfwdufbneafm`), pushed migrations (`db push`), uploaded `GEMINI_API_KEY` secret, and deployed `tag-item` Edge Function.
- Deployed Vite PWA to Cloudflare Pages (`$0`) with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- Added `docs/architecture.md` with Mermaid infrastructure and flow diagrams.
**Learned:**
- Google Cloud Console displays `generativelanguage.googleapis.com` as **Gemini API**; free tier with no billing linked cannot incur charges.
- Supabase Dashboard shows the Publishable key / legacy `anon` key under **Project Settings → API Keys**, and Project URL under **Data API**.
**Problems / blockers:**
- None.
**Next:**
- Install PWA on iPhone (Safari → Share → Add to Home Screen) and catalog wardrobe items.
- Phase 3: Open-Meteo weather + wear log + like/dislike feedback loop.

---

### 2026-12-09 — Phase 4 (part 1): Gemini photo auto-tagging
**Phase:** 4  **Time spent:** ~0.5h
**Done:**
- Created `tag-item` Supabase Edge Function (`supabase/functions/tag-item/index.ts`) calling `gemini-3.5-flash-lite` with `responseSchema` to return structured JSON matching our domain enums.
- Added `blobToBase64` (`src/lib/image.ts`) and `tagItemPhoto` (`src/features/wardrobe/itemsApi.ts`) with enum/level validation.
- Wired auto-tagging into `ItemFormPage.tsx`: automatically pre-fills on new item photo selection + adds an `"✨ Auto-fill from photo"` retry button.
- Added `"fn:serve"` script in `package.json`.
- Tested end-to-end locally with `supabase functions serve --env-file supabase/.env.local` → Gemini returned valid structured JSON.
**Learned:**
- `gemini-2.5-flash` is retired for new projects; `gemini-3.5-flash-lite` is the current free-tier model.
- Google Cloud Console now displays `generativelanguage.googleapis.com` as **Gemini API** under API restrictions.
- Always test Edge Functions with a real API call locally before committing — caught the model deprecation immediately.
**Problems / blockers:**
- None.
**Next:**
- Option C: Cloud deploy (GitHub + Supabase Cloud + Cloudflare Pages) to use from iPhone.
- Option B: Phase 3 (Open-Meteo weather + wear log + feedback loop).

---

### 2026-12-09 — Phase 2: outfit rules engine v1 + occasion filter
**Phase:** 2  **Time spent:** ~0.5h
**Done:**
- Engine types & interfaces (`src/engine/types.ts`): `HardRule`, `SoftRule`, `EngineContext`, `ScoredOutfit`.
- Hard rules: `formality-spread` (max spread ≤ 1 across main pieces) and `pattern-clash` (≤ 1 patterned main piece), each with Vitest unit tests.
- Soft rules: `color-harmony` (0.45), `occasion-match` (0.40), `favorites-boost` (0.15), each with unit tests.
- Ranker (`src/engine/index.ts`): `rankOutfits` filters, scores (0–100), sorts, and diversifies top results across distinct `(top, bottom)` pairs.
- Outfits UI (`OutfitsPage.tsx`): occasion chips, accessories limit, valid/total counts, score badge + breakdown per outfit.
- `npm test`: 24/24 tests passing across 7 files; `npm run build`: clean.
**Learned:**
- Keeping `src/engine/` pure TypeScript (zero React/Supabase imports) makes testing instant (~84 ms for 24 tests) and mirrors CAP domain logic isolation.
- Greedy diversity re-ranking (unique `top+bottom` pairs first, then backfill) prevents small wardrobes from losing valid outfits while keeping large wardrobes varied.
**Problems / blockers:**
- None.
**Next:**
- Test with real wardrobe items in the browser.
- Phase 3: Open-Meteo weather integration + wear log + like/dislike feedback loop.

---

### 2026-12-09 — Phase 1: local Supabase, login, wardrobe CRUD
**Phase:** 0 → 1  **Time spent:** ~0.5h
**Done:**
- `npx supabase start` running locally (Docker); migration `init_items` applied; `.env.local` configured; empty `seed.sql`.
- Auth: **email + password** (`LoginPage`, `AuthProvider`). Chose over magic links to avoid email rate limits on Supabase free tier.
- Wardrobe: grid grouped by slot, add/edit/delete items, photo capture (`capture="environment"`), client-side compression to WebP (≤1024px), upload to private bucket, signed URLs for display, color-swatch fallback thumbnails.
- Outfits page now uses the real wardrobe (accessories ≤ 0/1/2 selector, paginated).
- Generated DB types (`src/lib/database.types.ts`) and used them in `itemsApi.ts`.
- `scripts/smoke-supabase.mjs` (`npm run smoke`): 10 end-to-end checks — signup, insert, owner default, storage folder policy, signed URL, cross-user RLS isolation, check constraint, delete. All green.
**Learned:**
- Local Supabase prints well-known **demo keys** — safe to use locally, never in prod.
- Storage RLS via folder convention: `(storage.foldername(name))[1] = auth.uid()::text` → each user only touches `<uid>/…`.
- Private bucket + `createSignedUrls` (batch) ≈ serving attachments through a protected service instead of public URLs.
- `owner_id default auth.uid()` means the client never sends the owner → can't spoof it (≈ CAP `@cds.on.insert: $user`).
- supabase-js on **Node 20 crashes without native WebSocket** (realtime client) → stub transport in Node scripts; browser unaffected. Another reason to upgrade to Node 22.
- Agent sandbox can't reach Docker ports on localhost → Supabase CLI and smoke tests run outside the sandbox.
- PowerShell treats any stderr output as an error (exit 1) even when the command succeeded — read the output, not just the exit code.
**Problems / blockers:**
- None blocking. Bundle is ~515 KB (warning) → code-split later if needed.
**Next:**
- Manually test on desktop: sign up, add a few items, check Outfits.
- Phase 2: engine rules (formality spread, color harmony, pattern clash) + scoring + occasion filter.
- Later in Phase 0: deploy (Cloudflare Pages + Supabase cloud) to use it from the phone.

---

### 2026-12-09 — Phase 0: project scaffold
**Phase:** 0  **Time spent:** ~0.5h
**Done:**
- Scaffolded Vite 6 + React 19 + TypeScript (strict) + Tailwind 4 + PWA plugin by hand (no generator).
- Domain types in `src/domain/types.ts`; MVP slots narrowed to **top, bottom, shoes, accessory**.
- Engine v0: `generateCombinations` (top × bottom × shoes × 0..N accessories, skips non-available items) + 7 Vitest tests — all green.
- App shell: Wardrobe and Outfits tabs; Outfits shows combinations from demo data.
- Supabase: `supabase init`, first migration `20261209000000_init_items.sql` (items table, enums, RLS owner-only, private `item-images` bucket).
- `git init`, README, `.env.example`.
**Learned:**
- Vite 7+ requires Node ≥ 20.19; local Node is 20.11 → pinned Vite 6 / Vitest 3. `@supabase/supabase-js` latest warns for Node < 22 (only matters for Node runtime, the browser bundle is fine). → Upgrade to Node 22 LTS.
- Supabase CLI writes to `~/.supabase`, so it must run outside the agent sandbox.
- The agent's terminal has no default working directory without an active workspace → always `Set-Location` into the project (or open it as workspace).
- RLS policy `owner_id = auth.uid()` ≈ CAP `@restrict: [{ grant: '*', where: 'owner = $user' }]`.
- Combinations for ~70 items stay in the tens of thousands → brute force client-side is fine.
**Problems / blockers:**
- Docker Desktop not running → `supabase start` pending.
- `npm audit`: 7 vulnerabilities in dev deps (to review, not blocking).
**Next:**
- Start Docker Desktop → `npx supabase start` → fill `.env.local`.
- Upgrade Node to 22 LTS.
- Phase 1: auth (magic link) + wardrobe CRUD with photo upload.

---

### 2026-12-09 — Project kickoff
**Phase:** 0  **Time spent:** 0.5h
**Done:**
- Defined goals, stack, domain model, engine rules and roadmap in `context.md`.
- Created `AGENTS.md`, this devlog, and agent skills (`devlog-entry`, `add-domain-rule`, `db-migration`).
- Decisions: React + Vite PWA + Supabase; local Supabase via CLI + Docker for testing; Gemini free tier for tagging; English everywhere.
**Learned:**
- Antigravity loads `AGENTS.md` always; skills in `.agents/skills/` load on demand, so long docs belong in skills/devlog, not in always-on rules.
- Supabase maps well to SAP concepts: tables ≈ CDS entities, RLS ≈ `@restrict`, Edge Functions ≈ CAP custom handlers (see concept map in `context.md`).
**Problems / blockers:**
- None.
**Next:**
- Phase 0: install Node LTS, Docker Desktop, Supabase CLI; scaffold Vite + React + TS; `git init`; `supabase init` + `supabase start`.
