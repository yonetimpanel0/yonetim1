import 'server-only';
import { BUCKET, db } from './db';

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // sunucusuz işlevlerin istek sınırının altında kalır

/** Dosyanın gerçek türünü baştaki baytlardan anlar (uzantıya/başlığa güvenmez). */
export function sniffImage(buf: Uint8Array): { ext: string; mime: string } | null {
  const b = buf;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: 'jpg', mime: 'image/jpeg' };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: 'png', mime: 'image/png' };
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return { ext: 'gif', mime: 'image/gif' };
  if (
    b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
    b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50
  ) return { ext: 'webp', mime: 'image/webp' };
  return null;
}

/** Depoya yükler, herkese açık adresi döndürür. */
export async function storeImage(bytes: Uint8Array, folder: 'slides' | 'projects'): Promise<string> {
  const kind = sniffImage(bytes);
  if (!kind) throw new Error('Yalnızca JPG, PNG, GIF veya WebP görseller yüklenebilir.');
  if (bytes.byteLength > MAX_UPLOAD_BYTES) throw new Error('Görsel çok büyük (en fazla 4 MB).');

  const name = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 9)}.${kind.ext}`;
  const client = db();
  const { error } = await client.storage.from(BUCKET).upload(name, bytes, {
    contentType: kind.mime,
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) throw new Error(`Görsel yüklenemedi: ${error.message}`);
  return client.storage.from(BUCKET).getPublicUrl(name).data.publicUrl;
}

/** Silinen kayıtların dosyalarını depodan da temizler (hata verirse sessizce geçer). */
export async function removeStoredImages(urls: string[]): Promise<void> {
  const marker = `/object/public/${BUCKET}/`;
  const paths = urls
    .map((u) => {
      const i = u.indexOf(marker);
      return i === -1 ? null : decodeURIComponent(u.slice(i + marker.length).split('?')[0]);
    })
    .filter((p): p is string => !!p);
  if (!paths.length) return;
  try {
    await db().storage.from(BUCKET).remove(paths);
  } catch {
    /* kayıt silindi; artık dosya temizliği önemli değil */
  }
}
