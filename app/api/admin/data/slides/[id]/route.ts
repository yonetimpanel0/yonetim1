import { admin, fail, json, readJson, str } from '@/lib/server/api';
import { db } from '@/lib/server/db';
import { removeStoredImages } from '@/lib/server/images';

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = admin<Ctx>(async (req, { params }) => {
  const { id } = await params;
  const b = await readJson(req);
  const { error } = await db().from('hero_slides').update({ caption: str(b.caption, 300) }).eq('id', id);
  if (error) return fail(`Güncellenemedi: ${error.message}`, 500);
  return json({ ok: true });
});

export const DELETE = admin<Ctx>(async (_req, { params }) => {
  const { id } = await params;
  const client = db();
  const { data } = await client.from('hero_slides').select('image_url').eq('id', id).maybeSingle();
  const { error } = await client.from('hero_slides').delete().eq('id', id);
  if (error) return fail(`Silinemedi: ${error.message}`, 500);
  if (data?.image_url) await removeStoredImages([data.image_url]);
  return json({ ok: true });
});
