import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Server-only Supabase access. The secret key bypasses RLS, so this module
// must never be imported from a client component ("server-only" enforces it).

export class MissingConfigError extends Error {
  constructor() {
    super("Database not configured: set SUPABASE_URL and SUPABASE_SECRET_KEY.");
    this.name = "MissingConfigError";
  }
}

export function isDbConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY);
}

let client: SupabaseClient | null = null;

// Created lazily so `npm run build` works without env vars.
export function getSupabase(): SupabaseClient {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new MissingConfigError();
  if (!client) {
    client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}
