-- Add `outerwear` to `public.item_slot` enum for jackets, hoodies, coats, blazers.
alter type public.item_slot add value if not exists 'outerwear';
