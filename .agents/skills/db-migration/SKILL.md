---
name: db-migration
description: Safely change the Supabase/Postgres schema (tables, columns, enums, RLS policies, storage buckets) using SQL migrations, test locally, regenerate TypeScript types, and push to the cloud project.
---

# Database Migration (Supabase)

> SAP analogy: like changing `db/schema.cds` and redeploying, but explicit SQL migration files are the source of truth.

## Rules
- **Never** change the schema through the cloud Supabase Studio UI. Always via migration files.
- Every table has `owner_id uuid references auth.users not null default auth.uid()` and **RLS enabled** with owner-only policies.
- Keep `src/domain/types.ts` and `context.md › 5. Domain Model` in sync with the schema.

## Steps
1. Make sure the local stack is running: `supabase start` (requires Docker Desktop).
2. Create a migration: `supabase migration new <short_snake_case_name>`.
3. Write SQL in the new file under `supabase/migrations/`. For new tables include:
   ```sql
   alter table public.<table> enable row level security;
   create policy "<table>_owner_all" on public.<table>
     for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
   ```
4. Apply locally from scratch: `supabase db reset` (re-runs all migrations + `supabase/seed.sql`).
5. Regenerate types: `supabase gen types typescript --local > src/lib/database.types.ts`.
6. Update `src/domain/types.ts` and `context.md › 5` if the domain changed.
7. Run tests and the app locally to verify.
8. Push to cloud **only after confirming with the user**: `supabase db push`.
9. Record the change in the devlog.
