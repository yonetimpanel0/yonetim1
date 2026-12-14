import { admin, fail, json, readJson, str } from '@/lib/server/api';
import { db } from '@/lib/server/db';

export const POST = admin(async (req) => {
  const b = await readJson(req);
  const title = str(b.title, 200);
  if (!title) return fail('Lütfen proje başlığı girin.');
  const images = (Array.isArray(b.images) ? b.images : [])
    .filter((u): u is string => typeof u === 'string' && /^https?:\/\//.test(u))
    .slice(0, 200);
  const status = b.status === 'devam' ? 'devam' : 'bitti';
  const { data, error } = await db()
    .from('projects')
    .insert({ title, description: str(b.description, 4000), images, status })
    .select()
    .single();
  if (error) return fail(`Eklenemedi: ${error.message}`, 500);
  return json({ project: data });
});
