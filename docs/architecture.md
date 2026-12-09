# Outfit Planner — Infrastructure & Architecture

This document visualizes how the Outfit Planner runs in **production ($0 cloud)** and **local development**, along with its main data flows.

---

## 1. Production Infrastructure ($0 Free-Tier Stack)

```mermaid
flowchart LR
    subgraph User["Your Devices"]
        phone["iPhone / Browser (PWA)"]
    end

    subgraph Hosting["Cloudflare Pages ($0)"]
        cdn["Static Assets + HTTPS + Service Worker"]
    end

    subgraph Supabase["Supabase Cloud ($0 Free Tier)"]
        auth["Supabase Auth (Email + Password / JWT)"]
        db["Postgres DB + RLS (items, outfits, wear_log)"]
        storage["Private Storage Bucket (item-images)"]
        edge["Edge Function: tag-item (Deno / TS)"]
    end

    subgraph External["External APIs ($0)"]
        gemini["Gemini Flash API (Vision JSON)"]
        meteo["Open-Meteo API (Weather)"]
    end

    phone -- "HTTPS / PWA install" --> cdn
    phone -- "Sign in / JWT" --> auth
    phone -- "PostgREST + RLS" --> db
    phone -- "Upload WebP / Signed URLs" --> storage
    phone -- "Photo for auto-tagging" --> edge
    edge -- "API Key in Secrets" --> gemini
    phone -- "Today's temp (Phase 3)" --> meteo
```

### Component Breakdown (with SAP Equivalents)

| Layer | Technology | Role | Free-Tier Limits | SAP Equivalent |
|---|---|---|---|---|
| **Frontend** | React + Vite + TS PWA | UI, client-side WebP compression, pure TS outfit engine | Unlimited (runs on device) | SAPUI5 / Fiori Launchpad |
| **Hosting** | Cloudflare Pages | Serves static bundle over HTTPS (required for iPhone camera & PWA) | Unlimited bandwidth, 500 builds/mo | BTP HTML5 App Repo |
| **Auth** | Supabase Auth | Email/password login, issues JWTs | 50,000 MAU | XSUAA |
| **Database** | Supabase Postgres | Stores `items`, `outfits`, `wear_log` with Row-Level Security (`owner_id = auth.uid()`) | 500 MB (pauses after 7 days idle) | HANA Cloud + CDS `@restrict` |
| **Storage** | Supabase Storage | Private `item-images` bucket (`<user_id>/<item_id>.webp`), accessed via signed URLs | 1 GB (~5,000 photos; 70 items ≈ 10 MB) | Document Management / Attachment Service |
| **Serverless** | Supabase Edge Functions | Runs `tag-item` server-side so the Gemini API key stays secret (Phase 4) | 500,000 invocations/mo | CAP Custom Handler (`srv/*.ts`) |
| **AI Vision** | Gemini Flash API | Suggests garment `name`, `slot`, `colors`, `pattern`, `formality`, `warmth` (Phase 4) | Free tier rate limits | SAP AI Core |
| **Weather** | Open-Meteo | Current temperature & conditions (Phase 3) | Free, no API key | External REST Destination |

---

## 2. Local Development & Testing Stack

```mermaid
flowchart LR
    dev["Browser (localhost:5173)"]
    vite["Vite Dev Server (npm run dev)"]
    vitest["Vitest (npm test — pure TS engine)"]
    smoke["Smoke Script (npm run smoke)"]

    subgraph Docker["Docker Desktop (Local Supabase)"]
        studio["Studio UI (localhost:54323)"]
        localApi["Local API Gateway (localhost:54321)"]
        localPg["Local Postgres (localhost:54322)"]
        localAuth["Local Auth + Storage"]
    end

    dev --> vite
    vite --> localApi
    smoke --> localApi
    localApi --> localPg
    localApi --> localAuth
    studio --> localPg
```

- **Local testing:** `npx supabase start` spins up the entire backend locally in Docker so you never touch production data while developing.
- **Migrations:** Schema changes live in `supabase/migrations/*.sql`, tested via `npm run db:reset`, typed via `npm run db:types`, and pushed to cloud with `npx supabase db push`.

---

## 3. Core Flows

### A. Adding a Clothing Item (with Phase 4 Auto-Tagging)

```mermaid
sequenceDiagram
    participant U as Phone / Browser
    participant C as Canvas Compressor
    participant E as Edge Function (tag-item)
    participant G as Gemini Flash
    participant S as Supabase DB & Storage

    U->>C: Pick / take photo
    C-->>U: Compressed WebP (~150 KB, <= 1024px)
    opt Phase 4: Auto-tagging
        U->>E: Send compressed image
        E->>G: Vision prompt + JSON schema
        G-->>E: Structured attributes
        E-->>U: Pre-fill form (name, slot, colors, formality...)
    end
    U->>U: Review & tap Save
    U->>S: INSERT into items (RLS checks owner_id)
    U->>S: Upload WebP to item-images/<uid>/<item>.webp
```

### B. Generating Outfit Ideas (Client-Side Engine)

```mermaid
flowchart TD
    items["Available Wardrobe Items (50-70 items)"] --> gen["1. generateCombinations (top x bottom x shoes x 0..N accessories)"]
    gen --> hard["2. Hard Rules (formality-spread <= 1, pattern-clash <= 1, weather in Phase 3)"]
    hard --> soft["3. Soft Scoring 0-100 (color-harmony 0.45, occasion-match 0.40, favorites 0.15)"]
    soft --> div["4. Greedy Diversity Re-ranking (unique top+bottom pairs first)"]
    div --> ui["5. Outfits UI (ranked cards + score breakdown)"]
```
