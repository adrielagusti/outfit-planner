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
