-- Phase 0/1: wardrobe items + image bucket.
-- SAP analogy: this file ≈ db/schema.cds; RLS policies ≈ @restrict annotations.

create type public.item_slot as enum ('top', 'bottom', 'shoes', 'accessory');
create type public.item_pattern as enum ('solid', 'stripes', 'checks', 'print', 'other');
create type public.item_season as enum ('spring', 'summer', 'autumn', 'winter');
create type public.item_status as enum ('available', 'laundry', 'stored', 'donated');

create table public.items (
  id           uuid primary key default gen_random_uuid(),
  owner_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name         text not null,
  slot         public.item_slot not null,
  subcategory  text,
  colors       text[] not null default '{}',
  pattern      public.item_pattern not null default 'solid',
  material     text,
  formality    smallint not null default 3 check (formality between 1 and 5),
  warmth       smallint not null default 3 check (warmth between 1 and 5),
  seasons      public.item_season[] not null default '{spring,summer,autumn,winter}',
  status       public.item_status not null default 'available',
  favorite     boolean not null default false,
  image_path   text,
  notes        text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index items_owner_slot_idx on public.items (owner_id, slot);

alter table public.items enable row level security;

create policy "items_owner_all" on public.items
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- Keep updated_at fresh
create function public.set_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger items_set_updated_at before update on public.items
  for each row execute function public.set_updated_at();

-- Private bucket for item photos; files stored under "<owner_id>/<file>"
insert into storage.buckets (id, name, public) values ('item-images', 'item-images', false);

create policy "item_images_owner_all" on storage.objects
  for all to authenticated
  using (bucket_id = 'item-images' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'item-images' and (storage.foldername(name))[1] = auth.uid()::text);
