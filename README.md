# Outfit Planner

Personal PWA that generates outfit ideas from my own wardrobe.
See [`context.md`](context.md) for goals, stack, domain model and roadmap, [`docs/architecture.md`](docs/architecture.md) for infrastructure diagrams, and [`docs/devlog.md`](docs/devlog.md) for progress.

## Prerequisites
- Node.js (22 LTS recommended; currently works on 20.11 with pinned Vite 6)
- Docker Desktop (running) — for the local Supabase stack

## Getting started
```powershell
npm install
npx supabase start          # first run downloads Docker images (a few GB)
copy .env.example .env.local # paste API URL + anon key printed by `supabase start`
npm run dev                 # http://localhost:5173
```

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server (≈ `cds watch`) |
| `npm test` | Vitest unit tests (engine) |
| `npm run build` | Typecheck + production build (PWA) |
| `npm run db:start` / `db:stop` | Start/stop local Supabase |
| `npm run db:reset` | Recreate local DB from `supabase/migrations` |
| `npm run db:types` | Regenerate `src/lib/database.types.ts` |

Local Supabase Studio (DB admin UI): http://127.0.0.1:54323
