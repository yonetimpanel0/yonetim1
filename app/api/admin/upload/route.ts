import { admin, fail, json } from '@/lib/server/api';
import { storeImage } from '@/lib/server/images';

export const POST = admin(async (req) => {
  const form = await req.formData();
  const file = form.get('file');
  const folder = form.get('folder') === 'projects' ? 'projects' : 'slides';
  if (!(file instanceof File)) return fail('Dosya bulunamadı.');
  const url = await storeImage(new Uint8Array(await file.arrayBuffer()), folder);
  return json({ url });
});
