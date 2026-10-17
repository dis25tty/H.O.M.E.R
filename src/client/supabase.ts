import { createClient, type Session } from "@supabase/supabase-js";

const env = (import.meta as ImportMeta & {
  env: Record<string, string | undefined>;
}).env;
const url = String(env.VITE_SUPABASE_URL || "").trim();
const anonKey = String(env.VITE_SUPABASE_ANON_KEY || "").trim();

export const cloudEnabled = Boolean(url && anonKey);
export const supabase = cloudEnabled
  ? createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export async function cloudSession(): Promise<Session | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}
