import { admin, json } from '@/lib/server/api';
import { db, missingEnv } from '@/lib/server/db';
import { EMPTY_SETTINGS } from '@/lib/types';

export const dynamic = 'force-dynamic';

export const GET = admin(async () => {
  const missing = missingEnv();
  if (missing.length) {
    return json({ ready: false, problem: `Veritabanı bağlı değil. Eksik ayar: ${missing.join(', ')}`,
      settings: EMPTY_SETTINGS, slides: [], projects: [] });
  }
  const client = db();
  const [s, sl, pr] = await Promise.all([
    client.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    client.from('hero_slides').select('*').order('created_at', { ascending: true }),
    client.from('projects').select('*').order('created_at', { ascending: false }),
  ]);
  const err = s.error || sl.error || pr.error;
  if (err) {
    return json({ ready: false,
      problem: `Veritabanı okunamadı: ${err.message}. supabase/schema.sql dosyasını Supabase'de çalıştırdınız mı?`,
      settings: EMPTY_SETTINGS, slides: [], projects: [] });
  }
  return json({
    ready: true,
    settings: { ...EMPTY_SETTINGS, ...(s.data || {}) },
    slides: sl.data || [],
    projects: pr.data || [],
  });
});
