-- Phase 3: saved/rated outfits + wear log history.
-- Includes explicit GRANTs for Supabase Cloud's `authenticated` role alongside RLS.

create table public.outfits (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_ids   uuid[] not null,
  occasion   text not null default 'casual',
  score      smallint,
  rating     smallint not null default 0 check (rating in (-1, 0, 1)),
  created_at timestamptz not null default now()
);

create index outfits_owner_idx on public.outfits (owner_id, created_at desc);

alter table public.outfits enable row level security;
create policy "outfits_owner_all" on public.outfits
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

grant select, insert, update, delete on public.outfits to authenticated;

create table public.wear_log (
  id               uuid primary key default gen_random_uuid(),
  owner_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  outfit_id        uuid references public.outfits (id) on delete set null,
  item_ids         uuid[] not null,
  occasion         text not null default 'casual',
  worn_on          date not null default current_date,
  weather_snapshot jsonb,
  notes            text,
  created_at       timestamptz not null default now()
);

create index wear_log_owner_date_idx on public.wear_log (owner_id, worn_on desc);

alter table public.wear_log enable row level security;
create policy "wear_log_owner_all" on public.wear_log
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

grant select, insert, update, delete on public.wear_log to authenticated;
