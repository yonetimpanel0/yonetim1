import 'server-only';
import { createHash, createHmac, timingSafeEqual } from 'crypto';

export const COOKIE_NAME = 'etic_admin';
const SESSION_DAYS = 7;

function sha(input: string): Buffer {
  return createHash('sha256').update(input).digest();
}

export function adminConfigured(): boolean {
  return !!process.env.ADMIN_PASSWORD;
}

function secret(): string {
  // ADMIN_SESSION_SECRET verilmezse şifreden türetilir; şifre değişince tüm oturumlar kapanır.
  return process.env.ADMIN_SESSION_SECRET || `etic|${process.env.ADMIN_PASSWORD || ''}`;
}

export function passwordMatches(given: string): boolean {
  const expected = process.env.ADMIN_PASSWORD || '';
  if (!expected) return false;
  return timingSafeEqual(sha(given), sha(expected));
}

function sign(expiry: number): string {
  return createHmac('sha256', secret()).update(`v1:${expiry}`).digest('hex');
}

export function createSessionToken(): { value: string; maxAge: number } {
  const maxAge = SESSION_DAYS * 86400;
  const expiry = Math.floor(Date.now() / 1000) + maxAge;
  return { value: `${expiry}.${sign(expiry)}`, maxAge };
}

export function isAuthenticated(req: Request): boolean {
  if (!adminConfigured()) return false;
  const header = req.headers.get('cookie') || '';
  for (const part of header.split(';')) {
    const [name, ...rest] = part.trim().split('=');
    if (name !== COOKIE_NAME) continue;
    const [expiryStr, sig] = rest.join('=').split('.');
    const expiry = Number(expiryStr);
    if (!sig || !Number.isFinite(expiry) || expiry < Date.now() / 1000) return false;
    const good = Buffer.from(sign(expiry));
    const got = Buffer.from(sig);
    return good.length === got.length && timingSafeEqual(good, got);
  }
  return false;
}

// Basit deneme sınırı (sunucusuz ortamda her örnek için ayrı çalışır; ek bir koruma katmanıdır).
const failures = new Map<string, number[]>();

export function clientKey(req: Request): string {
  return (req.headers.get('x-nf-client-connection-ip') ||
    req.headers.get('x-forwarded-for') ||
    'unknown').split(',')[0].trim();
}

export function isLockedOut(key: string): boolean {
  const now = Date.now();
  const recent = (failures.get(key) || []).filter((t) => now - t < 5 * 60_000);
  failures.set(key, recent);
  return recent.length >= 5;
}

export function recordFailure(key: string) {
  failures.set(key, [...(failures.get(key) || []), Date.now()]);
}

export function clearFailures(key: string) {
  failures.delete(key);
}
