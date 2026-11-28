import 'server-only';
import { db, missingEnv } from './db';
import type { HeroSlide, ProjectItem, SiteSettings } from '@/lib/types';

export interface SiteData {
  settings: SiteSettings | null;
  slides: HeroSlide[];
  projects: ProjectItem[];
}

/** Ana sayfa verisi. Hata olursa siteyi çökertmez; boş sayfa gösterir ve sunucu günlüğüne yazar. */
export async function loadSiteData(): Promise<SiteData> {
  const empty: SiteData = { settings: null, slides: [], projects: [] };
  if (missingEnv().length) {
    console.error('[site] Veritabanı ayarı eksik:', missingEnv().join(', '));
    return empty;
  }
  try {
    const client = db();
    const [s, sl, pr] = await Promise.all([
      client.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      client.from('hero_slides').select('*').order('created_at', { ascending: true }),
      client.from('projects').select('*').order('created_at', { ascending: false }),
    ]);
    for (const r of [s, sl, pr]) if (r.error) console.error('[site] Okuma hatası:', r.error.message);
    return {
      settings: (s.data as SiteSettings | null) ?? null,
      slides: (sl.data as HeroSlide[] | null) ?? [],
      projects: ((pr.data as ProjectItem[] | null) ?? []).map((p) => ({ ...p, images: p.images || [] })),
    };
  } catch (err) {
    console.error('[site] Beklenmeyen hata:', err);
    return empty;
  }
}
