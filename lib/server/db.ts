import 'server-only';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

export const BUCKET = 'site-images';

/** Sunucuda (tarayıcıya hiç gönderilmeyen) ortam değişkenleri. */
function readEnv() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  return { url, key };
}

/** Eksik ortam değişkenlerinin adları (boşsa her şey tamam). */
export function missingEnv(): string[] {
  const { url, key } = readEnv();
  const missing: string[] = [];
  if (!url) missing.push('SUPABASE_URL');
  if (!key) missing.push('SUPABASE_SERVICE_ROLE_KEY');
  return missing;
}

let cached: SupabaseClient | null = null;

export function db(): SupabaseClient {
  if (cached) return cached;
  const { url, key } = readEnv();
  if (!url || !key) {
    throw new ConfigError(
      `Veritabanı bağlı değil. Eksik ayar: ${missingEnv().join(', ')}`
    );
  }
  cached = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return cached;
}

export class ConfigError extends Error {}
