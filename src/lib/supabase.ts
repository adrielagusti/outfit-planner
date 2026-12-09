import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anonKey && !anonKey.startsWith('replace-'));

/** Supabase client (≈ the OData model in UI5: one shared instance for data access). */
export const supabase = isSupabaseConfigured ? createClient(url!, anonKey!) : null;

/** Extracts a readable message from Error instances or Supabase/PostgREST error objects. */
export function formatError(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (err && typeof err === 'object' && 'message' in err) return String((err as { message: unknown }).message);
  return String(err);
}
