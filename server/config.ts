import type { SupabaseClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

export const PORT = Number(process.env.PORT) || 3001;

export interface SupabaseConfig {
  url: string | undefined;
  key: string | undefined;
}

export function getSupabaseConfig(): SupabaseConfig {
  return { url: undefined, key: undefined };
}

export function getSupabase(): SupabaseClient | null {
  return null;
}
