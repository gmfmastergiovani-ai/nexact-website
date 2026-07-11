import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const getSupabaseConfig = () => {
  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;

  if (!url || !anonKey) return null;
  return { anonKey, url };
};

export const isSupabaseConfigured = () => Boolean(getSupabaseConfig());

export const createSupabaseBrowserlessClient = (): SupabaseClient | null => {
  const config = getSupabaseConfig();
  if (!config) return null;

  return createClient(config.url, config.anonKey, {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: false,
      persistSession: true,
    },
  });
};
