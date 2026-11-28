/**
 * Yüklemeden önce görseli küçültür. Telefon fotoğrafları 5-12 MB olabilir; barındırma
 * işlevleri ~4 MB'tan büyük istekleri reddeder ve sayfalar da çok yavaş açılır.
 * Uzun kenar 2000 px, JPEG kalitesi 0.85 → genellikle 300-900 KB.
 */
const MAX_SIDE = 2000;
const SKIP_BELOW_BYTES = 900 * 1024;

export async function prepareImage(file: File): Promise<File> {
  if (!file.type.startsWith('image/')) throw new Error(`"${file.name}" bir görsel değil.`);
  // GIF (animasyon) ve küçük dosyalar olduğu gibi gider.
  if (file.type === 'image/gif' || file.size <= SKIP_BELOW_BYTES) return file;

  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.fillStyle = '#fff'; // şeffaf PNG'ler JPEG'de siyah kalmasın
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', 0.85));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    return file; // tarayıcı çözemezse orijinali dene
  }
}
