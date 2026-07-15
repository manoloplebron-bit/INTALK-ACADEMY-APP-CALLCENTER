import { createClient } from '@supabase/supabase-js';

const metaEnv = (import.meta as any).env || {};
const procEnv = typeof process !== 'undefined' ? (process.env || {}) : {};

// Read ONLY from environment. No credentials are hardcoded in source.
const rawUrl = (metaEnv.VITE_SUPABASE_URL ||
                metaEnv.NEXT_PUBLIC_SUPABASE_URL ||
                procEnv.VITE_SUPABASE_URL ||
                procEnv.NEXT_PUBLIC_SUPABASE_URL ||
                '').toString();

const rawKey = (metaEnv.VITE_SUPABASE_ANON_KEY ||
                metaEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
                procEnv.VITE_SUPABASE_ANON_KEY ||
                procEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
                '').toString();

export const hasSupabaseConfig = !!(rawUrl.trim() && rawKey.trim());

let supabaseClient: any = null;

if (hasSupabaseConfig) {
  const supabaseUrl = rawUrl.trim().replace(/\/+$/, '').replace(/\/rest\/v1\/?$/, '');
  const supabaseAnonKey = rawKey.trim();
  try {
    supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
  } catch (error) {
    if ((import.meta as any).env?.DEV) console.warn('Failed to initialize Supabase client:', error);
  }
} else if ((import.meta as any).env?.DEV) {
  console.warn('Supabase env vars not set — running in local/offline demo mode.');
}

export const supabase = supabaseClient;
