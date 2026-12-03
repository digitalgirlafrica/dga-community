import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** True once the Supabase env vars are configured. */
export const supabaseConfigured = Boolean(url && anonKey);

// Browser client uses the public anon key only. Never ship the service-role key.
// PKCE keeps auth codes in the query string so they don't clash with hash routing.
export const supabase = supabaseConfigured
  ? createClient(url!, anonKey!, { auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true } })
  : null;
