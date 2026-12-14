import { admin, fail, json, readJson } from '@/lib/server/api';
import { db } from '@/lib/server/db';
import { removeStoredImages } from '@/lib/server/images';

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = admin<Ctx>(async (req, { params }) => {
  const { id } = await params;
  const b = await readJson(req);
  // Yalnızca durum değiştirme (devam ediyor / bitti)
  if (b.status === 'devam' || b.status === 'bitti') {
    const { error } = await db().from('projects').update({ status: b.status }).eq('id', id);
    if (error) return fail(`Güncellenemedi: ${error.message}`, 500);
    return json({ ok: true });
  }
  if (!Array.isArray(b.images)) return fail('Geçersiz istek.');
  const images = b.images.filter((u): u is string => typeof u === 'string' && /^https?:\/\//.test(u)).slice(0, 200);
  const client = db();
  const { data: before } = await client.from('projects').select('images').eq('id', id).maybeSingle();
  const { error } = await client.from('projects').update({ images }).eq('id', id);
  if (error) return fail(`Güncellenemedi: ${error.message}`, 500);
  // Listeden çıkarılan görsellerin dosyalarını depodan da sil.
  const removed = ((before?.images as string[] | undefined) || []).filter((u) => !images.includes(u));
  await removeStoredImages(removed);
  return json({ ok: true });
});

export const DELETE = admin<Ctx>(async (_req, { params }) => {
  const { id } = await params;
  const client = db();
  const { data } = await client.from('projects').select('images').eq('id', id).maybeSingle();
  const { error } = await client.from('projects').delete().eq('id', id);
  if (error) return fail(`Silinemedi: ${error.message}`, 500);
  await removeStoredImages((data?.images as string[] | undefined) || []);
  return json({ ok: true });
});
