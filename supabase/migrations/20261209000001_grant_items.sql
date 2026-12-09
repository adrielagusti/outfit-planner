-- Grant table privileges to the `authenticated` role on Supabase Cloud
-- (RLS policy `items_owner_all` still restricts rows to `owner_id = auth.uid()`).
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.items to authenticated;
