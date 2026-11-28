import { prepareImage } from './compress';

/** Yönetim API'sine istek atar; hata mesajını Türkçe olarak fırlatır. */
export async function api<T = unknown>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = { ...(init?.headers as Record<string, string>) };
  if (init?.body && !(init.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  let res: Response;
  try {
    res = await fetch(`/api/admin${path}`, { ...init, headers, credentials: 'same-origin' });
  } catch {
    throw new Error('Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.');
  }
  let body: { error?: string } & Record<string, unknown> = {};
  try { body = await res.json(); } catch { /* boş yanıt */ }
  if (res.status === 401 && path !== '/login') throw new SessionExpiredError();
  if (!res.ok) throw new Error(body.error || `Sunucu hatası (${res.status})`);
  return body as T;
}

export class SessionExpiredError extends Error {
  constructor() { super('Oturum süresi doldu. Lütfen yeniden giriş yapın.'); }
}

/** Görseli küçültüp yükler, herkese açık adresini döndürür. */
export async function uploadImage(file: File, folder: 'slides' | 'projects'): Promise<string> {
  const ready = await prepareImage(file);
  const form = new FormData();
  form.append('file', ready);
  form.append('folder', folder);
  return (await api<{ url: string }>('/upload', { method: 'POST', body: form })).url;
}
