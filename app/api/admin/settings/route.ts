import { admin, fail, json, readJson, str } from '@/lib/server/api';
import { db } from '@/lib/server/db';

export const PUT = admin(async (req) => {
  const b = await readJson(req);
  const row = {
    id: 1,
    site_title: str(b.site_title, 120) || 'ETİC',
    about_text: str(b.about_text, 8000),
    mission_text: str(b.mission_text, 4000),
    vision_text: str(b.vision_text, 4000),
    whatsapp_number: str(b.whatsapp_number, 40),
    instagram_username: str(b.instagram_username, 200),
    address_text: str(b.address_text, 500),
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await db().from('site_settings').upsert(row).select().single();
  if (error) return fail(`Kaydedilemedi: ${error.message}`, 500);
  return json({ settings: data });
});
