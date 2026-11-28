import { admin, fail, json, readJson, str } from '@/lib/server/api';
import { db } from '@/lib/server/db';

export const POST = admin(async (req) => {
  const b = await readJson(req);
  const image_url = str(b.image_url, 2000);
  if (!/^https?:\/\//.test(image_url)) return fail('Geçersiz görsel adresi.');
  const { data, error } = await db()
    .from('hero_slides')
    .insert({ image_url, caption: str(b.caption, 300) })
    .select()
    .single();
  if (error) return fail(`Eklenemedi: ${error.message}`, 500);
  return json({ slide: data });
});
