import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null | undefined;

/**
 * Server-only Supabase client using the service role key.
 * Row Level Security is ON for every table with no public policies, so the
 * browser can never read the database directly; all access goes through
 * our API routes, which check the Pi session first.
 *
 * Returns null when env vars are missing so the app still runs locally.
 */
export function db(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  client = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  if (!client) console.warn("[hearth] Supabase not configured: data will not be saved.");
  return client;
}
